# Ed (working name)

The client portal for the reel-editing service: marketing site, client
workspace and studio queue. Data lives in the Supabase project `ed-editor`
(London, free plan). The editing itself still runs in `~/herk-edit-kit` on the
Mac, which talks to the portal with `npm run portal`.

```bash
npm install
cp .env.example .env.local   # URL + publishable key from Supabase → ed-editor → API Keys
npm run dev
```

Open http://localhost:3000.

| Route | What it is |
| --- | --- |
| `/` | Marketing site |
| `/login` | Email sign-in link (no passwords) |
| `/app` | Client workspace: reels waiting on them, all reels |
| `/app/new` | Send a new reel (footage link + brief) |
| `/app/requests/[id]` | Storyboard review (Keep / Maybe / Drop + notes), final approval, download |
| `/app/brand` | Brand profile and golden set |
| `/admin` | Studio queue (studio accounts only): start editing, post finals, give clients access |

## Who sees what

- **Studio** (emails in `studio_emails`, currently thomaswalker067@gmail.com) sees every brand and reel.
- **Clients** see only brands they belong to. Add them in `/admin` → Give access; if they
  haven't signed in before, access is granted on their first sign-in.
- Clients can only move a reel through set actions (send notes, approve, request
  changes). Row level security enforces this in the database, not just the UI.
- Media sits in the private `media` bucket, one folder per brand, served by
  signed links that expire after an hour.

## The loop

1. Client sends a reel at `/app/new`.
2. On the Mac: `npm run portal -- list`, then `npm run portal -- pull R-1001`
   (makes `video-projects/<brand>-r1001/` with the brief, marks it Editing).
3. Edit as usual, then `npm run portal -- storyboard R-1001 beats.json`.
4. Client marks every beat and sends notes back.
5. `npm run portal -- final R-1001 final.mp4 poster.jpg` (or upload in `/admin`).
6. Client approves (saved to the golden set) or requests changes (next round).

The bridge needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the kit's `.env`.

## Database

`supabase/schema.sql` is the full schema and `supabase/seed.sql` the starting
brands. Both are already applied to `ed-editor`.

## Giving a client access

```bash
npm run portal -- invite client@example.com their-brand-slug --site https://<live-url>
```

This adds them to the brand and prints a one-time sign-in link to send them
(WhatsApp is fine). Set `PORTAL_URL` in the kit's `.env` to skip `--site`. The link
opens `/auth/confirm`, which works in any browser, so it doesn't matter where they
tap it. After that first sign-in they stay signed in on that device; on a new
device they use the email sign-in on `/login`.

## Going live

Live at **https://editor-app-3rn8.vercel.app** (Vercel project `editor-app-3rn8`,
Hobby plan, deploys from `main`). Done on 26 Nov 2026:

- Supabase org on Pro (no auto-pause); project-wide upload limit and `media`
  bucket both 500 MB (bucket allows video and images only).
- Vercel env vars `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  saved as **Config**, not Secret (a Secret build failed with "URL and API key
  are required"; both values are public anyway).
- Supabase Auth → URL Configuration: Site URL = the live URL; Redirect URLs =
  `https://editor-app-3rn8.vercel.app/**` and `http://localhost:3000/**`.
- Magic Link and Confirm signup templates link to
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/app`.
- `PORTAL_URL` set in the kit's `.env`, so `invite` needs no `--site`.
- Tested live: invite link → `/app`, R-1003 and its video load, `/admin`
  bounces a client, sign-out works.

Email (done 30 Nov 2026): sign-in emails go out through Resend as
`Ed <hello@portal.tomwalkerind.com>`, so they reach any client address.

- Resend domain `portal.tomwalkerind.com` (Ireland, eu-west-1), verified, in
  the same Resend account as thepubexchange.com.
- DNS at IONOS (tomwalkerind.com): TXT `resend._domainkey.portal` (DKIM),
  MX `send.portal` → `feedback-smtp.eu-west-1.amazonses.com` (10), TXT
  `send.portal` = `v=spf1 include:amazonses.com ~all`. Everything sits under
  `portal.`, so the root domain's IONOS mail is untouched.
- Supabase → Authentication → Emails → SMTP Settings: host `smtp.resend.com`,
  port 465, user `resend`, password = a Resend sending-only API key.
  Supabase caps auth email at 30/hour (Rate Limits page).
- Tested: `/login` → email delivered to Gmail inbox.

Still to do:

1. **Vercel Pro** once paying clients use it (Hobby is non-commercial only).
2. Optional: a custom domain, and a longer email link expiry
   (Authentication → Providers → Email) so WhatsApp invite links last over an hour.

## Still to do

- Notification emails when a storyboard or final is ready (tell clients by
  message until then).
- Terms and privacy pages: client footage is personal data under UK GDPR.
- Check the name is free to use, and settle pricing.
