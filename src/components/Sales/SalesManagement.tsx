import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Sale {
  id: string;
  customer_name: string;
  phone_model: string;
  imei: string;
  price: number;
  payment_mode: string;
  sale_date: string;
}

export default function SalesManagement() {
  const { user } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    customer_name: '',
    phone_model: '',
    imei: '',
    price: '',
    payment_mode: 'Cash',
    sale_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (user) {
      fetchSales();
    }
  }, [user]);

  const fetchSales = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('sales')
        .select('*')
        .eq('user_id', user.id)
        .order('sale_date', { ascending: false });

      if (error) throw error;
      setSales(data || []);
    } catch (error) {
      console.error('Error fetching sales:', error);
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
          quantity: Math.max(0, existingStock.quantity + quantityChange),
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingStock.id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      if (editingId) {
        const { error } = await supabase
          .from('sales')
          .update({
            customer_name: formData.customer_name,
            phone_model: formData.phone_model,
            imei: formData.imei,
            price: parseFloat(formData.price),
            payment_mode: formData.payment_mode,
            sale_date: formData.sale_date,
          })
          .eq('id', editingId);

        if (error) throw error;
        setMessage('Sale updated successfully!');
      } else {
        const { error } = await supabase.from('sales').insert({
          user_id: user.id,
          customer_name: formData.customer_name,
          phone_model: formData.phone_model,
          imei: formData.imei,
          price: parseFloat(formData.price),
          payment_mode: formData.payment_mode,
          sale_date: formData.sale_date,
        });

        if (error) throw error;

        await updateStock(formData.phone_model, -1);

        setMessage('Sale added successfully!');
      }

      resetForm();
      fetchSales();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving sale:', error);
      setMessage('Error saving sale. Please try again.');
    }
  };

  const handleEdit = (sale: Sale) => {
    setFormData({
      customer_name: sale.customer_name,
      phone_model: sale.phone_model,
      imei: sale.imei,
      price: sale.price.toString(),
      payment_mode: sale.payment_mode,
      sale_date: sale.sale_date,
    });
    setEditingId(sale.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string, phoneModel: string) => {
    if (!confirm('Are you sure you want to delete this sale?')) return;

    try {
      const { error } = await supabase.from('sales').delete().eq('id', id);
      if (error) throw error;

      await updateStock(phoneModel, 1);

      setMessage('Sale deleted successfully!');
      fetchSales();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error deleting sale:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      customer_name: '',
      phone_model: '',
      imei: '',
      price: '',
      payment_mode: 'Cash',
      sale_date: new Date().toISOString().split('T')[0],
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading sales...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Sales Management</h1>
          <p className="text-gray-600">Manage all your sales records</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Sale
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
                {editingId ? 'Edit Sale' : 'Add New Sale'}
              </h2>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={formData.customer_name}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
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
                <label className="block text-sm font-medium text-gray-700 mb-1">IMEI</label>
                <input
                  type="text"
                  value={formData.imei}
                  onChange={(e) => setFormData({ ...formData, imei: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Mode
                </label>
                <select
                  value={formData.payment_mode}
                  onChange={(e) => setFormData({ ...formData, payment_mode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option>Cash</option>
                  <option>Card</option>
                  <option>UPI</option>
                  <option>Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sale Date
                </label>
                <input
                  type="date"
                  value={formData.sale_date}
                  onChange={(e) => setFormData({ ...formData, sale_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingId ? 'Update' : 'Add'} Sale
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
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Phone Model
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  IMEI
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Payment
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
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No sales records found. Add your first sale!
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{sale.customer_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{sale.phone_model}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{sale.imei}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      ₹{sale.price.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{sale.payment_mode}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{sale.sale_date}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(sale)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(sale.id, sale.phone_model)}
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
