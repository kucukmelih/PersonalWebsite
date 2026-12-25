import type { FigureName } from '@/generated/figures';
import { INK_PROPS, inkBox, inkGoal, NO_INK, type Beam } from './ink';
import { Spring, clamp, easeOut, mix, mixRgb, ramp, smooth, swift } from './math';
import { PALETTES, linear, type PaletteName, type RGB } from './palettes';
import { registry } from './registry';
import { StageRenderer, type Draw, type Ripple, type View } from './renderer';

/**
 * Perde yönetmeni.
 *
 * Kompozisyon tamamen HTML ve CSS'te durur: `[data-screen]` perdenin yerini,
 * içindeki `[data-fig]`, `[data-shape]` ve `[data-shot]` öğeleri tasvirleri
 * gösterir. Yönetmen her karede bu kutuları ölçer, lambayı hareket ettirir ve
 * gölgeleri çizdirir. Metin, bağlantı ve gerçek ekran görüntüleri DOM'da kalır.
 */

interface Item {
  el: HTMLElement;
  kind: 'figure' | 'shape' | 'image';
  name: FigureName;
  img: HTMLImageElement | null;
  /** Perde kutusuna göre merkez ve boyut */
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  rot: number;
  tint: RGB;
  accent: RGB;
  skin: number;
  radius: number;
  bezel: number;
  sway: number;
  seed: number;
  focus: [number, number] | null;
  from: { x: number; y: number; w: number; h: number; rot: number; z: number } | null;
  range: [number, number];
  enter: [number, number] | null;
  leave: [number, number] | null;
  shown: number;
}

interface Entry {
  el: HTMLElement;
  act: HTMLElement;
  /** Aynı adı taşıyan perdeler tek ışığı paylaşır; boşsa perde akışta tek başınadır. */
  chain: string | null;
  items: Item[];
  core: RGB;
  mid: RGB;
  deep: RGB;
  tint: RGB;
  lamp: [number, number];
  reach: number;
  power: number;
  /** Işığın bu sahneye geçmeye başladığı ve vardığı an: bölüm üstünün ekrandaki yeri (vh) */
  at: [number, number];
  floor: number;
  rays: number;
  /** Başlıkları bu ışığa göre renk değiştiren bölüm */
  scope: Element;
  /** Canlı liste: sonradan eklenen başlık ve satırlar da ışığa uyar */
  inks: HTMLCollectionOf<HTMLElement>;
  texts: { el: HTMLElement; focus: [number, number] }[];
  rect: DOMRect;
  actTop: number;
  actHeight: number;
  lampX: Spring;
  lampY: Spring;
  focus: Spring;
  clarity: number;
  seed: number;
  /** Son karedeki ışığı ve gölgeleri; sayfa değişirse geçiş buradan başlar */
  last: Glow | null;
  /** Ziyaretçinin ayarladığı uzaklık (bkz. components/Distance.tsx) */
  distance: Spring;
}

interface Glow {
  light: Light;
  draws: Draw[];
  lamp: { x: number; y: number };
}

/** Bir zincirin sürekli durumu: ışığı ve lambası */
interface Segment {
  lampX: Spring;
  lampY: Spring;
  light: Light | null;
  draws: Draw[];
  born: number;
}

interface Light {
  x: number;
  y: number;
  w: number;
  h: number;
  core: RGB;
  mid: RGB;
  deep: RGB;
  restX: number;
  restY: number;
  reach: number;
  power: number;
  floor: number;
  rays: number;
}

const num = (v: string | undefined, fallback: number) => {
  const n = Number.parseFloat(v ?? '');
  return Number.isFinite(n) ? n : fallback;
};
const pair = (v: string | undefined): [number, number] | null => {
  if (!v) return null;
  const [a, b] = v.split(/[\s/]+/).map(Number);
  return a !== undefined && b !== undefined && Number.isFinite(a) && Number.isFinite(b) ? [a, b] : null;
};

/** Girdi olmadan geçen süre bunu aşınca sahne kendiliğinden durur (sn). */
const REST_AFTER = 4;
const REST_FADE = 1.6;
const MORPH = 1.05;

export class Stage {
  private entries: Entry[] = [];
  private raf = 0;
  private last = 0;
  private clock = 0;
  private time = 0;
  private idle = 0;
  private motion: boolean;
  private pointer = { x: 0, y: 0, active: false, touch: false, until: 0 };
  private tap: { id: number; x: number; y: number; scroll: number } | null = null;
  private segments = new Map<string, Segment>();
  /** Son karede ekranda yanan zincir; sayfa geçişi buradan başlar */
  private burning: Glow | null = null;
  private morph: { from: Light; ghosts: Draw[]; lamp: { x: number; y: number }; start: number } | null = null;
  private ignited = false;
  private ripples: Ripple[] = [];
  private scrollY = -1;
  private vw = 0;
  private vh = 0;
  private quality = 1;
  private slow = 0;
  private samples = 0;
  private resizeObserver: ResizeObserver;
  private dirty = true;
  private blank = false;
  private touchOnly = matchMedia('(hover: none)').matches;
  /** Sahneler ekrana sabitleniyor mu? (bkz. motion.ts: watchPin) */
  private pinned = true;

