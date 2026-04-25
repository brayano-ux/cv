const http = require("http");
const fs = require("fs");
const path = require("path");

const STATIC_ROOT = path.resolve(__dirname, "..", "dist");
const basePath = (process.env.BASE_PATH || "/").replace(/\/+$/, "");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".map": "application/json",
  ".txt": "text/plain; charset=utf-8",
};

function safeJoin(root, requestPath) {
  const safe = path.normalize(requestPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const resolved = path.join(root, safe);
  if (!resolved.startsWith(root)) return null;
  return resolved;
}

function serveFile(filePath, res, { fallback = false } = {}) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    if (fallback) {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }
    const indexPath = path.join(STATIC_ROOT, "index.html");
    return serveFile(indexPath, res, { fallback: true });
  }
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const content = fs.readFileSync(filePath);
  const headers = { "content-type": contentType };
  if (ext === ".html") {
    headers["cache-control"] = "no-cache";
  } else if (
    filePath.includes(`${path.sep}_expo${path.sep}static${path.sep}`)
  ) {
    headers["cache-control"] = "public, max-age=31536000, immutable";
  }
  res.writeHead(200, headers);
  res.end(content);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  let pathname = url.pathname;

  if (basePath && pathname.startsWith(basePath)) {
    pathname = pathname.slice(basePath.length) || "/";
  }
  if (!pathname.startsWith("/")) pathname = `/${pathname}`;

  if (pathname === "/" || pathname.endsWith("/")) {
    pathname = `${pathname}index.html`;
  }

  const candidate = safeJoin(STATIC_ROOT, pathname);
  if (!candidate) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  serveFile(candidate, res);
});

const port = parseInt(process.env.PORT || "3000", 10);
server.listen(port, "0.0.0.0", () => {
  console.log(`Serving Expo web build on port ${port}`);
});
