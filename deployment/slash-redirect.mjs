// Sonda eğik çizgisi olmayan sayfa adreslerini kalıcı (308) yönlendirir; yol ve sorgu korunur.
// Yalnızca wrangler.jsonc içindeki run_worker_first adresleri buraya gelir, gerisi dosya olarak sunulur.
export default {
  fetch(request) {
    const target = new URL(request.url);
    target.pathname += "/";
    return Response.redirect(target, 308);
  },
};
