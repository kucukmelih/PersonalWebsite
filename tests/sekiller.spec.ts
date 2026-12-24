import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { FIGURE_ATLAS } from '../src/generated/figures';
import { open } from './yardimci';

/**
 * Bütün oyma şekiller tek dosyada iner, ışık motoru onları ekran kartındaki
 * katmanlara dağıtır. Bir tarayıcı bu adımı farklı yorumlarsa sayfa hata vermez,
 * yalnız yanlış şekil görünür. Bu yüzden katmanlar ekran kartından geri okunup
 * dosyayla karşılaştırılır. Dört tarayıcıda da koşar.
 */
const { src, cell, columns, layers } = FIGURE_ATLAS;

/** Bir hücrenin parmak izi: renkleri ve yerleri. Hem burada hem sayfanın içinde çalışır. */
function fingerprint(pixels: Uint8Array, start: number, stride: number, size: number): number {
  let hash = 2166136261;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      for (let c = 0; c < 3; c++) hash = Math.imul(hash ^ pixels[start + y * stride + x * 4 + c]!, 16777619);
    }
  }
  return hash >>> 0;
}

test('oyma şekiller ekran kartına eksiksiz yüklenir', async ({ page }) => {
  await page.addInitScript({ content: `window.fingerprint = ${fingerprint.toString()};` });
  await page.addInitScript(
    ([size, count]) => {
      const scope = window as unknown as { fingerprint: typeof fingerprint; uploaded?: number[] };
      const proto = WebGL2RenderingContext.prototype;
      const original = proto.generateMipmap;
      proto.generateMipmap = function (target) {
        original.call(this, target);
        if (target !== this.TEXTURE_2D_ARRAY) return;
        const fbo = this.createFramebuffer();
        const pixels = new Uint8Array(size! * size! * 4);
        this.bindFramebuffer(this.FRAMEBUFFER, fbo);
        scope.uploaded = Array.from({ length: count! }, (_, layer) => {
          this.framebufferTextureLayer(this.FRAMEBUFFER, this.COLOR_ATTACHMENT0, this.getParameter(this.TEXTURE_BINDING_2D_ARRAY), 0, layer);
          this.readPixels(0, 0, size!, size!, this.RGBA, this.UNSIGNED_BYTE, pixels);
          return scope.fingerprint(pixels, 0, size! * 4, size!);
        });
        this.bindFramebuffer(this.FRAMEBUFFER, null);
        this.deleteFramebuffer(fbo);
      };
    },
    [cell, layers],
  );
  await open(page, '/projeler/anchovision/');
  test.skip((await page.locator('html').getAttribute('data-gl')) === 'off', 'Bu tarayıcıda WebGL yok, site CSS ışığını kullanıyor');

  const uploaded = await page.waitForFunction(() => (window as unknown as { uploaded?: number[] }).uploaded);
  const { data, info } = await sharp(`out${src}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const drawn = Array.from({ length: layers }, (_, i) =>
    fingerprint(data, (Math.floor(i / columns) * cell * info.width + (i % columns) * cell) * 4, info.width * 4, cell),
  );
  expect(new Set(drawn).size, 'dosyadaki şekiller birbirinden farklı').toBe(layers);
  expect(await uploaded.jsonValue()).toEqual(drawn);
});
