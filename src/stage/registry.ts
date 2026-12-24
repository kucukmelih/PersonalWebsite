/**
 * Sayfadaki perdeler buraya kaydolur, motor buradan okur. Böylece bileşenler
 * motorun yüklenip yüklenmediğini bilmek zorunda kalmaz.
 */
type Listener = () => void;

const screens = new Set<HTMLElement>();
const listeners = new Set<Listener>();
const distances = new WeakMap<HTMLElement, number>();
const notify = () => listeners.forEach((l) => l());

export const registry = {
  get screens(): ReadonlySet<HTMLElement> {
    return screens;
  },
  add(el: HTMLElement): () => void {
    screens.add(el);
    notify();
    return () => {
      screens.delete(el);
      notify();
    };
  },
  /** Tasvirlerin perdeye uzaklığı: 0 perdede ve net, 1 lambanın yanında */
  distance: (el: HTMLElement): number | undefined => distances.get(el),
  setDistance(el: HTMLElement, value: number): void {
    distances.set(el, value);
    notify();
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
