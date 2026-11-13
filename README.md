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

## Before it goes live

- **Email:** Supabase's built-in sender only delivers to your own team's
  addresses and is rate limited. Add custom SMTP (for example Resend) before
  inviting clients.
- **Uploads:** the free plan caps each file at 50 MB. Export review copies
  under that, or move to Pro.
- **Hosting:** deploy (for example Vercel), set the two env vars, and add the
  live URL to Supabase → Authentication → URL Configuration.
- Notification emails when a storyboard or final is ready.
- Check the name is free to use, and settle pricing.
