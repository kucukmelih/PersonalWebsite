import type { RGB } from './palettes';

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a || 1e-6));
export const smooth = (v: number, a = 0, b = 1) => {
  const t = ramp(v, a, b);
  return t * t * (3 - 2 * t);
};
/** Yumuşak başlayıp yumuşak biten, ortası hızlı geçiş */
export const swift = (t: number) => {
  const k = clamp(t);
  return k * k * k * (k * (k * 6 - 15) + 10);
};
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3;
export const mixRgb = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Kritik sönümlü yay: hedefe taşmadan, kare hızından bağımsız yaklaşır. */
export class Spring {
  velocity = 0;
  constructor(
    public value: number,
    public stiffness = 60,
  ) {}
  step(target: number, dt: number): number {
    const omega = Math.sqrt(this.stiffness);
    const x = omega * dt;
    const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = this.value - target;
    const temp = (this.velocity + omega * change) * dt;
    this.velocity = (this.velocity - omega * temp) * decay;
    this.value = target + (change + temp) * decay;
    return this.value;
  }
  jump(value: number): void {
    this.value = value;
    this.velocity = 0;
  }
  settled(target: number, eps: number): boolean {
    return Math.abs(this.value - target) < eps && Math.abs(this.velocity) < eps * 4;
  }
}
