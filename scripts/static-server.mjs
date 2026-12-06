import { createReadStream } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
};

export async function serveBuild(directory, { port = 0, headers = {} } = {}) {
  const root = await realpath(directory);
  async function find(filename) {
    try {
      const fullPath = await realpath(resolve(root, filename));
      if (!fullPath.startsWith(root + sep)) return null;
      return (await stat(fullPath)).isFile() ? fullPath : null;
    } catch (error) {
      if (["ENOENT", "ENOTDIR"].includes(error.code)) return null;
      throw error;
    }
  }
  const server = createServer(async (request, response) => {
    for (const [key, value] of Object.entries(headers)) response.setHeader(key, value);
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    try {
      const url = new URL(request.url, "http://localhost");
      const relative = decodeURIComponent(url.pathname).replace(/^\/+/, "");
      if (
        relative.includes("\\") ||
        relative.split("/").some((part) => part.startsWith("."))
      ) {
        response.writeHead(404).end();
        return;
      }
      const file =
        (await find(relative || "index.html")) ??
        (await find(relative.replace(/\/$/, "") + "/index.html")) ??
        (relative && !extname(relative)
          ? await find(relative + ".html")
          : null);
      const target = file || (await find("404.html"));
      if (!target) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(file ? 200 : 404, {
        "Content-Type": mime[extname(target)] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
      });
      if (request.method === "HEAD") response.end();
      else
        createReadStream(target)
          .on("error", () => response.destroy())
          .pipe(response);
    } catch (error) {
      response.writeHead(error instanceof URIError ? 400 : 500).end();
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
        server.closeAllConnections();
      }),
  };
}
