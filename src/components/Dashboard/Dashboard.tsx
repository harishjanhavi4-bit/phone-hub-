import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Package, Wrench, TrendingUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface DashboardStats {
  todaySales: number;
  todayPurchases: number;
  todayServices: number;
  stockCount: number;
  lifetimeSales: number;
  lifetimePurchases: number;
  lifetimeCompletedServices: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    todaySales: 0,
    todayPurchases: 0,
    todayServices: 0,
    stockCount: 0,
    lifetimeSales: 0,
    lifetimePurchases: 0,
    lifetimeCompletedServices: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      const today = new Date().toISOString().split('T')[0];

      const [salesData, purchasesData, servicesData, stockData] = await Promise.all([
        supabase
          .from('sales')
          .select('price, sale_date')
          .eq('user_id', user.id),
        supabase
          .from('purchases')
          .select('cost_price, quantity, purchase_date')
          .eq('user_id', user.id),
        supabase
          .from('services')
          .select('service_date, status')
          .eq('user_id', user.id),
        supabase
          .from('stock')
          .select('quantity')
          .eq('user_id', user.id),
      ]);

      const todaySales = salesData.data
        ?.filter((s) => s.sale_date === today)
        .reduce((sum, s) => sum + Number(s.price), 0) || 0;

      const lifetimeSales = salesData.data?.reduce((sum, s) => sum + Number(s.price), 0) || 0;

      const todayPurchases = purchasesData.data
        ?.filter((p) => p.purchase_date === today)
        .reduce((sum, p) => sum + Number(p.cost_price) * p.quantity, 0) || 0;

      const lifetimePurchases = purchasesData.data?.reduce(
        (sum, p) => sum + Number(p.cost_price) * p.quantity,
        0
      ) || 0;

      const todayServices = servicesData.data?.filter(
        (s) => s.service_date === today
      ).length || 0;

      const lifetimeCompletedServices = servicesData.data?.filter(
        (s) => s.status === 'Completed'
      ).length || 0;

      const stockCount = stockData.data?.reduce((sum, s) => sum + s.quantity, 0) || 0;

      setStats({
        todaySales,
        todayPurchases,
        todayServices,
        stockCount,
        lifetimeSales,
        lifetimePurchases,
        lifetimeCompletedServices,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const todayCards = [
    {
      title: "Today's Sales",
      value: `₹${stats.todaySales.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      title: "Today's Purchases",
      value: `₹${stats.todayPurchases.toLocaleString()}`,
      icon: ShoppingBag,
      color: 'bg-blue-500',
    },
    {
      title: "Today's Services",
      value: stats.todayServices,
      icon: Wrench,
      color: 'bg-orange-500',
    },
    {
      title: 'Total Stock',
      value: stats.stockCount,
      icon: Package,
      color: 'bg-purple-500',
    },
  ];

  const lifetimeCards = [
    {
      title: 'Lifetime Sales',
      value: `₹${stats.lifetimeSales.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-emerald-500',
    },
    {
      title: 'Lifetime Purchases',
      value: `₹${stats.lifetimePurchases.toLocaleString()}`,
      icon: Package,
      color: 'bg-cyan-500',
    },
    {
      title: 'Completed Services',
      value: stats.lifetimeCompletedServices,
      icon: Wrench,
      color: 'bg-amber-500',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Dashboard</h1>
        <p className="text-gray-600">Today's overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {todayCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-800">{card.value}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-gray-200 pt-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Lifetime Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {lifetimeCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-sm border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{card.title}</p>
                    <p className="text-2xl font-bold text-gray-800">{card.value}</p>
                  </div>
                  <div className={`${card.color} p-3 rounded-lg`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
