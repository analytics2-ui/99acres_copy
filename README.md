# PropNest — 99acres-er moto Real Estate App

**Builder** ra login kore nijer project (photo, price, BHK, amenities, RERA) upload korte parbe.
**Customer** ra project search/filter kore dekhte parbe ar builder ke enquiry pathate parbe.
Builder er dashboard e sob enquiry (lead) dekhabe.

**Tech:** Next.js 15 (App Router) + Tailwind CSS + Supabase (Database, Login, Image Storage) → Vercel e deploy

---

## Step 1 — Supabase setup (free)
1. https://supabase.com e account khulun → **New Project** banan.
2. Left menu → **SQL Editor** → `supabase/schema.sql` file er puro code paste kore **Run** korun.
   (Eta tables, security rules ar `project-images` storage bucket toiri kore debe.)
3. **Project Settings → API** theke copy korun:
   - `Project URL`
   - `anon public` key
4. (Optional) Testing er somoy email-confirm bondho rakhte chaile:
   **Authentication → Sign In / Providers → Email → "Confirm email"** off korun.

## Step 2 — Local e chalan
```bash
npm install
cp .env.example .env.local     # tarpor .env.local e URL ar key bosan
npm run dev
```
Browser e kholun: http://localhost:3000

## Step 3 — Vercel e deploy
1. Code ta GitHub e push korun.
2. https://vercel.com → **Add New → Project** → GitHub repo select korun.
3. **Environment Variables** e add korun:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Deploy** click korun. 
5. Deploy er por Supabase → **Authentication → URL Configuration** e
   `Site URL` = apnar Vercel URL (e.g. `https://propnest.vercel.app`) bosan.

---

## Pages
| URL | Ki ache |
|---|---|
| `/` | Home — search bar, latest projects |
| `/projects` | Sob project + filter (city, type, status, BHK, budget, sort) |
| `/projects/[id]` | Project details, photo gallery, amenities, enquiry form |
| `/signup` | Builder / Buyer registration |
| `/login` | Login |
| `/dashboard` | Builder: nijer projects + leads · Buyer: nijer enquiries |
| `/dashboard/new` | Notun project upload (photo soho) |
| `/dashboard/edit/[id]` | Project edit |

## Security
- Supabase Row Level Security on ache: shudhu **builder** role project add korte pare, ar nijer project-i edit/delete korte pare.
- Enquiry shudhu sei project er builder dekhte pay.
- Photo direct browser theke Supabase Storage e upload hoy (Vercel er 4.5MB limit lage na), max 5MB/photo, 10 ta/project.

## Porer step e ja add kora jay
- Admin panel (project approve/reject)
- Google Maps location
- Shortlist / favourite
- Floor plan PDF, brochure upload
- Enquiry ele builder ke email/WhatsApp notification
