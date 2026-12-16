# BidFlip (`bidflip.radarworks.dev`)

Local & cloud-ready multiplayer auction party game for TV/beamer + smartphones via QR code. Zero external npm dependencies (uses Node.js built-in `node:sqlite`), full DE + EN bilingual UI, 40 unique player symbols, and 3D card-flip animations.

## Run Locally (Zero `npm install`)
Requires **Node.js 22.5+** (Node 24 or 26 recommended).

```bash
npm start
```

On first boot without `bidflip.db`, the server **automatically seeds 5,000 real products** from `seed.json.gz` in under a second. You can also expand the local catalog anytime:

```bash
npm run seed:quick      # ~108 curated products with enriched specs
npm run seed:3k         # +3,000 real Amazon 2023 products (~30s)
npm run seed:40k        # +40,000 real Amazon 2023 products (~6 min)
npm run seed:pack       # Rebuild seed.json.gz from your current bidflip.db
```

### Local URLs
- **TV / Host:** `http://localhost:4175/tv`
- **Phone Controller:** `http://<your-lan-ip>:4175/play` (shown as QR code on `/tv`)
- **Product Backlog & Amazon Bookmarklet:** `http://localhost:4175/curator`

---

## Deploy Free on Google Cloud Run

### Option A — Directly from GitHub (No CLI Needed)
1. Push this repository to GitHub (private or public).
2. Open [Google Cloud Run Console](https://console.cloud.google.com/run) and click **Create Service**.
3. Choose **Continuously deploy from a repository** → connect your GitHub repo → **Dockerfile** (auto-detected).
4. Use these exact settings so it stays **Always Free** and keeps all party players in the same live room:
   - **Region:** `europe-west1` (Belgium — Tier 1 Always-Free pricing)
   - **Authentication:** Allow unauthenticated invocations
   - **Minimum instances:** `0` · **Maximum instances:** `1`
   - **Memory:** `256 MiB` · **CPU:** `1`
   - **Request timeout:** `3600` seconds (keeps live SSE open up to 60 min)
   - **Container port:** `8080`
5. Click **Create**. You get an instant `https://bidflip-....run.app` URL — the QR code on `/tv` automatically switches to it.

### Option B — 1-Command CLI Deploy
```powershell
.\deploy-cloudrun.ps1 -ProjectId YOUR_GCP_PROJECT_ID
```
*(macOS/Linux: `./deploy-cloudrun.sh`)*

### Attach Custom Domain (`bidflip.radarworks.dev`)
In Cloud Run → **Networking → Custom Domains → Add Mapping**, pick `bidflip.radarworks.dev`, and add the DNS records Google shows at your domain registrar. SSL is provisioned automatically.

---

## Deploy on Linux VPS
1. `git pull` on the server, run `npm run seed:40k` once (or copy `bidflip.db`), and run `PORT=4175 npm start` under `systemd`.
2. Reverse-proxy `bidflip.radarworks.dev` to `127.0.0.1:4175` (see `radarworks/Caddyfile`).
