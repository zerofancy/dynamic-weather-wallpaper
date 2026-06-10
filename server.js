const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const HOST = process.env.WALLPAPER_HOST || "127.0.0.1";
const PORT = Number(process.env.WALLPAPER_PORT || 3000);
const ROOT = __dirname;
const WEATHER_TARGET = "https://www.weather.com.cn/data/sk/101010100.html";
const WEATHER_CACHE_MS = 10 * 60 * 1000;

let weatherCache = {
  body: null,
  fetchedAt: 0,
};

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml; charset=utf-8",
  ".ico": "image/x-icon",
};

function send(res, statusCode, headers, body) {
  res.writeHead(statusCode, headers);
  res.end(body);
}

function safeJoin(root, requestedPath) {
  const resolved = path.normalize(path.join(root, requestedPath));
  if (!resolved.startsWith(root)) return null;
  return resolved;
}

function serveFile(req, res, pathname) {
  const relativePath = pathname === "/" ? "/index.html" : pathname;
  const filePath = safeJoin(ROOT, relativePath);
  if (!filePath) {
    send(res, 403, { "Content-Type": "text/plain; charset=utf-8" }, "Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      const status = error.code === "ENOENT" ? 404 : 500;
      send(res, status, { "Content-Type": "text/plain; charset=utf-8" }, status === 404 ? "Not Found" : "Internal Server Error");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    send(
      res,
      200,
      {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=86400",
      },
      data
    );
  });
}

async function fetchWeather(force = false) {
  const now = Date.now();
  if (!force && weatherCache.body && now - weatherCache.fetchedAt < WEATHER_CACHE_MS) {
    return weatherCache.body;
  }

  const response = await fetch(WEATHER_TARGET, {
    headers: {
      "User-Agent": "dynamic-wallpaper-local-proxy/1.0",
      "Accept": "application/json,text/plain,*/*",
    },
  });

  if (!response.ok) {
    throw new Error(`Weather upstream returned ${response.status}`);
  }

  const text = await response.text();
  weatherCache = {
    body: text,
    fetchedAt: now,
  };
  return text;
}

async function serveWeather(res, requestUrl) {
  try {
    const force = requestUrl.searchParams.get("refresh") === "1";
    const body = await fetchWeather(force);
    send(
      res,
      200,
      {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Access-Control-Allow-Origin": "*",
      },
      body
    );
  } catch (error) {
    if (weatherCache.body) {
      send(
        res,
        200,
        {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Weather-Proxy-Stale": "1",
          "Access-Control-Allow-Origin": "*",
        },
        weatherCache.body
      );
      return;
    }

    send(
      res,
      502,
      {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Access-Control-Allow-Origin": "*",
      },
      JSON.stringify({
        error: "weather_fetch_failed",
        message: error.message,
      })
    );
  }
}

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
  const pathname = decodeURIComponent(requestUrl.pathname);

  if (pathname === "/health") {
    send(
      res,
      200,
      { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
      JSON.stringify({ ok: true, port: PORT })
    );
    return;
  }

  if (pathname === "/weather") {
    void serveWeather(res, requestUrl);
    return;
  }

  serveFile(req, res, pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`Dynamic wallpaper server running at http://${HOST}:${PORT}`);
});

process.on("SIGINT", () => server.close(() => process.exit(0)));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
