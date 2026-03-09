/*
  # Create notepads table

  1. New Tables
    - `notepads`
      - `id` (uuid, primary key) - Unique identifier for each notepad
      - `slug` (text, unique) - URL-friendly identifier (e.g., "prac1")
      - `title` (text) - Optional title for the notepad
      - `content` (text) - The notepad content/code
      - `created_at` (timestamptz) - When the notepad was created
      - `updated_at` (timestamptz) - When the notepad was last updated

  2. Security
    - Enable RLS on `notepads` table
    - Add public access policies for reading and writing
      - Anyone can view any notepad
      - Anyone can create or update any notepad (no authentication required)
    
  3. Important Notes
    - This is a simple public notepad system
    - No authentication is required - anyone with the URL can access/edit
    - The slug field is unique to ensure each URL maps to one notepad
*/

CREATE TABLE IF NOT EXISTS notepads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text DEFAULT '',
  content text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE notepads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view notepads"
  ON notepads FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create notepads"
  ON notepads FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update notepads"
  ON notepads FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete notepads"
  ON notepads FOR DELETE
  USING (true);