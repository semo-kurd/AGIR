# نَزّل — production image with yt-dlp + FFmpeg baked in
FROM node:22-bookworm-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1

# yt-dlp needs python3; ffmpeg handles merging and MP3 conversion
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 python3-pip ffmpeg ca-certificates curl \
  && pip3 install --no-cache-dir --break-system-packages -U yt-dlp \
  && apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
