# CYBER GLORY — Free Fire Guild Glory Bot & Web Panel

<p align="center">
  <img src="src/web/assets/cyber-logo.jpg" alt="CYBER GLORY" width="140" style="border-radius:24px">
</p>

<p align="center">
  <b>A full-stack, self-hosted Free Fire guild/glory automation panel with a squad bot engine, guest-account factory, credits &amp; coupon system, and a premium admin dashboard.</b>
</p>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white">
  <img alt="aiohttp" src="https://img.shields.io/badge/Server-aiohttp-2C5BB4">
  <img alt="Platform" src="https://img.shields.io/badge/Platform-Linux%20%7C%20Windows%20%7C%20Termux%20%7C%20PaaS-0A7">
  <img alt="Status" src="https://img.shields.io/badge/Status-Active-22c55e">
  <img alt="Bots per credit" src="https://img.shields.io/badge/Bots%20per%20credit-4-d9a95b">
  <img alt="Maintained by" src="https://img.shields.io/badge/Maintained%20by-Cyber%20Bot%20Community-8b5cf6">
</p>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [Requirements](#requirements)
- [Quick Start](#quick-start)
  - [Android / Termux](#android--termux)
  - [Linux](#linux)
  - [macOS](#macos)
  - [Windows PC](#windows-pc)
- [Default Admin Login](#default-admin-login)
- [Configuration](#configuration)
- [Deployment](#deployment)
  - [Render](#render)
  - [Railway](#railway)
  - [Vercel](#vercel)
- [Data &amp; Security](#data--security)
- [Troubleshooting](#troubleshooting)
- [Project Description &amp; Keywords](#project-description--keywords)
- [Credits](#credits)
- [Disclaimer](#disclaimer)

---

## Overview

**CYBER GLORY** is a Python **aiohttp** web application that controls a
**Free Fire BR-ranked squad bot engine**. It can create guest accounts, log them in, assemble a
4-player squad, join a guild/clan, search ranked matches and keep the session alive — all from a
browser dashboard.

The app ships with two portals:

| Portal | URL | Purpose |
|---|---|---|
| User portal | `/` → `/app` | Sign up / log in, redeem coupons, buy credits, launch squads, track glory |
| Admin portal | `/admin` → `/dashboard` | Bot control, squad manager, live console, users, coupons, branding |

The bot engine talks to Garena's mobile services directly (OAuth guest register, MajorLogin,
protobuf game gateway) and is driven by `src/core/br_engine.py` and
`src/core/guest_generator.py`.

> **Note:** this is an automation/research project. Game protocol versions, regional hosts and
> client versions change frequently, so the engine may need updates when Garena ships a new OB
> patch.

---

## Features

### Bot engine
- Guest-account factory (region-aware names, devices, passwords).
- Squad builder: 4 bots per squad, invite → accept → ready → start flow.
- Ranked match search with configurable timeout and region (`BD`, `IND`, `PK`, `SG`, `ID`, `ME`, …).
- Guild/clan join automation with baseline tracking and history.
- Session keep-alive, reconnect logic, packet jitter / safe-play timing.
- Live log stream (SSE-style console) and per-bot pause / restart / refresh.
- Auto-restore: saved squads in `data/teams/` are re-loaded on startup.

### User portal
- Sign up / sign in (SHA-256 hashed passwords, HTTP-only session cookies).
- Personal dashboard, squad status, glory history.
- **Credits** — 1 credit = up to 4 bots (one full squad); failed launches are refunded.
- **Coupons** — redeem `CYBER-XXXXXXXX` codes, one use per code.
- Password change, notices, support links.

### Admin dashboard
- Real-time bot state, logs, progress bars and statistics.
- Squad manager: create, start, pause, restart, delete teams.
- Users: list, add/remove credits, reset passwords.
- Coupons: generate, bulk-upload `.txt`, delete, see used/unused.
- **Website Branding**: name, tagline, logo (PNG/JPG/WEBP ≤ 600 KB), accent colour, footer,
  support link and maintenance mode.
- **Admin credentials**: change username / email / password (invalidates other admin sessions).
- Live console at `/index` and REST API for every action.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Language | Python 3.10+ (3.14 tested) |
| Web framework | `aiohttp` (routing, static files, cookies, middleware) |
| HTTP client | `httpx`, `requests` |
| Crypto | `pycryptodome` (AES-CBC game payloads) |
| Serialization | `protobuf`, generated `*_pb2.py` schemas, `protobuf-decoder` |
| Device metadata | `google-play-scraper` |
| Frontend | Hand-written HTML/CSS/JS (no build step), `brand.js` + `theme.css` |
| Storage | Flat JSON files under `data/` |
| Terminal output | `colorama` |

---

## Project Structure

```text
.
├── app.py                     # Entry point: adds src/ to sys.path and runs asyncio main()
├── requirements.txt           # Python dependencies
├── Procfile                   # `web: python app.py` (Render / Railway / Heroku-style)
├── render.yaml                # Render Blueprint (web service + optional disk)
├── .env.example               # PORT / WEB_HOST template
├── README.md
├── data/                      # Runtime state (git-ignored, never commit)
│   ├── admin_auth.json        #   admin username/email/password hash
│   ├── users.json             #   user accounts + credits + redeemed coupons
│   ├── coupons.json           #   coupon codes
│   ├── accounts.json          #   generated guest accounts
│   ├── token_cache.json       #   cached access tokens per UID
│   ├── devices.json           #   spoofed device fingerprints
│   ├── glory.json             #   last known glory counters
│   ├── clan_state.json        #   baseline clan snapshot
│   ├── clan_history.json      #   glory/clan history
│   └── teams/group_*.json     #   saved squads (auto-restored on boot)
└── src/
    ├── paths.py               # Absolute paths + auto-creates data/ and asset dirs
    ├── server.py              # aiohttp app: auth, sessions, APIs, admin, squad orchestration
    ├── core/
    │   ├── br_engine.py       # Garena protocol client: login, gateway, team, match, keep-alive
    │   └── guest_generator.py # Guest register + MajorLogin + profile bootstrap
    ├── proto/
    │   ├── message_ids.py     # Message-ID → name map for the binary gateway
    │   ├── StartMatch_pb2.py  # Matchmaking payloads
    │   ├── infoClan_pb2.py    # Clan info payloads
    │   ├── reqClan_pb2.py     # Clan request payloads
    │   └── thunderFF_pb2.py   # Misc game payloads
    └── web/
        ├── assets/            # cyber-logo.jpg, cyber-mark.svg, brand.js, theme.css
        └── templates/         # login.html, user.html, admin_login.html, dashboard.html, index.html
```

### File-by-file analysis

| File | Lines (approx.) | Responsibility |
|---|---:|---|
| `app.py` | 15 | Bootstraps `sys.path`, runs `asyncio.run(main())`. |
| `src/paths.py` | 20 | Single source of truth for paths; creates `data/` on import. |
| `src/server.py` | 4 400 | `aiohttp` app, ~40 REST endpoints, role-scoped sessions, credit/coupon logic, admin settings, branding upload, bot-state fan-out, startup auto-restore. |
| `src/core/br_engine.py` | 4 600 | The protocol client: guest token → MajorLogin → TCP gateway handshake → squad invites → `StartMatch` → movement/keep-alive loop. Handles AES encryption, protobuf framing, reconnect and rate-limit jitter. |
| `src/core/guest_generator.py` | 1 050 | Builds fresh guest accounts: OAuth `guest:register`, `token:grant`, device/region spoofing, nickname creation, `MajorRegister`/`ChooseNewbieChoice`. |
| `src/proto/*.py` | — | Compiled protobuf message definitions and the message-ID name table. |
| `templates/login.html` | 226 | User sign-in / sign-up landing page. |
| `templates/user.html` | 2 568 | Full user SPA: dashboard, squads, coupons, glory chart, modals. |
| `templates/admin_login.html` | 11 | Standalone admin login. |
| `templates/dashboard.html` | 1 316 | Admin control centre: bots, users, coupons, branding, logs. |
| `templates/index.html` | 379 | Live console. |
| `assets/brand.js` | 100 | Injects branding from `window.__BRAND`, rewrites text/logo, 3-D tilt effect. |
| `assets/theme.css` | 250 | Shared theme layer, accent variables. |

---

## How It Works

1. **Guest registration** — `guest_generator.py` calls Garena OAuth
   (`/api/v2/oauth/guest:register`, `app_id=100067`) with an HMAC-signed payload and generates a
   random 64-char password + device fingerprint.
2. **Token grant** — the same UID/password is exchanged at
   `/api/v2/oauth/guest/token:grant` for an `access_token` + `open_id`, cached in
   `data/token_cache.json`.
3. **Major login** — the token is posted to the regional login host
   (`loginbp.*/MajorLogin`), followed by profile bootstrap (`MajorRegister` / `ChooseNewbieChoice`).
4. **Gateway handshake** — `br_engine.py` opens a TCP connection to the match gateway, performs the
   AES-protected protobuf handshake and keeps the session alive with heartbeats.
5. **Squad assembly** — the leader invites the other 3 bots, each accepts, all set ready.
6. **Match start** — a `StartMatch` protobuf is sent for the configured region/mode; the engine then
   streams movement/keep-alive packets until the match ends.
7. **Glory tracking** — clan/glory counters are snapshotted into `glory.json`,
   `clan_state.json` and `clan_history.json` and surfaced in the dashboards.

The web layer never blocks on the engine: squad launches run in `asyncio` tasks and push progress
to the UI through `/api/progress`, `/api/logs` and `/api/state`.

---

## Requirements

- Python **3.10+** (3.12 recommended; 3.14 tested)
- `pip`
- ~150 MB RAM per 4-bot squad (plus the web server)
- Network access to Garena endpoints (some regions may need a matching IP/region)

Install dependencies:

```bash
pip install -r requirements.txt
```

---

## Quick Start

### Android / Termux

```bash
pkg update -y && pkg upgrade -y
pkg install -y python git
git clone https://github.com/mahbub-shaon/ff-guild-glory-bot-.git
cd ff-guild-glory-bot-
pip install --upgrade pip
pip install -r requirements.txt
termux-wake-lock
PORT=20000 python app.py
```

Open `http://127.0.0.1:20000` in your phone browser (or `http://<phone-ip>:20000` from a PC on the
same Wi-Fi).

### Linux

```bash
sudo apt update && sudo apt install -y python3 python3-venv python3-pip git
git clone https://github.com/mahbub-shaon/ff-guild-glory-bot-.git
cd ff-guild-glory-bot-
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
PORT=20000 python app.py
```

Run it permanently with `systemd`:

```ini
# /etc/systemd/system/cyber-glory.service
[Unit]
Description=CYBER GLORY panel
After=network.target

[Service]
WorkingDirectory=/opt/ff-guild-glory-bot-
ExecStart=/opt/ff-guild-glory-bot-/.venv/bin/python app.py
Restart=always
Environment=PORT=20000
User=www-data

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now cyber-glory
sudo journalctl -u cyber-glory -f
```

### macOS

```bash
brew install python git
git clone https://github.com/mahbub-shaon/ff-guild-glory-bot-.git
cd ff-guild-glory-bot-
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
PORT=20000 python app.py
```

### Windows PC

**Command Prompt (cmd):**

```bat
py -3.12 -m venv .venv
.venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt
set PORT=20000
python app.py
```

**PowerShell:**

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
$env:PORT = "20000"
python app.py
```

If PowerShell blocks activation, allow scripts for the current user once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Then open <http://localhost:20000>. To start it automatically, create a Task Scheduler task with
`python.exe app.py` as the action and the project folder as the working directory.

---

## Default Admin Login

A fresh install (no `data/admin_auth.json`) auto-creates the default admin account on first boot:

| Field | Value |
|---|---|
| Admin URL | `/admin` |
| Username | `cyberbot` |
| Password | `cyber` |
| Email | `cyberbot@cyberglory.local` |

**Change the password immediately** from *Dashboard → Admin Credentials*. Session cookies are
HTTP-only and are invalidated for other admins when the password changes.

> The admin username also accepts the admin email. New users start with **0 credits**; a normal
> account is stored in `data/users.json`, the admin in `data/admin_auth.json`.

---

## Configuration

| Variable | Default | Description |
|---|---|---|
| `PORT` | `20000` | HTTP port (Render/Railway inject this automatically). |
| `WEB_HOST` | `0.0.0.0` | Bind address; use `127.0.0.1` for local-only access. |

Other settings live in the admin dashboard (branding, coupons, maintenance mode, buy-credits link,
notices) and in code constants (`BRAND_DEFAULT` in `src/server.py`, `Config` in
`src/core/guest_generator.py`).

---

## Deployment

### Render

**Option A — Blueprint (recommended).** The repo ships `render.yaml`.

1. Push the repo to GitHub.
2. Render Dashboard → **New +** → **Blueprint** → select the repo → **Apply**.
3. Render creates a Python web service with:
   - Build: `pip install -r requirements.txt`
   - Start: `python app.py`
   - Health check path: `/api/ping`

**Option B — manual web service.**

1. Render Dashboard → **New +** → **Web Service** → connect the repo.
2. Runtime **Python**, Build Command `pip install -r requirements.txt`,
   Start Command `python app.py`.
3. Add environment variable `WEB_HOST=0.0.0.0` (Render sets `PORT` itself).
4. Deploy, then open `https://<service>.onrender.com`.

**Persistent data (important).** Free Render instances have an ephemeral filesystem, so `data/`
is wiped on redeploy/restart. On a paid plan attach a disk:

```yaml
disk:
  name: cyber-glory-data
  mountPath: /opt/render/project/src/data
  sizeGB: 1
```

Useful CLI commands:

```bash
# trigger a deploy with a deploy hook
curl -X POST "https://api.render.com/deploy/srv-XXXXXXXX?key=YYYY"

# stream logs
# Dashboard → your service → Logs
```

### Railway

Railway builds with Nixpacks and honours the `Procfile` / `requirements.txt` automatically.

```bash
npm i -g @railway/cli
railway login
railway init                 # create a new project
railway up                   # build & deploy from the current folder
railway variables set WEB_HOST=0.0.0.0
railway domain               # generate https://<name>.up.railway.app
```

Or via the dashboard:

1. **New Project** → **Deploy from GitHub repo** → select the repo.
2. Railway detects Python and runs `python app.py`.
3. **Settings → Networking → Generate Domain** to get a public URL.
4. **Variables** → `WEB_HOST=0.0.0.0` (Railway injects `PORT`).
5. **Volumes** → add a volume mounted at `/app/data` so bots, users and coupons survive deploys.

### Vercel

> **Important:** Vercel is a serverless platform. It cannot keep a long-running Python process,
> background bot tasks, TCP game gateways or an in-memory session store alive, and its filesystem is
> read-only/ephemeral. **The full bot engine will not run on Vercel.** Use Render or Railway for the
> backend.

If you only want a public front door, deploy a Vercel proxy that forwards everything to your Render
or Railway URL:

```bash
npm i -g vercel
vercel login
vercel            # first deploy (preview)
vercel --prod     # production deploy
```

`vercel.json` in the project root:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "https://YOUR-APP.onrender.com/$1" }
  ]
}
```

Then visit `https://<project>.vercel.app`; all panel pages, assets and APIs are served by the
Render/Railway backend, while Vercel only proxies requests.

Other one-command PaaS options that **do** support long-running services:

```bash
# Koyeb
koyeb app init cyber-glory --git github.com/mahbub-shaon/ff-guild-glory-bot- --git-branch main \
  --ports 8000:http --routes /:8000 --env PORT=8000

# Fly.io
fly launch --no-deploy
fly secrets set WEB_HOST=0.0.0.0
fly deploy
```

For any container/PaaS platform the start command is always:

```bash
python app.py
```

---

## Data & Security

- All state is flat JSON in `data/`; back that folder up before migrating hosts.
- `data/` is listed in `.gitignore` — **never commit it**: it contains guest-account credentials,
  access tokens, user records and the admin password hash.
- Passwords are stored as **unsalted SHA-256** hashes (legacy design). For production, put the app
  behind HTTPS (reverse proxy / platform TLS) and use a strong admin password.
- Session tokens are random 32-byte URL-safe strings kept in memory; restarting the server logs
  everyone out.
- `WEB_HOST=0.0.0.0` exposes the panel to your LAN — restrict it with a firewall or set
  `WEB_HOST=127.0.0.1` behind a reverse proxy.
- The admin login is rate-limited only by the platform; add a reverse-proxy rate limit if public.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `ModuleNotFoundError: aiohttp` | Activate the venv and re-run `pip install -r requirements.txt`; make sure you use the same Python (`python -m pip`). |
| Admin login returns `503 Admin credentials are not configured` | `data/admin_auth.json` is missing — restart the app to auto-create it, or restore the file from backup. |
| Port already in use | `PORT=20001 python app.py` (Linux/macOS) or `set PORT=20001` (Windows). |
| `[CLAN] Join status: 401` | The guest token is stale or the region/host changed — refresh accounts, or update the login host for your region. |
| Bot disconnects after a match | Keep-alive/patch mismatch; check the console for the OB version and update `GEN_ReleaseVer` / `GEN_GameVer`. |
| Data disappears after deploy | Enable a persistent disk/volume mounted at the app's `data/` folder. |
| `protobuf` version errors | `pip install --upgrade "protobuf>=7.35.1" "protobuf-decoder>=0.2.0"` inside the venv. |

### Game updates & version fallback

`version.ggwhitehawk.com` (the version endpoint) can report a new OB release **before** the
`loginbp` host accepts it. Example: after the OB56 rollout `ver.php` returned
`OB56 / 1.135.3`, but `MajorRegister` answered `HTTP 500` until the request was sent with
`OB55 / 1.134.21`.

The generator now handles this automatically:

1. it probes the version returned by `ver.php` first;
2. if `MajorRegister` fails, it retries with the bundled last-known-good version
   (`Config.RELEASE_VER` / `Config.GAME_VERSION`);
3. the pair that succeeds is cached in `_PREFERRED_VERSION` and used for the next accounts,
   so only the first account after a bad `ver.php` update pays the extra probe;
4. `guest:register` uses both the classic `api/v2/oauth/guest/token:grant` endpoint and the
   newer form-encoded `oauth/guest/token/grant` endpoint as a fallback, with updated
   GarenaMSDK client agents (app 2.129–2.132).

A fallback event is reported in the panel log as
`[VERSION] Login host rejected OB56/1.135.3; using OB55/1.134.21`.

---

## Project Description & Keywords

**Suggested GitHub repository description:**

> CYBER GLORY — Free Fire guild glory bot & web panel: squad bot engine, guest account generator,
> admin dashboard, credits & coupons, branding, deployable on Render/Railway/VPS.

**Topics / keywords:**

`free-fire` `freefire` `garena` `guild-glory` `br-ranked` `bot` `automation` `game-bot`
`guest-account-generator` `account-generator` `aiohttp` `python` `web-panel` `admin-dashboard`
`protobuf` `reverse-engineering` `game-protocol` `squad-bot` `credits-system` `coupon-system`
`self-hosted` `render` `railway` `termux` `android` `windows` `cyber-glory` `cyber-bot-community`

---

## Credits

**Developed and maintained by [Cyber Bot Community](https://github.com/mahbub-shaon).**

All branding, protocol tooling, panels and documentation in this repository are part of the
**Cyber Bot Community** project. Community name and identity: **Cyber Bot Community**.

---

## Disclaimer

This project is provided for **educational and research purposes only**. Automating game clients,
mass-creating guest accounts and using bots may violate Garena's Terms of Service and can lead to
account or IP bans. You are solely responsible for how you use this software and for complying with
the laws and terms that apply to you. The authors and **Cyber Bot Community** accept no liability
for any loss, ban or damage caused by this project. No warranty is provided; use at your own risk.

---

<p align="center">
  <sub>© Cyber Bot Community — CYBER GLORY · Built with Python &amp; aiohttp</sub>
</p>
