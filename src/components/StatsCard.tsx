import { FileText, Plus, Copy } from 'lucide-react';

interface StatsCardProps {
  total: number;
  added: number;
  duplicates: number;
}

export function StatsCard({ total, added, duplicates }: StatsCardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <FileText className="h-8 w-8 text-blue-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Total Transactions</p>
            <p className="text-2xl font-semibold text-gray-900">{total}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Plus className="h-8 w-8 text-green-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Ajoutées</p>
            <p className="text-2xl font-semibold text-gray-900">{added}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Copy className="h-8 w-8 text-orange-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Doublons Ignorés</p>
            <p className="text-2xl font-semibold text-gray-900">{duplicates}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