  /** Işığı kurar. `motion` en son okunur: hazırlık sürerken ziyaretçi değiştirmiş olabilir. */
  static async create(canvas: HTMLCanvasElement, motion: () => boolean, onFail: () => void, abort: AbortController): Promise<Stage> {
    const renderer = await StageRenderer.create(canvas, abort.signal);
    return new Stage(canvas, renderer, motion(), onFail, abort);
  }

  private constructor(
    private canvas: HTMLCanvasElement,
    private renderer: StageRenderer,
    motion: boolean,
    onFail: () => void,
    private abort: AbortController,
  ) {
    this.motion = motion;
    this.resizeObserver = new ResizeObserver(() => {
      this.dirty = true;
      this.wake();
    });
    const { signal } = this.abort;
    const passive = { passive: true, signal } as const;
    addEventListener('scroll', this.wake, passive);
    addEventListener('resize', this.onResize, passive);
    addEventListener('pointermove', this.onPointer, passive);
    addEventListener('pointerdown', this.onPress, passive);
    addEventListener('pointerup', this.onRelease, passive);
    addEventListener('pointercancel', this.onCancel, passive);
    document.documentElement.addEventListener('pointerleave', this.onLeave, passive);
    document.addEventListener('visibilitychange', this.onVisibility, { signal });
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        onFail();
      },
      { signal },
    );
    signal.addEventListener('abort', registry.subscribe(this.sync));
    this.renderer.loading
      .then(this.wake)
      .catch((error: unknown) => {
        if (!signal.aborted) {
          console.warn('Tasvir atlası yüklenemedi', error);
          onFail();
        }
      });
    this.sync();
  }

  destroy(): void {
    this.abort.abort();
    this.resizeObserver.disconnect();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    for (const e of this.entries) this.reset(e);
    this.renderer.dispose();
  }

  setMotion(on: boolean): void {
    if (this.motion === on) return;
    this.motion = on;
    this.dirty = true;
    this.idle = 0;
    this.wake();
  }

  /** Sahne sıfırdan yanmadan hemen açık başlasın (ör. geri dönüşte) */
  wake = (): void => {
    this.idle = Math.min(this.idle, REST_AFTER);
    if (this.raf || document.hidden) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  };

  private input(): void {
    this.idle = 0;
    this.wake();
  }

  private onResize = (): void => {
    this.dirty = true;
    this.input();
  };

  private onPointer = (e: PointerEvent): void => {
    // Dokunarak kaydırma lambayı parmağın peşinden sürüklemesin.
    if (e.pointerType === 'touch') return;
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.pointer.active = true;
    this.pointer.touch = e.pointerType === 'touch';
    this.pointer.until = this.pointer.touch ? this.clock + 1.4 : Infinity;
    this.input();
  };

  private onPress = (e: PointerEvent): void => {
    const target = e.target instanceof Element ? e.target : null;
    if (!this.motion || target?.closest('a, button, input, textarea, select, label, dialog, summary')) return;
    if (e.pointerType === 'touch') {
      this.tap = { id: e.pointerId, x: e.clientX, y: e.clientY, scroll: scrollY };
      return;
    }
    this.onPointer(e);
    this.addRipple(e.clientX, e.clientY);
  };

  private addRipple(x: number, y: number): void {
    const hit = this.views.some((v) => x > v.x && x < v.x + v.w && y > v.y && y < v.y + v.h);
    if (hit) {
      this.ripples = [{ x, y, age: 0, power: 1 }, ...this.ripples].slice(0, 3);
      this.input();
    }
  }

  private onRelease = (e: PointerEvent): void => {
    if (e.pointerType !== 'touch') return;
    const tap = this.tap;
    this.tap = null;
    if (tap && tap.id === e.pointerId && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10 && Math.abs(scrollY - tap.scroll) < 4) {
      this.addRipple(e.clientX, e.clientY);
    }
  };

  private onCancel = (e: PointerEvent): void => {
    if (this.tap?.id === e.pointerId) this.tap = null;
  };

  private onLeave = (): void => {
    this.pointer.active = false;
    this.input();
  };

  private onVisibility = (): void => {
    if (document.hidden) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else {
      this.input();
    }
  };

  /** Kayıtlı perdeler değiştiğinde (sayfa geçişi dahil) listeyi yeniler. */
  private sync = (): void => {
    const live = [...registry.screens].filter((el) => el.isConnected);
    const known = new Map(this.entries.map((e) => [e.el, e]));
    const kept = this.entries.some((e) => live.includes(e.el));
    const changed = this.entries.length > 0 && !kept;
    for (const e of this.entries) if (!live.includes(e.el)) this.resizeObserver.unobserve(e.el);
    this.entries = live
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .map((el) => {
        const old = known.get(el);
        if (old) return old;
        this.resizeObserver.observe(el);
        return this.read(el);
      });
    if (changed) {
      this.segments.clear();
      const visible = this.entries.filter((e) => e.last && e.rect.bottom > 0 && e.rect.top < this.vh);
      const source = this.burning ?? visible.sort((a, b) => b.focus.value - a.focus.value)[0]?.last;
      if (source && this.motion) {
        this.morph = { from: source.light, ghosts: source.draws, lamp: source.lamp, start: this.clock };
      }
      this.burning = null;
    }
    this.renderer.releaseImages((img) => img.isConnected || this.morph !== null);
    this.dirty = true;
    this.input();
  };

  /** Bir perdenin HTML'deki tanımını okur. */
  private read(el: HTMLElement): Entry {
    const d = el.dataset;
    const palette = PALETTES[(d.palette as PaletteName) ?? 'mor'] ?? PALETTES.mor;
    const act = el.closest<HTMLElement>('[data-act]') ?? el;
    const tint = linear(palette.tint);
    const items = [...el.querySelectorAll<HTMLElement>('[data-fig],[data-shape],[data-shot]')].map((node, i): Item => {
      const n = node.dataset;
      const from = n.from?.split(/\s+/).map(Number);
      return {
        el: node,
        kind: n.fig ? 'figure' : n.shot !== undefined ? 'image' : 'shape',
        name: (n.fig ?? 'telefon') as FigureName,
        img: n.shot !== undefined ? node.querySelector('img') : null,
        x: 0,
        y: 0,
        w: 0,
        h: 0,
        z: num(n.z, 0),
        rot: (num(n.rot, 0) * Math.PI) / 180,
        tint: n.tint ? linear(n.tint) : tint,
        accent: linear(palette.accent),
        skin: num(n.skin, 0),
        radius: 0,
        bezel: num(n.bezel, 0),
        sway: num(n.sway, 1),
        seed: i * 1.7 + 0.4,
        focus: pair(n.focus),
        from:
          from?.length === 6
            ? { x: from[0]!, y: from[1]!, w: from[2]!, h: from[3]!, rot: (from[4]! * Math.PI) / 180, z: from[5]! }
            : null,
        range: pair(n.range) ?? [0, 1],
        enter: pair(n.enter),
        leave: pair(n.leave),
        shown: -1,
      };
    });
    const [lx, ly] = pair(d.lamp) ?? [0.5, 0.5];
    const scope = act.closest('[data-ink-scope]') ?? act;
    return {
      el,
      act,
      chain: d.chain ?? null,
      items,
      core: linear(palette.core),
      mid: linear(palette.mid),
      deep: linear(palette.deep),
      tint,
      lamp: [lx, ly],
      reach: num(d.reach, 0.62),
      power: num(d.power, 1),
      at: pair(d.at) ?? [0.6, 0],
      floor: num(d.floor, 0),
      rays: num(d.rays, 0.25),
      scope,
      inks: scope.getElementsByClassName('ink') as HTMLCollectionOf<HTMLElement>,
      texts: [...act.querySelectorAll<HTMLElement>('[data-focus-text]')].flatMap((node) => {
        const focus = pair(node.dataset.focusText);
        return focus ? [{ el: node, focus }] : [];
      }),
      rect: el.getBoundingClientRect(),
      actTop: 0,
      actHeight: 0,
      lampX: new Spring(Number.NaN, 60),
      lampY: new Spring(Number.NaN, 60),
      focus: new Spring(0, 40),
      clarity: -1,
      seed: this.entries.length * 7.3 + (el.id.length % 5),
      last: null,
      distance: new Spring(registry.distance(el) ?? 0, 90),
    };
  }

  /** Tasvir kutularını perdeye göre ölçer; dönüşümlerden etkilenmez. */
  private measure(entry: Entry): void {
    for (const it of entry.items) {
      let node: HTMLElement | null = it.el;
      let x = 0;
      let y = 0;
      while (node && node !== entry.el) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      it.w = it.el.offsetWidth;
      it.h = it.el.offsetHeight;
      it.x = x + it.w / 2;
      it.y = y + it.h / 2;
      it.radius = num(it.el.dataset.radius, num(getComputedStyle(it.el).borderTopLeftRadius, 0));
      const bezel = it.el.dataset.bezel;
      it.bezel = bezel === 'auto' ? num(getComputedStyle(it.el).paddingLeft, 0) : num(bezel, 0);
    }
  }

  private reset(entry: Entry): void {
    entry.act.style.removeProperty('--n');
    for (const it of entry.items) it.el.style.removeProperty('--n');
    for (const t of entry.texts) t.el.style.removeProperty('--f');
    for (const el of entry.inks) {
      this.inked.delete(el);
      for (const prop of INK_PROPS) el.style.removeProperty(prop);
    }
  }

  private views: View[] = [];
  /** Yerinden oynamayan başlıklara her karede yeniden yazılmasın */
  private inked = new WeakMap<HTMLElement, { key: string; k: number }>();

  private frame = (now: number): void => {
    this.raf = 0;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    if (this.last) this.watch(now - this.last);
    this.last = now;
    this.clock += dt;
    this.idle += dt;

    const vw = document.documentElement.clientWidth;
    const vh = this.canvas.clientHeight || innerHeight;
    if (vw !== this.vw || vh !== this.vh) {
      this.vw = vw;
      this.vh = vh;
      this.dirty = true;
    }
    if (this.dirty) {
      this.pinned = document.documentElement.hasAttribute('data-pin');
      this.entries.forEach((e) => this.measure(e));
      this.large = new WeakMap();
      this.dirty = false;
    }
    const scrolled = this.scrollY !== scrollY;
    if (scrolled) {
      this.scrollY = scrollY;
      this.idle = 0;
    }

    const alive = this.motion ? 1 - ramp(this.idle, REST_AFTER, REST_AFTER + REST_FADE) : 0;
    this.time += dt * alive;
    if (this.pointer.active && this.clock > this.pointer.until) this.pointer.active = false;

    for (const e of this.entries) {
      e.rect = e.el.getBoundingClientRect();
      if (e.act !== e.el) {
        const r = e.act.getBoundingClientRect();
        e.actTop = r.top;
        e.actHeight = r.height;
      } else {
        e.actTop = e.rect.top;
        e.actHeight = e.rect.height;
      }
    }

    const views: View[] = [];
    this.lit.clear();
    const chains = new Map<string, Entry[]>();
    if (this.motion) {
      for (const [i, e] of this.entries.entries()) {
        // Bu ekran genişliğinde gösterilmeyen perde zincire katılmaz
        if (!e.chain || e.rect.width < 2) continue;
        // Sahneler sabitlenmiyorsa ya da aynı bölümde iki perde birden görünüyorsa ışık
        // aralarında dolaşıp yazıların üstünden geçmez; her perde kendi yerinde yanar
        const twin = chains.get(e.chain)?.at(-1)?.scope === e.scope;
        const name = !this.pinned ? `${e.chain}/${i}` : twin ? `${e.chain}+` : e.chain;
        const list = chains.get(name);
        if (list) list.push(e);
        else chains.set(name, [e]);
      }
    }
    let settled = true;
    let rayView = -1;
    let rays = 0;
    let floor = { y: 0, power: 0, spread: 1 };

    this.burning = null;
    let index = 0;
    // Zemindeki yansıma ve ışık huzmesi tektir: ekranda en baskın olan ışığa aittir,
    // iki ışık eşitlenirken sönüp ötekinde yeniden belirir
    let best = 0;
    let rival = 0;
    for (const [name, chain] of chains) {
      const main = this.composeChain(name, chain, index++ === 0, dt, alive);
      settled &&= main.settled;
      if (!main.view) continue;
      const share = this.presence(main.view);
      if (share >= best) {
        rival = best;
        best = share;
        rayView = views.length;
        rays = main.light.rays;
        floor = {
          y: main.light.y + main.light.h + this.vh * 0.012,
          power: main.light.floor,
          spread: this.vh * 0.34,
        };
        this.burning = { light: main.light, draws: main.view.draws, lamp: { x: main.view.lampX, y: main.view.lampY } };
      } else {
        rival = Math.max(rival, share);
      }
      views.push(main.view);
    }
    if (rival > 0) {
      const lead = smooth((best - rival) / best, 0, 0.5);
      rays *= lead;
      floor.power *= lead;
    }
    if (this.morph && chains.size === 0) {
      const glow = this.afterglow();
      if (glow) views.push(glow);
    }

    for (const e of this.entries) {
      if (this.motion && e.chain) continue;
      const r = e.rect;
      if (r.bottom < -80 || r.top > this.vh + 80 || r.width < 2) continue;
      const flow = this.composeFlow(e, dt, alive);
      views.push(flow.view);
      settled &&= flow.settled;
    }

    for (const { inks, beams } of this.lit.values()) settled = this.ink(inks, beams, dt) && settled;

    for (const r of this.ripples) {
      r.age += dt;
      r.power = Math.max(0, 1 - r.age / 1.5);
    }
    this.ripples = this.ripples.filter((r) => r.power > 0);

    // Perde yoksa karanlığı bir kez çiz, sonra dur
    const visible = views.some((v) => v.power > 0.002);
    if (visible || !this.blank) {
      const dpr = Math.min(devicePixelRatio || 1, this.touchOnly ? 1.5 : 1.75) * this.quality;
      this.renderer.resize(this.vw, this.vh, Math.max(0.6, dpr), Math.max(0.5, Math.min(1.25, dpr * 0.8)));
      this.renderer.render({
        views,
        time: this.time,
        glow: 0.13,
        rays: this.quality > 0.7 ? rays : 0,
        rayView,
        floor,
        ripples: this.ripples,
      });
    }
    this.blank = !visible;
    this.views = views;

    const loading = !this.renderer.ready;
    const more = alive > 0 || !settled || this.morph !== null || this.ripples.length > 0 || scrolled || loading;
    if (more && !document.hidden) this.raf = requestAnimationFrame(this.frame);
    else this.last = 0;
  };

  /** Kare süresi uzun kalırsa çözünürlüğü kademeli düşürür. */
  private watch(ms: number): void {
    if (ms > 120) return;
    this.samples++;
    this.slow = mix(this.slow, ms, 0.06);
    if (this.samples > 45 && this.slow > 23 && this.quality > 0.5) {
      this.quality *= 0.78;
      this.samples = 0;
      this.slow = 16;
    }
  }

  /** Bir ışığın ekrandaki ağırlığı: kendisi ve altındaki zemin ne kadar görünüyorsa o kadar. */
  private presence(view: View): number {
    const share = (top: number, height: number) => clamp((Math.min(this.vh, top + height) - Math.max(0, top)) / height);
    return clamp(view.power) * clamp(share(view.y, view.h) * 2) * (0.15 + 0.85 * share(view.y + view.h, this.vh * 0.34));
  }

  private target(e: Entry): Light {
    const { rect } = e;
    return {
      x: rect.left,
      y: rect.top,
      w: rect.width,
      h: rect.height,
      core: e.core,
      mid: e.mid,
      deep: e.deep,
      restX: rect.left + rect.width * e.lamp[0],
      restY: rect.top + rect.height * e.lamp[1],
      reach: Math.hypot(rect.width, rect.height) * 0.72 * e.reach,
      power: e.power,
      floor: e.floor,
      rays: e.rays,
    };
  }

  private blend(a: Light, b: Light, t: number): Light {
    const n = (k: 'x' | 'y' | 'w' | 'h' | 'restX' | 'restY' | 'reach' | 'power' | 'floor' | 'rays') => mix(a[k], b[k], t);
    return {
      x: n('x'),
      y: n('y'),
      w: n('w'),
      h: n('h'),
      core: mixRgb(a.core, b.core, t),
      mid: mixRgb(a.mid, b.mid, t),
      deep: mixRgb(a.deep, b.deep, t),
      restX: n('restX'),
      restY: n('restY'),
      reach: n('reach'),
      power: n('power'),
      floor: n('floor'),
      rays: n('rays'),
    };
  }

  /** Yeni sayfada perde yoksa eski ışık yerinde söner. */
  private afterglow(): View | null {
    if (!this.morph) return null;
    const { from, ghosts, lamp, start } = this.morph;
    const t = clamp((this.clock - start) / 0.6);
    if (t >= 1) {
      this.morph = null;
      return null;
    }
    return {
      ...from,
      lampX: lamp.x,
      lampY: lamp.y,
      power: from.power * (1 - easeOut(t)),
      seed: 3.1,
      draws: ghosts.map((d) => recede(d, lamp, t)),
    };
  }

  /** Birbirine bağlı sahneler: ışık hiç sönmeden birinden ötekine geçer. */
  private composeChain(
    name: string,
    chain: Entry[],
    first: boolean,
    dt: number,
    alive: number,
  ): { view: View | null; light: Light; settled: boolean } {
    const reached = (e: Entry) => clamp((e.at[0] - e.actTop / this.vh) / (e.at[0] - e.at[1]));
    let k = 0;
    for (let i = 1; i < chain.length; i++) if (reached(chain[i]!) >= 1) k = i;
    const current = chain[k]!;
    const next = chain[k + 1];
    const t = next ? reached(next) : 0;

    let light = this.target(current);
    if (next && t > 0) {
      light = this.blend(light, this.target(next), swift(t));
      light.power *= 1 - 0.18 * Math.sin(Math.PI * t);
    }

    let segment = this.segments.get(name);
    if (!segment) {
      segment = { lampX: new Spring(light.restX, 46), lampY: new Spring(light.restY, 46), light: null, draws: [], born: this.clock };
      this.segments.set(name, segment);
      if (first && this.morph) {
        segment.lampX.jump(this.morph.lamp.x);
        segment.lampY.jump(this.morph.lamp.y);
        segment.born = -100;
      }
    }

    // Sayfa geçişi: ışık eski yerinden yeni yerine süzülür
    let arrive = 1;
    let ghosts: Draw[] = [];
    if (first && this.morph) {
      const m = clamp((this.clock - this.morph.start) / MORPH);
      light = this.blend(this.morph.from, light, swift(m));
      arrive = smooth(m, 0.3, 1);
      ghosts = this.morph.ghosts;
      if (m >= 1) {
        this.morph = null;
        ghosts = [];
        this.renderer.releaseImages((img) => img.isConnected);
      }
    }

    // İlk açılış: lamba yanar. Aşağıdaki zincirler göründükçe aydınlanır.
    const age = this.clock - segment.born;
    let fire = 1;
    if (first && age >= 0 && age < 6) {
      fire = easeOut(age / 1.5) * (1 - 0.24 * Math.exp(-age * 3.2) * (0.5 + 0.5 * Math.sin(age * 31)));
      arrive = Math.min(arrive, smooth(age, 0.1, 1.7));
      if (age > 1.8) this.ignited = true;
    } else if (!first) {
      const seen = smooth((this.vh - light.y) / Math.min(light.h, this.vh * 0.8), 0.05, 0.5);
      fire = seen;
      arrive = seen;
    }

    // Lamba imleci izler
    const p = this.pointer;
    const inside = p.active && light.y < this.vh && light.y + light.h > 0;
    const pull = inside ? (p.touch ? 0.75 : 0.62) : 0;
    const px = clamp(p.x, light.x - light.w * 0.08, light.x + light.w * 1.08);
    const py = clamp(p.y, light.y - light.h * 0.08, light.y + light.h * 1.08);
    const drift = alive * Math.min(light.w, light.h) * 0.035;
    const goalX = mix(light.restX, px, pull) + Math.sin(this.time * 0.43) * drift;
    const goalY = mix(light.restY, py, pull) + Math.sin(this.time * 0.61 + 1.3) * drift;
    // Kaydırma sırasında lamba perdeyle birlikte taşınır, yalnız fark yaylanır
    if (segment.light) {
      segment.lampX.value += light.restX - segment.light.restX;
      segment.lampY.value += light.restY - segment.light.restY;
    }
    segment.lampX.step(goalX, dt);
    segment.lampY.step(goalY, dt);
    segment.light = light;

    const lamp = { x: segment.lampX.value, y: segment.lampY.value };
    const flicker = 1 + alive * 0.022 * Math.sin(this.time * 2.7) * Math.sin(this.time * 1.31 + 2);
    const draws: Draw[] = [];

    if (ghosts.length && this.morph) {
      const g = clamp((this.clock - this.morph.start) / (MORPH * 0.5));
      for (const d of ghosts) draws.push(recede(d, lamp, g));
    }
    // Biri netliğini kaybederken öteki bulanık belirir: iki gölge kısa süre üst üste düşer
    const shows: [Entry, number][] = [[current, next ? 1 - smooth(t, 0.04, 0.74) : 1]];
    if (next && t > 0) shows.push([next, smooth(t, 0.2, 0.96)]);
    for (const [i, e] of chain.entries()) {
      const shown = shows.find(([s]) => s === e);
      const clarity = shown ? shown[1] : 0;
      this.setClarity(e, clarity);
      if (!shown) continue;
      // İlerleme: sahne yerine oturduktan, sıradaki gelmeye başlayana kadar
      const after = chain[i + 1];
      const start = i > 0 ? Math.max(0, -e.at[1]) * this.vh : 0;
      const pinned = e.actHeight - this.vh;
      const end = after ? Math.min(pinned, after.actTop - e.actTop - after.at[0] * this.vh) : pinned;
      const progress = this.pinned ? clamp((-e.actTop - start) / Math.max(1, end - start)) : 1;
      this.collect(e, e.rect, draws, lamp, light, clarity * arrive, progress, alive);
    }
    const beam: Beam = { ...light, lampX: lamp.x, lampY: lamp.y, power: light.power * fire };
    for (const e of chain) this.shine(e, beam);
    segment.draws = draws;

    const settled =
      (!first || this.ignited || age > 1.8) &&
      segment.lampX.settled(goalX, 0.4) &&
      segment.lampY.settled(goalY, 0.4);
    if (light.y > this.vh + 60 || light.y + light.h < -60) return { view: null, light, settled };
    return {
      view: {
        x: light.x,
        y: light.y,
        w: light.w,
        h: light.h,
        lampX: lamp.x,
        lampY: lamp.y,
        reach: light.reach,
        power: light.power * fire * flicker,
        core: light.core,
        mid: light.mid,
        deep: light.deep,
        seed: 3.1,
        draws,
      },
      light,
      settled,
    };
  }

  /** Sayfanın akışında duran perde: yaklaşınca netleşir, üzerine gelince parlar. */
  private composeFlow(e: Entry, dt: number, alive: number): { view: View; settled: boolean } {
    const { rect } = e;
    const light = this.target(e);
    const p = this.pointer;
    const over =
      this.motion && p.active && p.x > rect.left && p.x < rect.right && p.y > rect.top - 10 && p.y < rect.bottom + 40;
    const centered = Math.abs(rect.top + rect.height / 2 - this.vh / 2) < Math.max(rect.height * 0.5, this.vh * 0.22);
    const wants = over || e.act.matches(':focus-within') || (this.touchOnly && centered) || !this.motion;
    const goal = wants ? 1 : 0;
    const f = this.motion ? e.focus.step(goal, dt) : 1;
    if (!this.motion) e.focus.jump(1);
    const seen = this.motion ? smooth((this.vh - rect.top) / Math.min(rect.height, this.vh * 0.7), 0.05, 0.9) : 1;

    const drift = alive * Math.min(rect.width, rect.height) * 0.04;
    const goalX = mix(light.restX, clamp(p.x, rect.left, rect.right), over ? 0.7 : 0) + Math.sin(this.time * 0.5 + e.seed) * drift;
    // Kısık duran perdede lamba yukarıda ve dar bekler; öne gelince başlığa doğru iner
    const base = e.el.dataset.rest ? num(e.el.dataset.rest, 1) : 1;
    const lift = base < 1 ? rect.height * 0.26 * (1 - goal) : 0;
    const goalY =
      mix(light.restY - lift, clamp(p.y, rect.top, rect.bottom), over ? 0.7 : 0) + Math.sin(this.time * 0.37 + e.seed * 2) * drift;
    // Yaylar perdeye göre tutulur ki kaydırma lambayı savurmasın
    const gx = goalX - rect.left;
    const gy = goalY - rect.top;
    if (Number.isNaN(e.lampX.value) || !this.motion) {
      e.lampX.jump(gx);
      e.lampY.jump(gy);
    }
    const lamp = { x: rect.left + e.lampX.step(gx, dt), y: rect.top + e.lampY.step(gy, dt) };

    const wanted = registry.distance(e.el) ?? 0;
    if (this.motion) e.distance.step(wanted, dt);
    else e.distance.jump(wanted);

    const draws: Draw[] = [];
    this.setClarity(e, 1);
    const travel = clamp((this.vh - rect.top) / (this.vh + rect.height));
    this.collect(e, rect, draws, lamp, light, seen, this.motion ? travel : 1, alive, 1 - f);
    e.last = { light, draws, lamp };
    const reach = light.reach * mix(base < 1 ? 0.58 : 0.86, 1, f);
    const power = light.power * mix(base, 1, f) * mix(0.25, 1, seen);
    this.shine(e, { ...light, lampX: lamp.x, lampY: lamp.y, reach, power });
    return {
      view: {
        x: rect.left,
        y: rect.top,
        w: rect.width,
        h: rect.height,
        lampX: lamp.x,
        lampY: lamp.y,
        reach,
        power,
        core: e.core,
        mid: e.mid,
        deep: e.deep,
        seed: e.seed,
        draws,
      },
      settled:
        e.focus.settled(goal, 0.004) && e.lampX.settled(gx, 0.4) && e.lampY.settled(gy, 0.4) && e.distance.settled(wanted, 0.002),
    };
  }

  /** Bir perdenin tasvirlerini, lambaya ve ilerlemeye göre gölgeye çevirir. */
  private collect(
    e: Entry,
    rect: DOMRect,
    draws: Draw[],
    lamp: { x: number; y: number },
    light: Light,
    presence: number,
    progress: number,
    alive: number,
    rest = 0,
  ): void {
    const unit = Math.min(1, Math.max(0.42, Math.min(rect.width, rect.height * 1.5) / 1000));
    const flame = 58 * unit;
    const swayTime = this.time;
    // Sahne sabitlenmiyorsa adımlar sırayla değil, hepsi birden net görünür
    const staged = this.motion && this.pinned;

    for (const t of e.texts) {
      const f = staged ? focusOf(progress, t.focus) : 1;
      t.el.style.setProperty('--f', f.toFixed(3));
    }

    for (const it of e.items) {
      let { x, y, w, h, rot, z } = it;
      let alpha = 1;
      /** Yerinden oynamadan yalnız netliğini kaybetme (odak geçişi) */
      let haze = 0;
      if (it.from) {
        const m = swift(ramp(progress, it.range[0], it.range[1]));
        x = mix(it.from.x * rect.width, x, m);
        y = mix(it.from.y * rect.height, y, m);
        w = mix(it.from.w * rect.width, w, m);
        h = mix(it.from.h * rect.width, h, m);
        rot = mix(it.from.rot, rot, m);
        z = mix(it.from.z, z, m);
      }
      let far = 0;
      if (it.enter) {
        const m = ramp(progress, it.enter[0], it.enter[1]);
        far += (1 - easeOut(m)) * 0.42;
        alpha *= smooth(m, 0, 0.6);
      }
      if (it.leave) {
        const m = ramp(progress, it.leave[0], it.leave[1]);
        far += m * m * 0.3;
        alpha *= 1 - smooth(m, 0.2, 1);
      }
      if (it.focus) {
        const f = staged ? focusOf(progress, it.focus) : 1;
        haze = (1 - f) * 0.16;
        alpha *= mix(0.9, 1, f);
      }
      far += e.distance.value * (0.62 - z * 0.4);
      far += (1 - easeOut(presence)) * 0.5;
      if (it.kind !== 'image') far += rest * 0.05;
      alpha *= smooth(presence, 0, 0.4);

      const depth = Math.min(0.78, z + far);
      const sway = alive * it.sway * (0.35 + z * 2.2) * unit;
      const sx = Math.sin(swayTime * 0.52 + it.seed) * 9 * sway;
      const sy = Math.sin(swayTime * 0.41 + it.seed * 2.3) * 7 * sway;
      rot += Math.sin(swayTime * 0.37 + it.seed * 1.3) * 0.02 * sway;

      // Tasarımdaki yer, lamba dinlenme noktasındayken düşen gölgedir.
      // Lamba kayınca gölge ters yöne, uzaklığıyla orantılı kayar.
      const grow = (1 - z) / (1 - depth);
      const shift = z / (1 - z);
      const bx = rect.left + x + sx - (lamp.x - light.restX) * shift;
      const by = rect.top + y + sy - (lamp.y - light.restY) * shift;
      const cx = lamp.x + (bx - lamp.x) * grow;
      const cy = lamp.y + (by - lamp.y) * grow;
      const blur = Math.min(0.78, depth + haze);
      const soft = (flame * blur) / (1 - blur);
      const W = w * grow;
      const H = h * grow;

      if (it.kind === 'figure') {
        draws.push({ kind: 'figure', name: it.name, x: cx, y: cy, w: W, h: H, rot, soft, alpha, tint: it.tint, accent: it.accent });
      } else if (it.kind === 'shape') {
        draws.push({ kind: 'shape', x: cx, y: cy, w: W, h: H, rot, radius: it.radius * grow, soft, alpha, skin: it.skin, tint: it.tint });
      } else {
        const crisp = this.motion ? (1 - smooth(blur - z, 0.004, 0.05)) * smooth(alpha, 0.7, 1) : 1;
        if (Math.abs(crisp - it.shown) > 0.004 || (crisp !== it.shown && (crisp === 0 || crisp === 1))) {
          it.shown = crisp;
          it.el.style.setProperty('--n', crisp.toFixed(3));
        }
        const img = it.img;
        if (img?.complete && img.naturalWidth > 0) {
          const inner = Math.max(1, w - it.bezel * 2);
          const seenH = clamp(((h - it.bezel * 2) / inner) * (img.naturalWidth / img.naturalHeight));
          const wash = smooth(blur - z, 0.01, 0.4);
          const tone = mixRgb([1, 1, 1], light.mid, wash * 0.72);
          draws.push({
            kind: 'image',
            image: img,
            x: cx,
            y: cy,
            w: W,
            h: H,
            rot,
            radius: it.radius * grow,
            bezel: it.bezel * grow,
            soft,
            alpha,
            crop: [0, 0, 1, seenH],
            wash: tone,
          });
        } else {
          draws.push({ kind: 'shape', x: cx, y: cy, w: W, h: H, rot, radius: it.radius * grow, soft, alpha, skin: 0.35, tint: it.tint });
        }
      }
    }
  }

  private setClarity(e: Entry, value: number): void {
    if (Math.abs(value - e.clarity) < 0.003 && value !== 0 && value !== 1) return;
    if (value === e.clarity) return;
    e.clarity = value;
    e.act.style.setProperty('--n', value.toFixed(3));
    e.act.toggleAttribute('data-hidden', value < 0.02);
  }

  /** Bu karede hangi bölümü hangi ışıklar aydınlatıyor? */
  private lit = new Map<Element, { inks: HTMLCollectionOf<HTMLElement>; beams: Beam[] }>();
  /** Yazının boyu yalnız ekran ölçüsüyle değişir; her karede yeniden okunmaz */
  private large = new WeakMap<HTMLElement, boolean>();

  private shine({ scope, inks }: Entry, beam: Beam): void {
    const known = this.lit.get(scope);
    if (!known) this.lit.set(scope, { inks, beams: [beam] });
    else if (!known.beams.includes(beam)) known.beams.push(beam);
  }

  /**
   * Işığın sınırında duran başlıkların koyu ve açık yarısını günceller.
   * Işık açılıp kısıldığında renk bir anda değişmez, lambadan dışa yayılır.
   */
  private ink(inks: HTMLCollectionOf<HTMLElement>, beams: Beam[], dt: number): boolean {
    let still = true;
    for (const el of inks) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > this.vh) continue;
      let large = this.large.get(el);
      if (large === undefined) {
        large = num(getComputedStyle(el).fontSize, 16) >= 24;
        this.large.set(el, large);
      }
      const goal = inkGoal(beams, r, large);
      const known = this.inked.get(el);
      let k = goal?.k ?? 0;
      if (goal && known && known.key !== '' && this.motion && Math.abs(known.k - k) > 0.004) {
        k = mix(known.k, k, 1 - Math.exp(-9 * dt));
        still = false;
      }
      const box = goal ? inkBox(goal, r, k) : NO_INK;
      const key = goal ? box.join() : '';
      if (known?.key === key) {
        known.k = k;
        continue;
      }
      this.inked.set(el, { key, k });
      INK_PROPS.forEach((prop, i) => el.style.setProperty(prop, box[i]!));
    }
    return still;
  }
}

/** Odak sırası: i. parça, n parçalık ilerlemede ne kadar net? */
function focusOf(progress: number, [index, count]: [number, number]): number {
  const at = progress * count;
  const from = index === 0 ? -1 : index;
  const to = index === count - 1 ? count + 1 : index + 1;
  return Math.min(smooth(at, from - 0.14, from + 0.2), 1 - smooth(at, to - 0.14, to + 0.2));
}

/** Ayrılan sahnenin gölgeleri lambaya doğru çekilip dağılır. */
function recede(d: Draw, lamp: { x: number; y: number }, t: number): Draw {
  const grow = 1 + t * 0.7;
  return {
    ...d,
    x: lamp.x + (d.x - lamp.x) * grow,
    y: lamp.y + (d.y - lamp.y) * grow,
    w: d.w * grow,
    h: d.h * grow,
    soft: d.soft + t * 60,
    alpha: d.alpha * (1 - smooth(t, 0.1, 1)),
  };
}
