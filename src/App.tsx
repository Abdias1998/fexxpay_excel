import { useState, useEffect } from 'react';
import { Download, Trash2, Database } from 'lucide-react';
import { FileUploader } from './components/FileUploader';
import { TransactionTable } from './components/TransactionTable';
import { StatsCard } from './components/StatsCard';
import { supabase } from './lib/supabase';
import { Transaction, TransactionStats } from './types/transaction';
import { parseExcelFile, createRowHash, exportToExcel } from './utils/excelParser';

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<TransactionStats>({ total: 0, added: 0, duplicates: 0 });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setTransactions(data || []);
      setStats(prev => ({ ...prev, total: data?.length || 0 }));
    } catch (error) {
        console.error('Erreur lors du chargement des transactions:', error);
      showMessage('error', 'Erreur lors du chargement des transactions');
    }
  };

  const handleFileUpload = async (file: File) => {
    setLoading(true);
    setMessage(null);

    try {
      const { rows } = await parseExcelFile(file);

      if (rows.length === 0) {
        showMessage('error', 'Le fichier ne contient aucune donnée');
        return;
      }

      let addedCount = 0;
      let duplicateCount = 0;

      for (const row of rows) {
        const rowHash = createRowHash(row);

        const { data: existing } = await supabase
          .from('transactions')
          .select('id')
          .eq('row_hash', rowHash)
          .maybeSingle();

        if (!existing) {
          const { error } = await supabase
            .from('transactions')
            .insert({
              row_data: row,
              row_hash: rowHash,
            });

          if (error) {
            if (error.code === '23505') {
              duplicateCount++;
            } else {
              throw error;
            }
          } else {
            addedCount++;
          }
        } else {
          duplicateCount++;
        }
      }

      await loadTransactions();
      setStats(prev => ({
        ...prev,
        added: prev.added + addedCount,
        duplicates: prev.duplicates + duplicateCount,
      }));

      showMessage(
        'success',
        `${addedCount} transaction(s) ajoutée(s), ${duplicateCount} doublon(s) ignoré(s)`
      );
    } catch (error) {
      showMessage('error', `Erreur: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (transactions.length === 0) {
      showMessage('error', 'Aucune transaction à exporter');
      return;
    }

    const dataToExport = transactions.map(t => t.row_data);
    const filename = `transactions_${new Date().toISOString().split('T')[0]}.xlsx`;
    exportToExcel(dataToExport, filename);
    showMessage('success', 'Fichier exporté avec succès');
  };

  const handleClearAll = async () => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer toutes les transactions ?')) {
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('transactions').delete().neq('id', '00000000-0000-0000-0000-000000000000');

      if (error) throw error;

      setTransactions([]);
      setStats({ total: 0, added: 0, duplicates: 0 });
      showMessage('success', 'Toutes les transactions ont été supprimées');
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      showMessage('error', 'Erreur lors de la suppression');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Database className="h-10 w-10 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">FeexPay Consolidation Excel</h1>
                <p className="text-gray-600">Fusionnez vos fichiers Excel sans doublons</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleExport}
                disabled={loading || transactions.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Download className="h-5 w-5" />
                Exporter
              </button>
              <button
                onClick={handleClearAll}
                disabled={loading || transactions.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Trash2 className="h-5 w-5" />
                Effacer tout
              </button>
            </div>
          </div>
        </div>

        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="mb-8">
          <StatsCard total={stats.total} added={stats.added} duplicates={stats.duplicates} />
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <FileUploader
            onFileSelect={handleFileUpload}
            label="Ajouter un fichier Excel"
            loading={loading}
          />
          <div className="mt-4 text-sm text-gray-600">
            <p className="font-medium mb-2">Instructions:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Chargez d'abord votre fichier Excel principal (toutes les transactions du mois)</li>
              <li>Ajoutez ensuite vos fichiers incrémentaux (jour ou semaine)</li>
              <li>Les doublons sont automatiquement détectés et ignorés</li>
              <li>Exportez le fichier consolidé quand vous le souhaitez</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Transactions ({transactions.length})
          </h2>
          <TransactionTable transactions={transactions} />
        </div>
      </div>
    </div>
  );
}

export default App;
