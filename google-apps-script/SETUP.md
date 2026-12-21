# Google Sheets RSVP Setup Guide (5 Minutes, Free)

This connects your wedding website RSVP form straight to a **Google Sheet** — no paid tools and no complicated backend setup.

## Step 1: Create the Google Sheet
1. Open [Google Sheets](https://sheets.google.com) and click **Blank spreadsheet**.
2. Name it: **`Abhishek & Anjali Wedding RSVPs`**.
3. You don't need to type any column headers manually — the script creates them automatically (`Timestamp`, `Name`, `Phone`, `Guest Counts`, `Function Picker`, `Message`, `Invite Type`).

## Step 2: Add the Script
1. Inside your Google Sheet, click **Extensions → Apps Script**.
2. Delete the sample code inside the editor (`function myFunction() { ... }`).
3. Open `google-apps-script/Code.gs` from this project, copy **everything**, and paste it into the Apps Script editor.
4. Click the **Save** icon (or `Ctrl + S`). Name the project **`Wedding RSVP API`**.

## Step 3: Deploy as a Web App
1. Click the blue **Deploy** button (top right) → **New deployment**.
2. Click the gear icon next to *Select type* → choose **Web app**.
3. Fill in:
   - **Description:** `RSVP v1`
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**
4. Click **Deploy**.
5. Click **Authorize access** → choose your Google account → click **Advanced** → **Go to Wedding RSVP API (unsafe)** → **Allow** (this warning only appears because *you* wrote the script — it only touches your own spreadsheet).
6. Copy the **Web app URL** (it looks like `https://script.google.com/macros/s/AKfycb.../exec`).

> **Quick test:** Paste that URL into a browser tab. You should see:
> `{"ok":true,"status":"Abhishek & Anjali RSVP endpoint is live."}`

## Step 4: Connect It to Your Website
- **For local testing:** Copy `.env.example` to `.env`, paste your Web app URL:
  ```env
  VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
  ```
  Then restart `npm run dev`.
- **For Vercel (live website):** Open your Vercel project → **Settings → Environment Variables** → add:
  - Name: `VITE_GOOGLE_SCRIPT_URL`
  - Value: your Web app URL
  - Click **Save** and **Redeploy**.

## Viewing Responses & Exporting to Excel
- Open your Google Sheet anytime to see every RSVP in real time under the **`RSVPs`** tab.
- To export to Excel: **File → Download → Microsoft Excel (.xlsx)**.
- To sum total expected guests: in any blank cell, type `=SUM(D2:D500)`.

## Built-in Protections
- **Duplicate prevention:** Checks normalized mobile numbers so the same phone number isn't accidentally saved twice.
- **Race-condition lock:** Handles multiple guests submitting at the exact same second safely.
- **Spam shield:** Hidden honeypot field silently blocks automated bots.
- **Excel safety:** Neutralizes formula characters (`=`, `+`, `-`, `@`) and preserves phone numbers as clean text.

## Note on Supabase
Your existing `supabase-setup.sql` file and `@supabase/supabase-js` package have **not** been deleted, so nothing from your previous setup is lost.
