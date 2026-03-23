# Free Deployment (Production Checklist)

## Recommended: Vercel (Free Tier)

1. Push repo to GitHub.
2. Import project in Vercel.
3. Set framework to Next.js (auto-detected).
4. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your deployed URL)
   - Optional: `NEXT_PUBLIC_API_BASE`
5. Deploy.

## Build/Runtime Settings

- Use Node 20 LTS for best stability with Next 14.
- Install command: `yarn install`
- Build command: `yarn build`
- Start command: `yarn start` (handled automatically on Vercel)

## App Notes

- Protected dashboard routes now redirect unauthenticated users to:
  - `/login?next=<target>`
- After login, users are returned to the intended page.
- Landing page CTA links use direct login routing to avoid slow middleware redirects.

## Optional Backup (Also Free)

- Netlify can host Next.js, but Vercel is generally smoother for App Router + middleware.

