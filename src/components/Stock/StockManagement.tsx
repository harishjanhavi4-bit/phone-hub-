import { useEffect, useState } from 'react';
import { AlertTriangle, Edit, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Stock {
  id: string;
  phone_model: string;
  quantity: number;
  reorder_level: number;
}

export default function StockManagement() {
  const { user } = useAuth();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingStock, setEditingStock] = useState<Stock | null>(null);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    reorder_level: '',
  });

  useEffect(() => {
    if (user) {
      fetchStocks();
    }
  }, [user]);

  const fetchStocks = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('stock')
        .select('*')
        .eq('user_id', user.id)
        .order('phone_model');

      if (error) throw error;
      setStocks(data || []);
    } catch (error) {
      console.error('Error fetching stocks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (stock: Stock) => {
    setEditingStock(stock);
    setFormData({
      reorder_level: stock.reorder_level.toString(),
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !editingStock) return;

    try {
      const { error } = await supabase
        .from('stock')
        .update({
          reorder_level: parseInt(formData.reorder_level),
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingStock.id);

      if (error) throw error;

      setMessage('Reorder level updated successfully!');
      resetForm();
      fetchStocks();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error updating stock:', error);
      setMessage('Error updating stock. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      reorder_level: '',
    });
    setEditingStock(null);
    setShowForm(false);
  };

  const lowStockItems = stocks.filter((s) => s.quantity <= s.reorder_level);

  if (loading) {
    return <div className="text-center py-8">Loading stock...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Stock Management</h1>
        <p className="text-gray-600">Monitor and manage your inventory</p>
      </div>

      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {message}
        </div>
      )}

      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-amber-900 mb-1">Low Stock Alert</h3>
              <p className="text-sm text-amber-700">
                {lowStockItems.length} item{lowStockItems.length > 1 ? 's' : ''} need restocking
              </p>
              <ul className="mt-2 space-y-1">
                {lowStockItems.map((item) => (
                  <li key={item.id} className="text-sm text-amber-800">
                    {item.phone_model}: {item.quantity} units (Reorder at {item.reorder_level})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {showForm && editingStock && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Update Reorder Level</h2>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Model
                </label>
                <input
                  type="text"
                  value={editingStock.phone_model}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Quantity
                </label>
                <input
                  type="text"
                  value={editingStock.quantity}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reorder Level
                </label>
                <input
                  type="number"
                  value={formData.reorder_level}
                  onChange={(e) => setFormData({ ...formData, reorder_level: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                  min="0"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Alert when quantity falls to or below this level
                </p>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Update
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Phone Model
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Reorder Level
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {stocks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No stock records found. Add purchases to build your inventory!
                  </td>
                </tr>
              ) : (
                stocks.map((stock) => {
                  const isLowStock = stock.quantity <= stock.reorder_level;
                  return (
                    <tr key={stock.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {stock.phone_model}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{stock.quantity}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{stock.reorder_level}</td>
                      <td className="px-6 py-4 text-sm">
                        {isLowStock ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <AlertTriangle className="w-3 h-3" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => handleEdit(stock)}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
