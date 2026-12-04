# AGIR — Video Downloader

**English** | [العربية](README.md) | [Kurmancî](README.ku.md)

<!-- OWNER:START -->
**Owner & author:** semo-kurd — [@semo-kurd](https://github.com/semo-kurd) · **Repository:** https://github.com/semo-kurd/AGIR
<!-- OWNER:END -->

A multilingual web platform (Arabic, English and Kurmanji Kurdish, with English fallback for some strings) for downloading public videos from **YouTube, Instagram, Facebook, TikTok** and many other platforms, with quality selection or MP3 audio extraction and live download progress.

- **Interface:** Next.js 16 (App Router) + React + custom CSS (no heavy UI libraries).
- **Engine:** `yt-dlp` fetches the video, `FFmpeg` merges video with audio and converts it to MP3.
- **Downloads:** run as a server-side **job** with progress percentage, speed, ETA and cancel support; the file is then streamed to the browser and deleted from the server.


**Public Threads links:** AGIR supports available public videos from `threads.com` and `threads.net`; some posts or formats may fail. Private or protected content is not supported.

## Run locally

Requires Node.js 20+ and Python 3.10+:

```bash
cd AGIR
npm install
python3 -m pip install -U yt-dlp      # or: brew install yt-dlp
# FFmpeg: apt install ffmpeg | brew install ffmpeg | winget install Gyan.FFmpeg
npm run dev                            # or npm run preview (production build)
```

Check that the engine is healthy:

```bash
curl http://localhost:3000/api/health
```

## API endpoints

| Endpoint | Description |
| --- | --- |
| `POST /api/info` with body `{"url": "..."}` | Returns title, thumbnail, duration and available qualities |
| `POST /api/jobs` with body `{"url","quality","compat"}` | Starts a download job and returns an `id` to follow |
| `GET /api/jobs/{id}` | Job state: `status`, `stage`, `progress`, `speed`, `eta`, `error`, `errorCode` |
| `DELETE /api/jobs/{id}` | Cancels a running job |
| `GET /api/jobs/{id}/file` | Downloads the final file (deleted from the server afterwards) |
| `GET /api/download?url=...&quality=...` | Quick direct path (no progress) — handy for scripts |

Error responses contain an Arabic `error` message plus a stable `errorCode` that the interface uses to show the message in the active language.

Supported qualities: `best`, `2160`, `1440`, `1080`, `720`, `480`, `360`, `240`, `audio`.

## Reliability features (why it "doesn't give up")

1. **Five consecutive extraction strategies for YouTube** (different `player_client` values), tried automatically when the server is blocked.
2. **Repeated retries** (`--retries 10`, `--fragment-retries 20`) with resuming of missing fragments before merging.
3. **Fallback for qualities**: if H.264 isn't available it picks the best available stream and re-merges/converts to MP4; with `--merge-output-format mp4/mkv` merging doesn't fail because of container differences.
4. **`--http-chunk-size 10M` for YouTube** to avoid the throttling applied to single connections.
5. **`--geo-bypass`** to get around geo-blocking when the source allows it.
6. **A queue of three parallel jobs** (`NAZZIL_CONCURRENCY`) with instant cancel and automatic temporary-file cleanup.
7. **H.264/AAC compatibility mode** so videos play on TVs, older phones and editing software.
8. **Clear error messages in Arabic and English** for every case (private, deleted, blocked, security check, timeout, network) with a retry button.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `YTDLP_PATH` | Custom path to the `yt-dlp` executable |
| `YTDLP_COOKIES_FILE` | Path to a Netscape-format `cookies.txt` file |
| `YTDLP_COOKIES` | Cookie file contents as plain text |
| `YTDLP_COOKIES_BASE64` | The same contents encoded in base64 — best for hosting platforms |
| `YTDLP_COOKIES_FROM_BROWSER` | `chrome` / `firefox` / `edge` / `brave` — to pull cookies from your local browser |
| `YTDLP_PROXY` | External proxy (`http://user:pass@host:port`) when the server address is blocked |
| `NAZZIL_CONCURRENCY` | Number of parallel jobs (default 3) |

Ready-made template: `.env.example`.

### When do I need cookies or a proxy?

- **YouTube:** datacenter IP addresses can be flagged as bots → add cookies or a proxy, or run the tool on your own machine.
- **Instagram:** most posts require a signed-in session from servers → cookies are practically required.
- **Facebook / TikTok:** public videos usually work with no setup.

The tool handles **public** videos only and does not bypass privacy or digital-rights protections.

## Deployment

### Recommended: Docker on a VPS

```bash
docker build -t agir .
docker run -p 3000:3000 --env-file .env agir
```

> Note: jobs are kept in process memory. For multiple servers or frequent restarts, run a single instance behind a proxy or use an external store (Redis/Supabase) in the private development source.

### Vercel

The interface works, but `yt-dlp` and `FFmpeg` need executables, temporary disk space and more time than the default function limits; use Docker/VPS.

## Project structure

```
src/
├─ app/
│  ├─ page.tsx                     Interface (fetch, qualities, progress, history)
│  ├─ globals.css                  Design system and mobile responsiveness
│  └─ api/
│     ├─ info/route.ts             Video info
│     ├─ jobs/route.ts             Create a download job
│     ├─ jobs/[id]/route.ts        Job state / cancel
│     ├─ jobs/[id]/file/route.ts   Stream the final file
│     ├─ download/route.ts         Direct path without progress
│     └─ health/route.ts           Engine check
├─ core/                           Obfuscated modules and integrity checking
└─ instrumentation.ts              Startup integrity check
```

> The published version is obfuscated. The integrity check rejects changes to covered files at server startup or when API routes run; source files may be unavailable for checking on serverless hosts. Obfuscation and checks can be bypassed by someone who controls their own copy.

## Quick API test

```bash
python3 scripts/jobtest.py '[{"url":"https://youtu.be/dQw4w9WgXcQ","quality":"720"}]'
```

It prints the state, progress and speed, then downloads the file and verifies it with ffprobe.

## License

Proprietary — all rights reserved. The code may not be copied, modified or distributed without written permission from the owner. See [LICENSE](LICENSE).

## Legal notes

Download only what you own or have permission to use. Respect each platform's terms and content creators' rights; republishing or commercial use of protected content is your responsibility.
