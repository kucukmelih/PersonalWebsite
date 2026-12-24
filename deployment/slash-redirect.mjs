export default {
  fetch(request) {
    const url = new URL(request.url);
    url.pathname += "/";
    return Response.redirect(url, 308);
  },
};
