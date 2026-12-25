/**
 * Hareket tercihi. Öncelik ziyaretçinin düğmeyle yaptığı seçimde, sonra
 * cihazın "hareketi azalt" ayarındadır. İlk değer <head> içindeki küçük
 * betikle, sayfa boyanmadan önce yazılır (bkz. components/Boot.tsx).
 */
export const MOTION_KEY = 'hareket';

/** Telefonlarda sahneler sabit görünür; yatay tutuş da aynı davranışı korur. */
export const MOBILE_STATIC_QUERY =
  '(hover: none) and (pointer: coarse) and (max-width: 48rem), (hover: none) and (pointer: coarse) and (max-width: 60rem) and (max-height: 32rem)';

type Listener = (on: boolean) => void;
const listeners = new Set<Listener>();

const read = () => document.documentElement.dataset.motion !== 'off';

/** Yerleşimi değiştiren bir işi yapar, ziyaretçinin okuduğu bölümü yerinde tutar. */
export function keepPlace(change: () => void): void {
  const anchors = [...document.querySelectorAll<HTMLElement>('main [data-anchor]')];
  const mid = innerHeight / 2;
  const anchor = anchors.filter((a) => a.getBoundingClientRect().top <= mid).at(-1);
  const first = anchors[0];
  change();
  if (anchor && anchor !== first) scrollTo({ top: anchor.getBoundingClientRect().top + scrollY, behavior: 'instant' });
}

/**
 * Sahneler yalnız yeterince yer varsa sabitlenir; daha alçak ekranda alt alta
 * akar. Karar sayfa açılırken verilir (bkz. components/Boot.tsx) ve pencere
 * değişince yenilenir. Telefonda adres çubuğu gizlenince yalnız yükseklik
 * oynar; okurken yerleşim değişmesin diye bu durumda karar korunur.
 */
export const PIN_QUERY =
  '(min-height: 44rem), (min-height: 37rem) and (max-width: 60rem), (min-height: 37rem) and (min-width: 72rem)';

export function watchPin(signal: AbortSignal): void {
  const root = document.documentElement;
  const touchOnly = matchMedia('(hover: none)').matches;
  let width = innerWidth;
  const onResize = () => {
    if (touchOnly && innerWidth === width) return;
    width = innerWidth;
    const roomy = matchMedia(PIN_QUERY).matches;
    if (roomy !== root.hasAttribute('data-pin')) keepPlace(() => root.toggleAttribute('data-pin', roomy));
  };
  addEventListener('resize', onResize, { passive: true, signal });
}

function apply(on: boolean): void {
  if (read() === on) return;
  keepPlace(() => {
    document.documentElement.dataset.motion = on ? 'on' : 'off';
  });
  listeners.forEach((l) => l(on));
}

export const motionStore = {
  get: read,
  set(on: boolean): void {
    try {
      localStorage.setItem(MOTION_KEY, on ? 'acik' : 'kapali');
    } catch {
      // Depolama kapalıysa tercih yalnız bu sayfada geçerli olur
    }
    apply(on);
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(MOTION_KEY);
      } catch {
        // yok say
      }
      if (!stored) apply(!query.matches);
    };
    query.addEventListener('change', onChange);
    return () => {
      listeners.delete(listener);
      query.removeEventListener('change', onChange);
    };
  },
};
