import { FIGURES, FIGURE_ATLAS, type FigureName } from '@/generated/figures';
import type { RGB } from './palettes';
import * as src from './shaders';

/** Perdeye düşen tek bir şekil. Ölçüler CSS pikseli, konum görünüm alanına göre. */
export interface FigureDraw {
  kind: 'figure';
  name: FigureName;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  /** Yarı gölge yarıçapı (px) */
  soft: number;
  alpha: number;
  tint: RGB;
  accent: RGB;
}

export interface ShapeDraw {
  kind: 'shape';
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  radius: number;
  soft: number;
  alpha: number;
  /** 0: ışığı keser, 1: renkli deri gibi süzer */
  skin: number;
  tint: RGB;
}

export interface ImageDraw {
  kind: 'image';
  image: HTMLImageElement;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  radius: number;
  bezel: number;
  soft: number;
  alpha: number;
  /** Görselin görünen bölgesi: x, y, genişlik, yükseklik (0–1) */
  crop: [number, number, number, number];
  wash: RGB;
}

export type Draw = FigureDraw | ShapeDraw | ImageDraw;

export interface View {
  x: number;
  y: number;
  w: number;
  h: number;
  lampX: number;
  lampY: number;
  reach: number;
  power: number;
  core: RGB;
  mid: RGB;
  deep: RGB;
  seed: number;
  draws: Draw[];
}

export interface Ripple {
  x: number;
  y: number;
  age: number;
  power: number;
}

export interface FrameInput {
  views: View[];
  time: number;
  glow: number;
  rays: number;
  /** Işık hüzmesinin kaynağı olan perdenin sırası, yoksa -1 */
  rayView: number;
  /** Zemin çizgisi (px), güç, dağılma mesafesi */
  floor: { y: number; power: number; spread: number };
  ripples: Ripple[];
}

interface Target {
  fbo: WebGLFramebuffer;
  tex: WebGLTexture;
  w: number;
  h: number;
}

type Uniforms = Record<string, WebGLUniformLocation | null>;
interface Program {
  id: WebGLProgram;
  u: Uniforms;
  /** Derleme bitene kadar saklanır; hata olursa nedeni buradan okunur */
  shaders: WebGLShader[];
}

const LEVELS = 6;

export class StageRenderer {
  readonly gl: WebGL2RenderingContext;
  private programs: Record<'lamp' | 'figure' | 'image' | 'shape' | 'down' | 'up' | 'rays' | 'final', Program>;
  private atlas: WebGLTexture | null = null;
  private images = new Map<HTMLImageElement, { tex: WebGLTexture; w: number; h: number; src: string }>();
  private scene!: Target;
  private down: Target[] = [];
  private up: Target[] = [];
  private raysTarget!: Target;
  private vao: WebGLVertexArrayObject;
  private half: boolean;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private sceneScale = 1;

  /** Tasvir atlası; gölgelendiriciler derlenirken inmeye başlar */
  readonly loading: Promise<void>;

  /**
   * Gölgelendiricilerin ilk derlenmesi yarım saniyeye yaklaşabilir. Sonuç hemen
   * sorulsa sayfa o süre boyunca donardı; hepsi birden başlatılır, ekran kartı
   * bitirene kadar aralıklarla yoklanır. Sayfa bu sırada kullanılabilir.
   */
  static async create(canvas: HTMLCanvasElement, signal: AbortSignal): Promise<StageRenderer> {
    const renderer = new StageRenderer(canvas, signal);
    try {
      await renderer.compiled(signal);
    } catch (error) {
      renderer.dispose();
      throw error;
    }
    return renderer;
  }

