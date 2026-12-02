import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

// Official platform-independent executable, pinned and verified for reproducible builds.
const version = "2026.11.23";
const sha256 = "e8665ed64d6b9172773e812f891fb707a0cb1ee8d9ef4fc1acb00cabee4c5256";
const url = `https://github.com/yt-dlp/yt-dlp/releases/download/${version}/yt-dlp`;
const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
if (!response.ok) throw new Error(`Could not download yt-dlp: HTTP ${response.status}`);
const binary = Buffer.from(await response.arrayBuffer());
const actual = createHash("sha256").update(binary).digest("hex");
if (actual !== sha256) throw new Error("yt-dlp checksum mismatch; refusing to install");
const directory = path.join(process.cwd(), ".nazzil-bin");
await mkdir(directory, { recursive: true });
await writeFile(path.join(directory, "yt-dlp"), binary, { mode: 0o755 });
console.log(`[nazzil] Installed verified yt-dlp ${version}`);
