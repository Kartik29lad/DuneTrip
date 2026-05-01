# DuneTrip — Setup Guide

## Prerequisites

- Node.js ≥ 18.17.0
- npm ≥ 9.x
- MongoDB 6+ (local or Atlas)

---

## Local Development

### 1. Environment Variables

**Root `.env`** (web app, port 3000):
```bash
cp .env.example .env
```

Edit `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/dunetrip
NEXTAUTH_SECRET=<run: openssl rand -base64 32>
NEXTAUTH_URL=http://localhost:3000
OPENAI_API_KEY=sk-...
CLOUDINARY_CLOUD_NAME=your-cloud
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret
NEXT_PUBLIC_CLOUDINARY_CLOUD=your-cloud
NEXT_PUBLIC_CLOUDINARY_PRESET=dunetrip
NEXT_PUBLIC_GOOGLE_MAPS_KEY=AIzaSy...
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_WEB_URL=http://localhost:3000
NEXT_PUBLIC_ADMIN_URL=http://localhost:3001
```

**Admin `.env.local`** (port 3001):
```bash
cp apps/admin/.env.local.example apps/admin/.env.local
```

Edit `apps/admin/.env.local`:
```env
NEXTAUTH_SECRET=<same value as root .env>
NEXTAUTH_URL=http://localhost:3001
NEXT_PUBLIC_WEB_URL=http://localhost:3000
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Seed Database

```bash
npm run seed
```

Seeded data:
- 3 airports (DXB, DWC, SHJ)
- 5 ride types (Economy → Minibus)
- 8 hotels (Burj Al Arab, Atlantis, etc.)
- 8 attractions (Burj Khalifa, Dubai Mall, etc.)
- 1 admin user: `admin@dunetrip.ae` / `Admin@DuneTrip2025`

### 4. Start Dev Servers

```bash
# Both apps simultaneously (recommended)
npm run dev

# Or individually
npm run dev:web    # → http://localhost:3000
npm run dev:admin  # → http://localhost:3001
```

---

## External Services

### Cloudinary (Image Uploads)
1. Create free account at [cloudinary.com](https://cloudinary.com)
2. Dashboard → Settings → Upload → Add upload preset
3. Preset name: `dunetrip`, Signing mode: **Unsigned**
4. Copy **Cloud name** to env vars

### OpenAI (AI Trip Planner)
1. Get API key from [platform.openai.com](https://platform.openai.com)
2. Set `OPENAI_API_KEY=sk-...` in `.env`
3. Model used: `gpt-4o-mini` (cost-efficient)

### Google Maps (Route Preview)
1. Enable **Maps Embed API** at [console.cloud.google.com](https://console.cloud.google.com)
2. Create an API key with Maps Embed API allowed
3. Set `NEXT_PUBLIC_GOOGLE_MAPS_KEY=AIzaSy...`
4. Maps are optional — a placeholder shows if key is missing

### MongoDB Atlas (Production)
Replace `MONGODB_URI` with your Atlas connection string:
```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/dunetrip?retryWrites=true&w=majority
```

---

## Production Deployment (Vercel)

### Deploy Web App
1. Push to GitHub
2. Import `apps/web` in Vercel as a new project
3. Set all env vars from `.env`
4. Set `NEXTAUTH_URL` to your production domain

### Deploy Admin Panel
1. Import `apps/admin` as a separate Vercel project
2. Set env vars from `apps/admin/.env.local`
3. Set `NEXTAUTH_URL` to admin's production URL
4. Set `NEXT_PUBLIC_WEB_URL` to web app's production URL

### Build Commands
```bash
# Vercel auto-detects Next.js — no custom build command needed
# Or manually:
npm run build
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both apps with Turbo |
| `npm run dev:web` | Start web app only (port 3000) |
| `npm run dev:admin` | Start admin only (port 3001) |
| `npm run build` | Build both apps |
| `npm run seed` | Seed MongoDB with demo data |
| `npm run lint` | Lint all packages |
| `npm run clean` | Remove all build artifacts and node_modules |

---

## Troubleshooting

### `NEXTAUTH_SECRET` error
Run `openssl rand -base64 32` and paste the output into both `.env` and `apps/admin/.env.local`.

### MongoDB connection refused
Make sure MongoDB is running: `mongod --dbpath /data/db`

### Admin login not working
Ensure `NEXTAUTH_URL=http://localhost:3001` is set in `apps/admin/.env.local` (not the root `.env`).

### Images not uploading
Check Cloudinary preset is set to **Unsigned** and the preset name matches `NEXT_PUBLIC_CLOUDINARY_PRESET`.

### Maps not showing
The Google Maps key needs **Maps Embed API** enabled in Google Cloud Console. Route previews degrade gracefully without it.
