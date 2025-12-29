/*
  # Create transactions table

  1. New Tables
    - `transactions`
      - `id` (uuid, primary key)
      - `row_data` (jsonb) - stores the entire row data from Excel
      - `row_hash` (text, unique) - hash of row data to prevent duplicates
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
  
  2. Security
    - Enable RLS on `transactions` table
    - Add policy for public access (since this is a file consolidation app)
  
  3. Indexes
    - Add index on row_hash for fast duplicate detection
*/

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  row_data jsonb NOT NULL,
  row_hash text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on transactions"
  ON transactions
  FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_transactions_row_hash ON transactions(row_hash);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);