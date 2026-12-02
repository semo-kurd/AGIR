import { execFile, spawn } from "node:child_process";
import http from "node:http";
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Use the bundled executable when available; allow an explicit override.
const bundledDownloader = fileURLToPath(new URL("./yt-dlp-cloud.sh", import.meta.url));
if (!process.env.YTDLP_PATH && existsSync(fileURLToPath(new URL("../vendor/yt-dlp/yt-dlp", import.meta.url)))) {
  process.env.YTDLP_PATH = bundledDownloader;
}

const require = createRequire(import.meta.url);
const nextCli = require.resolve("next/dist/bin/next");
const port = process.env.PORT || "3000";
if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
  console.error("[nazzil] Invalid PORT: expected a number from 1 to 65535.");
  process.exit(1);
}

for (const [label, command, args] of [
  ["yt-dlp", process.env.YTDLP_PATH || "yt-dlp", ["--version"]],
  ["ffmpeg", process.env.FFMPEG_PATH || "ffmpeg", ["-version"]],
]) {
  execFile(command, args, { timeout: 15000 }, (error, stdout) => {
    if (error) console.error(`[nazzil] ${label} unavailable (code=${error.code ?? "unknown"}).`);
    else console.log(`[nazzil] ${label} ready: ${stdout.split("\n")[0]}`);
  });
}
console.log(`[nazzil] Starting Next.js on 0.0.0.0:${port}`);
const child = spawn(process.execPath, [nextCli, "start", "-H", "0.0.0.0"], {
  stdio: "inherit",
  env: { ...process.env, PORT: port },
});

let finished = false;
let attempts = 0;
let timer;
function probe() {
  if (finished || attempts >= 6) return;
  attempts += 1;
  const request = http.get({ hostname: "127.0.0.1", port: Number(port), path: "/", timeout: 5000 }, (response) => {
    console.log(`[nazzil] Local homepage check: HTTP ${response.statusCode} (attempt ${attempts})`);
    response.resume();
    if (response.statusCode >= 200 && response.statusCode < 400) return;
    timer = setTimeout(probe, 3000);
  });
  request.on("timeout", () => request.destroy(new Error("request timed out")));
  request.on("error", (error) => {
    console.error(`[nazzil] Local homepage check failed (attempt ${attempts}): ${error.code || error.message}`);
    timer = setTimeout(probe, 3000);
  });
}
timer = setTimeout(probe, 2000);

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    finished = true;
    clearTimeout(timer);
    child.kill(signal);
  });
}
child.on("error", (error) => {
  finished = true;
  clearTimeout(timer);
  console.error("[nazzil] Could not start Next.js:", error.message);
  process.exitCode = 1;
});
child.on("exit", (code, signal) => {
  finished = true;
  clearTimeout(timer);
  console.error(`[nazzil] Next.js stopped (code=${code}, signal=${signal}).`);
  process.exitCode = code ?? (signal ? 1 : 0);
});
