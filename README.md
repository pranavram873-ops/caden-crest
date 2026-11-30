# STITCHFLOW | Caden Crest

Production-ready garment workshop management system for Caden Crest, built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Features
- **Authentication & Workspace RLS**: Secure email/password login and sign-up with Supabase Auth and strict Row Level Security (RLS) scoping all records to the authenticated workspace owner.
- **Dashboard**: Real-time factory overview featuring core metrics (Total Pieces Produced, Pieces in Production, Expenses, Revenue, Profit), active styles & pending orders, and production progress breakdown.
- **Styles & Orders Management**: CRUD operations for garment styles with customer linkage, order quantities, colors, sizes, photos, and stage tracking.
- **Production Stages**: Independent stage tracking for Cutting, Stitching, Finishing, Ironing, Packing, and Dispatch with per-piece rates and cost calculations.
- **Expenses & Income**: Category-wise expense tracking, customer payments, and outstanding balances.
- **Reports**: Financial reports and aggregated metrics with date filters.

## Prerequisites & Setup

1. **Clone & Install**:
   ```bash
   git clone <repository-url>
   cd caden-crest
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase project URL and Anon Key:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. **Database Migration**:
   - Create a project on [Supabase](https://supabase.com).
   - Run the SQL script found in `supabase/migrations/001_initial_schema.sql` via the Supabase SQL Editor.

4. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Deployment (Vercel)
- Push your repository to GitHub.
- Import the project into Vercel.
- Configure Environment Variables (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- Deploy!
"# caden-crest" 
"# caden-crest" 
"# caden-crest" 
"# caden-crest" 
