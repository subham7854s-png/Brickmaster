-- Run this in your Supabase SQL Editor to add the missing columns

-- Update Inventory
ALTER TABLE inventory 
ADD COLUMN IF NOT EXISTS cost_per_unit numeric DEFAULT 0;

-- Update Purchases
ALTER TABLE purchases
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS cost_per_unit numeric DEFAULT 0;

-- Enable RLS for Purchases
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only see their own purchases" 
ON purchases FOR ALL 
USING (auth.uid() = user_id);
