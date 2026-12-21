# Abhishek & Anjali — From a Friend Request to Forever

A mobile-first Indian wedding invitation and seven-chapter 3D love story built with React, Vite, custom CSS, and Lucide icons.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Invitation links

The same website renders three invitation categories:

- `/invite/full` — all four functions
- `/invite/abhishek` — Abhishek's Grahsatak, Reception, and Marriage
- `/invite/anjali` — Reception, Anjali's Grahsatak, and Marriage

Vercel handles SPA fallback automatically for these routes.

## RSVP setup (Google Sheets — Free)

Responses are saved straight to a Google Sheet through a free Google Apps Script Web App.

1. Follow the 5-minute guide in [`google-apps-script/SETUP.md`](./google-apps-script/SETUP.md).
2. Copy `.env.example` to `.env` and set:

```env
VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
```

3. Restart `npm run dev` (and add `VITE_GOOGLE_SCRIPT_URL` in Vercel → **Settings → Environment Variables**, then redeploy).

Sheet columns created automatically under the `RSVPs` tab:
`Timestamp` | `Name` | `Phone` | `Guest Counts` | `Function Picker` | `Message` | `Invite Type`

Without `VITE_GOOGLE_SCRIPT_URL`, the form stays in safe preview mode and clearly informs the guest without pretending to save a response.

## Deploy on Vercel

1. Push this folder to GitHub (`main` branch).
2. Import the repository in Vercel (Framework preset: **Vite**, Build: `npm run build`, Output: `dist`).
3. Add `VITE_GOOGLE_SCRIPT_URL` under Environment Variables.
4. Deploy.
