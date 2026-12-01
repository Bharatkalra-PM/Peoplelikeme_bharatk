# People Like Me — Don't switch careers alone

**The go-to place for a career change in any field.**

People Like Me matches a **career changer** one-on-one with an approved **Career Guide** who made that exact career transition 1–5 years ago for a structured **four-week pilot** (one 30-minute call a week). Peer pods remain gated behind `PODS_ENABLED=false`.

---

## v2 Upgrade Highlights

### 1. Email OTP Sign-In with Demo Skip (`/signup`)
- **Upfront options**: **Continue with Google** and **Continue with email** (`Send code` → 6-digit verification screen).
- **6-digit code screen**:
  - Six single-digit input boxes; pasting a 6-digit code fills all six automatically.
  - **Resend code** enabled after a 30-second cooldown, plus **Change email**.
  - Clear inline error states for wrong code, expired code (10 minutes), and too many attempts.
  - Secondary **Skip OTP (demo)** button shown only when `DEMO_SKIP_OTP=true` (default `true` in `.env.example` and Render).
- **Server & Admin**:
  - Uses Supabase Email OTP (`signInWithOtp` / `verifyOtp`) and server-side service-role session creation (`auth.admin.generateLink`) for demo skip so the service-role key never reaches the browser.
  - Rate-limited by IP and email; returns `403` when `DEMO_SKIP_OTP=false`.
  - Accounts using demo skip are flagged `otp_skipped = true` and badged **OTP skipped** in Admin (`/admin` and `/database`).

### 2. Minimal Career-Focused Visual Design (Option A: Ink & Lavender)
- Centralized in [`src/index.css`](file:///C:/Users/bhara/antigravity/People-Like-Me/src/index.css) via CSS custom properties and Tailwind `@theme inline` tokens for both light and dark modes:
  - `bg` (`#FFFFFF` / `#0F0E14`), `surface` (`#F7F6FB` / `#17151F`), `border` (`#E6E3EF` / `#2A2735`)
  - `ink` (`#16141F` / `#F2F0F7`), `muted` (`#5F5B6E` / `#A9A4B8`)
  - `primary` (`#5B4BDB` / `#9D92F2`), `primary-soft` (`#EEEBFC` / `#262142`)
  - `success` (`#1F8A5B` / `#4CC38A`), `warning` (`#B26A00` / `#F0B35B`), `danger` (`#C4372B` / `#F07A6F`)
- **Typography & Layout**: `Inter` across four strict sizes (`28px`, `20px`, `16px`, `14px`), `12px` card radius, `1px` borders, one primary button per screen, visible `primary` focus rings, and zero legacy green/yellow hexes.

### 3. Three-Layer Progress Dashboard (Planned vs Actual)
- **Layer 1 — Home (`/home`)**: Fits cleanly on one phone screen with strictly four blocks:
  1. **Header**: `Week N of 4` + status badge (**On track**, **1 behind**, **Behind**, or **Ahead**).
  2. **Planned vs Actual Chart**: Dashed `muted` planned baseline vs solid `primary` actual line (up to the current week), plus plain summary sentence (*"You planned 3 milestones by now and have done 2."*). Preserves the original baseline when edited later (`"Plan updated in week N"`). Shows Day-1 empty state before the first call.
  3. **Next Call Card**: Career Guide's name, date/time, **Join** (active 10 minutes prior), and **Reschedule**.
  4. **Primary Action**: **Update this week's goals**.
  - Two quiet links underneath: **My plan** and **My Career Guide**.
- **Layer 2 — Week View (`/plan`)**: Four weeks with `Planned X · Done Y`, weekly goals (`Done`, `Partly`, `Not yet`), milestones due, and call attendance status.
- **Layer 3 — Detail Modal**: Tapping any goal or milestone shows its description, target week, status history, and Career Guide's note, with **Mark done** and **Ask my guide about this** (adds directly to next call's agenda).
- **Career Guide View**: Career Guides see the exact same Planned vs Actual chart for each of their career changers (`/guide-home` & `/guide-home/switcher/:id`).

### 4. Seven Pilot Career Moves Across Fields
- **Product moves**: `Sales to product`, `Operations to product`, `Developer to product`
- **New cross-industry moves**:
  - `Marketing to investment banking`
  - `Psychology to law`
  - `Teaching to learning and development`
  - `Mechanical engineering to data analytics`
- Includes 12 new fictional Career Guides (`Demo profile` badge, 3 per new move), move-specific milestone templates, mid-pilot demo career changers (`Operations → Product` and `Psychology → Law`), presenter switcher in Demo Mode, and a 1-click Admin switch (`/admin/pilot`) to hide demo profiles from real matching.

---

## Environment Settings (`.env` / Render)

| Variable | Default | Purpose |
|---|---|---|
| `DEMO_SKIP_OTP` | `true` | Enables `/api/auth/skip-otp` and shows **Skip OTP (demo)** on `/signup` |
| `VITE_DEMO_SKIP_OTP` | `true` | Client mirror for initial render before `/api/config` resolves |
| `PODS_ENABLED` | `false` | Keeps Phase 2 peer pods hidden during the 1:1 Career Guide pilot |
| `GEMINI_API_KEY` | — | Server-side Gemini profile & milestone drafting |
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` | — | Supabase Auth OTP & Postgres RLS |

---

## Running & Testing

```bash
npm install
npm run dev          # Starts Express + Vite server on http://localhost:3000
npm run lint         # TypeScript check (tsc --noEmit)
npm run test:unit    # Matching & Planned-vs-Actual unit tests
npm run test:e2e     # Playwright end-to-end suite (tests/v2-upgrade.spec.ts)
npm run build        # Production bundle
```
