export interface Transaction {
  id: string;
  row_data: Record<string, unknown>;
  row_hash: string;
  created_at: string;
  updated_at: string;
}

export interface TransactionStats {
  total: number;
  added: number;
  duplicates: number;
}
