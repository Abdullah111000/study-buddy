# Supabase Setup Guide for Study Buddy

Follow these simple steps in your Supabase dashboard:

### Step 1: Open SQL Editor
1. Go to your Supabase project: [https://supabase.com/dashboard/project/eyzhydkphlhehzmrzphr](https://supabase.com/dashboard/project/eyzhydkphlhehzmrzphr)
2. On the left sidebar, click on **SQL Editor** (icon: `>_`).
3. Click **"New query"**.

### Step 2: Run the Migration Script
1. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`.
2. Paste it into the SQL Editor.
3. Click the green **Run** button (or press `Ctrl+Enter`).
4. You will see `Success. No rows returned`.

### Step 3: Get your API Key
1. In the Supabase sidebar, click on **Project Settings** (gear icon) -> **API** (or click **Connect** at top).
2. Under **Project API keys**, copy the `anon` / `publishable` key (starts with `eyJ...` or `sb_publishable_...`).
3. Open `.env.local` in this project and paste it:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://eyzhydkphlhehzmrzphr.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_copied_key_here
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_copied_key_here
   ```
4. Save the file.