  private constructor(
    private canvas: HTMLCanvasElement,
    signal: AbortSignal,
  ) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'default',
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) throw new Error('webgl2 yok');
    this.gl = gl;
    this.half = Boolean(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'));
    this.programs = {
      lamp: this.program(src.QUAD, src.LAMP),
      figure: this.program(src.QUAD, src.FIGURE),
      image: this.program(src.QUAD, src.IMAGE),
      shape: this.program(src.QUAD, src.SHAPE),
      down: this.program(src.FULL, src.DOWN),
      up: this.program(src.FULL, src.UP),
      rays: this.program(src.FULL, src.RAYS),
      final: this.program(src.FULL, src.FINAL),
    };
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.disable(gl.DEPTH_TEST);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    this.loading = this.loadAtlas(signal);
    // Hatayı Stage ele alır; o dinlemeye başlayana kadar konsola düşmesin
    this.loading.catch(() => {});
  }

  private async compiled(signal: AbortSignal): Promise<void> {
    const gl = this.gl;
    const all = Object.values(this.programs);
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    if (parallel) {
      const busy = () => all.some(({ id }) => !gl.getProgramParameter(id, parallel.COMPLETION_STATUS_KHR));
      while (!signal.aborted && busy()) await new Promise((next) => setTimeout(next, 24));
    }
    if (signal.aborted) throw new Error('vazgeçildi');
    for (const program of all) this.finish(program);
  }

  /** Tasvir atlasını yükler; gelene kadar perde boş ama aydınlık kalır. */
  private async loadAtlas(signal: AbortSignal): Promise<void> {
    const response = await fetch(FIGURE_ATLAS.src, { signal });
    if (!response.ok) throw new Error(`atlas ${response.status}`);
    const sheet = await createImageBitmap(await response.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const gl = this.gl;
    if (signal.aborted || gl.isContextLost()) return;
    if (Math.max(sheet.width, sheet.height) > (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number)) throw new Error('atlas ekran kartına sığmıyor');
    const { cell, columns, layers } = FIGURE_ATLAS;

    // Dosya ekran kartına bir kez gider, hücreler orada katmanlara kopyalanır. Hücreleri tarayıcıda
    // tek tek çözmek Safari'de yarım saniye tutar; kesilmiş ImageBitmap'i de Firefox yanlış yükler.
    const whole = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, whole);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, sheet.width, sheet.height);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    sheet.close();
    const source = gl.createFramebuffer();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, source);
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, whole, 0);

    const tex = gl.createTexture();
    const levels = Math.floor(Math.log2(cell)) + 1;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, cell, cell, layers);
    for (let i = 0; i < layers; i++) {
      gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, (i % columns) * cell, Math.floor(i / columns) * cell, cell, cell);
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    gl.deleteFramebuffer(source);
    gl.deleteTexture(whole);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.atlas = tex;
  }

  get ready(): boolean {
    return this.atlas !== null;
  }

  resize(width: number, height: number, dpr: number, sceneScale: number): void {
    if (width === this.width && height === this.height && dpr === this.dpr && sceneScale === this.sceneScale) return;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.sceneScale = sceneScale;
    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));
    for (const t of [this.scene, this.raysTarget, ...this.down, ...this.up]) if (t) this.free(t);
    const w = Math.max(2, Math.round(width * sceneScale));
    const h = Math.max(2, Math.round(height * sceneScale));
    this.scene = this.target(w, h);
    this.down = [];
    this.up = [];
    for (let i = 0; i < LEVELS; i++) {
      const s = 2 ** (i + 1);
      this.down.push(this.target(Math.max(2, Math.round(w / s)), Math.max(2, Math.round(h / s))));
      if (i < LEVELS - 1) this.up.push(this.target(Math.max(2, Math.round(w / s)), Math.max(2, Math.round(h / s))));
    }
    this.raysTarget = this.target(Math.max(2, Math.round(w / 4)), Math.max(2, Math.round(h / 4)));
  }

  render(frame: FrameInput): void {
    const gl = this.gl;
    if (gl.isContextLost()) return;
    const { views } = frame;

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fbo);
    gl.viewport(0, 0, this.scene.w, this.scene.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const view of views) this.drawView(view);
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);

    // Işıma zinciri
    let source: Target = this.scene;
    const down = this.programs.down;
    gl.useProgram(down.id);
    gl.uniform1i(down.u.uTex!, 0);
    for (const t of this.down) {
      this.into(t);
      this.bind(0, source.tex);
      gl.uniform2f(down.u.uTexel!, 1 / source.w, 1 / source.h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      source = t;
    }
    const up = this.programs.up;
    gl.useProgram(up.id);
    gl.uniform1i(up.u.uTex!, 0);
    gl.uniform1i(up.u.uAdd!, 1);
    for (let i = LEVELS - 2; i >= 0; i--) {
      const t = this.up[i]!;
      this.into(t);
      this.bind(0, source.tex);
      this.bind(1, this.down[i]!.tex);
      gl.uniform2f(up.u.uTexel!, 0.5 / source.w, 0.5 / source.h);
      gl.uniform1f(up.u.uMix!, 0.62 + i * 0.05);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      source = t;
    }

    // Havadaki hüzme
    const rayView = frame.rays > 0 ? views[frame.rayView] : undefined;
    if (rayView) {
      const rays = this.programs.rays;
      gl.useProgram(rays.id);
      this.into(this.raysTarget);
      this.bind(0, this.up[1]!.tex);
      gl.uniform1i(rays.u.uTex!, 0);
      gl.uniform2f(rays.u.uLampUv!, rayView.lampX / this.width, 1 - rayView.lampY / this.height);
      gl.uniform1f(rays.u.uReachUv!, 0.72);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // Birleşim
    const final = this.programs.final;
    gl.useProgram(final.id);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.bind(0, this.scene.tex);
    this.bind(1, this.up[0]!.tex);
    this.bind(2, this.down[1]!.tex);
    this.bind(3, this.raysTarget.tex);
    gl.uniform1i(final.u.uScene!, 0);
    gl.uniform1i(final.u.uGlow!, 1);
    gl.uniform1i(final.u.uNear!, 2);
    gl.uniform1i(final.u.uRaysTex!, 3);
    gl.uniform2f(final.u.uView!, this.width, this.height);
    gl.uniform1f(final.u.uTime!, frame.time);
    gl.uniform1f(final.u.uGlowGain!, frame.glow);
    gl.uniform1f(final.u.uRayGain!, rayView ? frame.rays : 0);
    gl.uniform4f(final.u.uFloor!, frame.floor.y, frame.floor.power, frame.floor.spread, 0);
    const rects = new Float32Array(24);
    views.slice(0, 6).forEach((v, i) => rects.set([v.x, v.y, v.w, v.h], i * 4));
    gl.uniform4fv(final.u['uRects[0]']!, rects);
    gl.uniform1i(final.u.uCount!, Math.min(6, views.length));
    const ripples = new Float32Array(12);
    frame.ripples.slice(0, 3).forEach((r, i) => ripples.set([r.x, r.y, r.age, r.power], i * 4));
    gl.uniform4fv(final.u['uRipple[0]']!, ripples);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private drawView(view: View): void {
    const gl = this.gl;
    const k = this.sceneScale;
    const lamp = this.programs.lamp;
    gl.useProgram(lamp.id);
    gl.disable(gl.SCISSOR_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(lamp.u.uView!, this.width, this.height);
    gl.uniform4f(lamp.u.uQuad!, view.x + view.w / 2, view.y + view.h / 2, view.w / 2 + 2, view.h / 2 + 2);
    gl.uniform1f(lamp.u.uRot!, 0);
    gl.uniform4f(lamp.u.uRect!, view.x, view.y, view.w, view.h);
    gl.uniform2f(lamp.u.uLamp!, view.lampX, view.lampY);
    gl.uniform1f(lamp.u.uReach!, view.reach);
    gl.uniform1f(lamp.u.uPower!, view.power);
    gl.uniform1f(lamp.u.uScale!, k);
    gl.uniform1f(lamp.u.uSeed!, view.seed);
    gl.uniform3fv(lamp.u.uCore!, view.core);
    gl.uniform3fv(lamp.u.uMid!, view.mid);
    gl.uniform3fv(lamp.u.uDeep!, view.deep);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (view.draws.length === 0) return;

    // Gölgeler yalnızca kendi perdesine düşer
    const x0 = Math.max(0, Math.floor(view.x * k));
    const x1 = Math.min(this.scene.w, Math.ceil((view.x + view.w) * k));
    const y0 = Math.max(0, Math.floor(this.scene.h - (view.y + view.h) * k));
    const y1 = Math.min(this.scene.h, Math.ceil(this.scene.h - view.y * k));
    if (x1 <= x0 || y1 <= y0) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x0, y0, x1 - x0, y1 - y0);
    for (const d of view.draws) {
      if (d.alpha <= 0.004) continue;
      if (d.kind === 'figure') this.drawFigure(d);
      else if (d.kind === 'shape') this.drawShape(d);
      else this.drawImage(d, view);
    }
  }

  private drawFigure(d: FigureDraw): void {
    if (!this.atlas) return;
    const gl = this.gl;
    const p = this.programs.figure;
    const info = FIGURES[d.name];
    gl.useProgram(p.id);
    gl.blendFuncSeparate(gl.ZERO, gl.SRC_COLOR, gl.ZERO, gl.ONE);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.atlas);
    gl.uniform1i(p.u.uAtlas!, 0);
    gl.uniform1f(p.u.uLayer!, info.layer);
    gl.uniform2f(p.u.uView!, this.width, this.height);
    gl.uniform4f(p.u.uQuad!, d.x, d.y, d.w / 2 / info.scale[0], d.h / 2 / info.scale[1]);
    gl.uniform1f(p.u.uRot!, d.rot);
    gl.uniform2f(p.u.uCell!, 1, 1);
    const texelsPerPx = (info.scale[0] * FIGURE_ATLAS.cell) / d.w;
    const minify = texelsPerPx / this.sceneScale;
    const lod = Math.min(6, Math.log2(Math.max(1, Math.max(minify, d.soft * texelsPerPx * 0.72))));
    gl.uniform1f(p.u.uLod!, lod);
    // Atlastan büyük basılan net tasvirin kenarı bıçakla kesilmiş gibi kalsın
    gl.uniform1f(p.u.uSharp!, 1 + Math.min(2.4, Math.max(0, 1.5 / minify - 0.7)) * (1 - Math.min(1, lod * 1.6)));
    gl.uniform1f(p.u.uAlpha!, d.alpha);
    gl.uniform1f(p.u.uFloorT!, 0.018);
    gl.uniform3fv(p.u.uTint!, d.tint);
    gl.uniform3fv(p.u.uAccent!, d.accent);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private drawShape(d: ShapeDraw): void {
    const gl = this.gl;
    const p = this.programs.shape;
    const soft = Math.max(d.soft, 0.6 / this.sceneScale);
    gl.useProgram(p.id);
    gl.blendFuncSeparate(gl.ZERO, gl.SRC_COLOR, gl.ZERO, gl.ONE);
    gl.uniform2f(p.u.uView!, this.width, this.height);
    gl.uniform4f(p.u.uQuad!, d.x, d.y, d.w / 2 + soft, d.h / 2 + soft);
    gl.uniform2f(p.u.uHalf!, d.w / 2, d.h / 2);
    gl.uniform1f(p.u.uRot!, d.rot);
    gl.uniform1f(p.u.uRadius!, Math.min(d.radius, d.w / 2, d.h / 2));
    gl.uniform1f(p.u.uSoft!, soft);
    gl.uniform1f(p.u.uAlpha!, d.alpha);
    gl.uniform1f(p.u.uFloorT!, 0.018);
    gl.uniform1f(p.u.uSkin!, d.skin);
    gl.uniform3fv(p.u.uTint!, d.tint);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private drawImage(d: ImageDraw, view: View): void {
    const image = this.image(d.image);
    if (!image) return;
    const gl = this.gl;
    const p = this.programs.image;
    const soft = Math.max(d.soft, 0.6 / this.sceneScale);
    gl.useProgram(p.id);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    this.bind(0, image.tex);
    gl.uniform1i(p.u.uTex!, 0);
    gl.uniform2f(p.u.uView!, this.width, this.height);
    gl.uniform4f(p.u.uQuad!, d.x, d.y, d.w / 2 + soft, d.h / 2 + soft);
    gl.uniform2f(p.u.uHalf!, d.w / 2, d.h / 2);
    gl.uniform4fv(p.u.uCrop!, d.crop);
    gl.uniform1f(p.u.uRot!, d.rot);
    gl.uniform1f(p.u.uRadius!, d.radius);
    gl.uniform1f(p.u.uBezel!, d.bezel);
    gl.uniform1f(p.u.uSoft!, soft);
    const texelsPerPx = (image.w * d.crop[2]) / Math.max(1, d.w - d.bezel * 2);
    const minify = texelsPerPx / this.sceneScale;
    gl.uniform1f(p.u.uLod!, Math.min(9, Math.log2(Math.max(1, Math.max(minify, d.soft * texelsPerPx * 0.9)))));
    gl.uniform1f(p.u.uAlpha!, d.alpha);
    gl.uniform3f(p.u.uWash!, d.wash[0] * view.power, d.wash[1] * view.power, d.wash[2] * view.power);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** DOM'daki <img> öğesini dokuya çevirir; ayrıca indirme yapmaz. */
  private image(img: HTMLImageElement) {
    const known = this.images.get(img);
    if (known && known.src === img.currentSrc) return known;
    if (!img.complete || img.naturalWidth === 0) return undefined;
    const gl = this.gl;
    if (known) gl.deleteTexture(known.tex);
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const entry = { tex, w: img.naturalWidth, h: img.naturalHeight, src: img.currentSrc };
    this.images.set(img, entry);
    return entry;
  }

  /** Sayfadan kalkan görsellerin dokularını bırakır. */
  releaseImages(keep: (img: HTMLImageElement) => boolean): void {
    for (const [img, entry] of this.images) {
      if (keep(img)) continue;
      this.gl.deleteTexture(entry.tex);
      this.images.delete(img);
    }
  }

  dispose(): void {
    const gl = this.gl;
    this.releaseImages(() => false);
    for (const t of [this.scene, this.raysTarget, ...this.down, ...this.up]) if (t) this.free(t);
    if (this.atlas) gl.deleteTexture(this.atlas);
    for (const p of Object.values(this.programs)) gl.deleteProgram(p.id);
    gl.deleteVertexArray(this.vao);
  }

  private bind(unit: number, tex: WebGLTexture): void {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
  }

  private into(t: Target): void {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, t.fbo);
    this.gl.viewport(0, 0, t.w, t.h);
  }

  private target(w: number, h: number): Target {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (this.half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && this.half) {
      // Bazı mobil sürücüler yarım hassasiyetli hedefi kabul etmiyor
      this.half = false;
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
      return this.target(w, h);
    }
    return { fbo, tex, w, h };
  }

  private free(t: Target): void {
    this.gl.deleteTexture(t.tex);
    this.gl.deleteFramebuffer(t.fbo);
  }

  /** Derlemeyi başlatır, sonucunu beklemez (bkz. create). */
  private program(vertex: string, fragment: string): Program {
    const gl = this.gl;
    const compile = (type: number, code: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, vertex);
    const fs = compile(gl.FRAGMENT_SHADER, fragment);
    const id = gl.createProgram();
    gl.attachShader(id, vs);
    gl.attachShader(id, fs);
    gl.linkProgram(id);
    return { id, u: {}, shaders: [vs, fs] };
  }

  /** Derlemesi biten programın sonucunu denetler, değişkenlerinin yerini okur. */
  private finish({ id, u, shaders }: Program): void {
    const gl = this.gl;
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) {
      const log = shaders.map((s) => gl.getShaderInfoLog(s)).find(Boolean) ?? gl.getProgramInfoLog(id);
      throw new Error(`gölgelendirici: ${log}`);
    }
    for (const shader of shaders.splice(0)) gl.deleteShader(shader);
    const count = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(id, i);
      if (info) u[info.name] = gl.getUniformLocation(id, info.name);
    }
  }
}
