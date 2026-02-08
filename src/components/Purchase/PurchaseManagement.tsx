import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Purchase {
  id: string;
  supplier_name: string;
  phone_model: string;
  quantity: number;
  cost_price: number;
  purchase_date: string;
}

export default function PurchaseManagement() {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    supplier_name: '',
    phone_model: '',
    quantity: '',
    cost_price: '',
    purchase_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (user) {
      fetchPurchases();
    }
  }, [user]);

  const fetchPurchases = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('purchases')
        .select('*')
        .eq('user_id', user.id)
        .order('purchase_date', { ascending: false });

      if (error) throw error;
      setPurchases(data || []);
    } catch (error) {
      console.error('Error fetching purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (phoneModel: string, quantityChange: number) => {
    if (!user) return;

    const { data: existingStock } = await supabase
      .from('stock')
      .select('*')
      .eq('user_id', user.id)
      .eq('phone_model', phoneModel)
      .maybeSingle();

    if (existingStock) {
      await supabase
        .from('stock')
        .update({
          quantity: existingStock.quantity + quantityChange,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingStock.id);
    } else {
      await supabase.from('stock').insert({
        user_id: user.id,
        phone_model: phoneModel,
        quantity: quantityChange,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const quantity = parseInt(formData.quantity);

      if (editingId) {
        const oldPurchase = purchases.find((p) => p.id === editingId);
        if (oldPurchase) {
          await updateStock(oldPurchase.phone_model, -oldPurchase.quantity);
        }

        const { error } = await supabase
          .from('purchases')
          .update({
            supplier_name: formData.supplier_name,
            phone_model: formData.phone_model,
            quantity: quantity,
            cost_price: parseFloat(formData.cost_price),
            purchase_date: formData.purchase_date,
          })
          .eq('id', editingId);

        if (error) throw error;

        await updateStock(formData.phone_model, quantity);

        setMessage('Purchase updated successfully!');
      } else {
        const { error } = await supabase.from('purchases').insert({
          user_id: user.id,
          supplier_name: formData.supplier_name,
          phone_model: formData.phone_model,
          quantity: quantity,
          cost_price: parseFloat(formData.cost_price),
          purchase_date: formData.purchase_date,
        });

        if (error) throw error;

        await updateStock(formData.phone_model, quantity);

        setMessage('Purchase added successfully!');
      }

      resetForm();
      fetchPurchases();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving purchase:', error);
      setMessage('Error saving purchase. Please try again.');
    }
  };

  const handleEdit = (purchase: Purchase) => {
    setFormData({
      supplier_name: purchase.supplier_name,
      phone_model: purchase.phone_model,
      quantity: purchase.quantity.toString(),
      cost_price: purchase.cost_price.toString(),
      purchase_date: purchase.purchase_date,
    });
    setEditingId(purchase.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string, phoneModel: string, quantity: number) => {
    if (!confirm('Are you sure you want to delete this purchase?')) return;

    try {
      const { error } = await supabase.from('purchases').delete().eq('id', id);
      if (error) throw error;

      await updateStock(phoneModel, -quantity);

      setMessage('Purchase deleted successfully!');
      fetchPurchases();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error deleting purchase:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      supplier_name: '',
      phone_model: '',
      quantity: '',
      cost_price: '',
      purchase_date: new Date().toISOString().split('T')[0],
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading purchases...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Purchase Management</h1>
          <p className="text-gray-600">Manage all your purchase records</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Purchase
        </button>
      </div>

      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {message}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                {editingId ? 'Edit Purchase' : 'Add New Purchase'}
              </h2>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supplier Name
                </label>
                <input
                  type="text"
                  value={formData.supplier_name}
                  onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Model
                </label>
                <input
                  type="text"
                  value={formData.phone_model}
                  onChange={(e) => setFormData({ ...formData, phone_model: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cost Price (per unit)
                </label>
                <input
                  type="number"
                  value={formData.cost_price}
                  onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Purchase Date
                </label>
                <input
                  type="date"
                  value={formData.purchase_date}
                  onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingId ? 'Update' : 'Add'} Purchase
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
                  Supplier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Phone Model
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Cost Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Total Cost
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {purchases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No purchase records found. Add your first purchase!
                  </td>
                </tr>
              ) : (
                purchases.map((purchase) => (
                  <tr key={purchase.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{purchase.supplier_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{purchase.phone_model}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{purchase.quantity}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      ₹{purchase.cost_price.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      ₹{(purchase.cost_price * purchase.quantity).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{purchase.purchase_date}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(purchase)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            handleDelete(purchase.id, purchase.phone_model, purchase.quantity)
                          }
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
