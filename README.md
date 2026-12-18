# Centralised Animal Rescue & Foster Home Management System

A web app for one foster-home organisation in Mangaluru. It keeps animal records, rescue requests, medical history, vaccinations, foster placements and adoptions in one database.

## Users
- **Public reporters:** submit rescue requests and track their status.
- **Adopters:** browse available animals and apply to adopt.
- **Employees:** verify requests and manage animal, foster, vaccination and adoption records.
## Tech stack
React + Vite, Tailwind CSS, React Router, Supabase (PostgreSQL, Auth, Storage), GitHub, Vercel.

## Setup (about 10 minutes)
1. Node.js 22.12 or newer, or 20.19 or newer.

2. Clone and install:
   ```bash
   git clone https://github.com/Jessel-Ruby/animal-rescue-system.git
   cd animal-rescue-system
   npm install
   ```
3. Create a file named `.env.local` in the project root (same level as `package.json`):
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
   Copy `.env.example` if needed. Never commit `.env.local`. Never use or expose the Supabase `service_role` key in Vite or frontend code.
4. Run `npm run dev` and open `http://localhost:5173/health`. You should see the database time.

## Supabase setup
- Create the project schemas and functions in `supabase/` using the SQL execution order documented in `docs/database-integration.md`.
- Use Supabase Authentication for staff/foster login.
- Add matching rows to `employee.email` for each authenticated Supabase Auth account; role values are `admin`, `staff`, `volunteer`, or `foster`.
- Do not store passwords in the database tables.

## Available validation commands
```bash
npm test
npm run lint
npm run build
npm run preview
```
`npm run preview` serves the production build locally. Live login, RLS and Supabase behavior require valid Supabase configuration and authenticated test accounts.

## Folder owners
| Path | Owner |
|---|---|
| `src/main.jsx`, `src/App.jsx`, `src/lib/`, `src/context/`, `src/components/`, `src/pages/Health.jsx`, `src/pages/staff/Login.jsx`, `vite.config.js`, `README.md` | Member 1 |
| `supabase/`, `docs/` (ER, schema, dictionary) | Member 2 |
| `ReportAnimal`, `TrackRequest`, `staff/Requests`, `staff/Animals`, `staff/AnimalProfile` | Member 3 |
| `staff/Medical`, `staff/Vaccinations`, `staff/Foster` | Member 4 |
| `Home`, `Adopt`, `staff/Adoptions`, `staff/Dashboard`, `tests/` | Member 5 |

## Rules
- Use only `src/lib/supabaseClient.js` to talk to the database.
- Column names must match `supabase/schema.sql` exactly.
- Read `docs/database-integration.md` before calling any function.
- Dates are `YYYY-MM-DD`. Always show the database `error.message`.
- Only Member 1 adds routes to `App.jsx`.

## Daily workflow
```bash
git checkout main
git pull
git checkout -b m3-report-form      # format: member-feature
# edit only your own files, then:
git add <your files>
git commit -m "Describe what works"
git push -u origin m3-report-form
```
Open a pull request on GitHub; Member 1 merges it.