export default {
  fetch(request) {
    const target = new URL(request.url);
    target.protocol = "https:";
    target.host = "melihkucuk.com";
    target.port = "";
    return Response.redirect(target, 308);
  },
};
