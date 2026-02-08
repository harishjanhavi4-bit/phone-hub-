import { useEffect, useState } from 'react';
import { FileText, Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface ReportData {
  totalSales: number;
  totalPurchases: number;
  totalServices: number;
  profit: number;
}

export default function Reports() {
  const { user } = useAuth();
  const [reportType, setReportType] = useState<'daily' | 'monthly' | 'yearly'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [reportData, setReportData] = useState<ReportData>({
    totalSales: 0,
    totalPurchases: 0,
    totalServices: 0,
    profit: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      generateReport();
    }
  }, [user, reportType, selectedDate, selectedMonth, selectedYear]);

  const generateReport = async () => {
    if (!user) return;
    setLoading(true);

    try {
      let dateFilter = '';

      if (reportType === 'daily') {
        dateFilter = selectedDate;
      } else if (reportType === 'monthly') {
        dateFilter = selectedMonth;
      } else {
        dateFilter = selectedYear;
      }

      const [salesData, purchasesData, servicesData] = await Promise.all([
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
          .select('charge, service_date, status')
          .eq('user_id', user.id),
      ]);

      const filterByDate = (date: string) => {
        if (reportType === 'daily') {
          return date === dateFilter;
        } else if (reportType === 'monthly') {
          return date.startsWith(dateFilter);
        } else {
          return date.startsWith(dateFilter);
        }
      };

      const totalSales = salesData.data
        ?.filter((s) => filterByDate(s.sale_date))
        .reduce((sum, s) => sum + Number(s.price), 0) || 0;

      const totalPurchases = purchasesData.data
        ?.filter((p) => filterByDate(p.purchase_date))
        .reduce((sum, p) => sum + Number(p.cost_price) * p.quantity, 0) || 0;

      const totalServices = servicesData.data
        ?.filter((s) => filterByDate(s.service_date) && s.status === 'Completed')
        .reduce((sum, s) => sum + Number(s.charge), 0) || 0;

      const profit = totalSales + totalServices - totalPurchases;

      setReportData({
        totalSales,
        totalPurchases,
        totalServices,
        profit,
      });
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getReportPeriod = () => {
    if (reportType === 'daily') {
      return new Date(selectedDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } else if (reportType === 'monthly') {
      return new Date(selectedMonth + '-01').toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
      });
    } else {
      return selectedYear;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
        <p className="text-gray-600">Generate and view financial reports</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="daily">Daily Report</option>
              <option value="monthly">Monthly Report</option>
              <option value="yearly">Yearly Report</option>
            </select>
          </div>

          {reportType === 'daily' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {reportType === 'monthly' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Month
              </label>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {reportType === 'yearly' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Year
              </label>
              <input
                type="number"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min="2000"
                max="2100"
              />
            </div>
          )}

          <div className="flex items-end">
            <button
              onClick={handlePrint}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-5 h-5" />
              Print Report
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">Generating report...</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 print:shadow-none">
          <div className="flex items-center justify-between mb-6 print:mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report
                </h2>
                <p className="text-sm text-gray-600">{getReportPeriod()}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-700 mb-1">Total Sales</p>
              <p className="text-2xl font-bold text-green-900">
                ₹{reportData.totalSales.toLocaleString()}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-700 mb-1">Total Purchases</p>
              <p className="text-2xl font-bold text-blue-900">
                ₹{reportData.totalPurchases.toLocaleString()}
              </p>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="text-sm text-orange-700 mb-1">Service Revenue</p>
              <p className="text-2xl font-bold text-orange-900">
                ₹{reportData.totalServices.toLocaleString()}
              </p>
            </div>

            <div
              className={`${
                reportData.profit >= 0
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-red-50 border-red-200'
              } border rounded-lg p-4`}
            >
              <p
                className={`text-sm mb-1 ${
                  reportData.profit >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                Net Profit
              </p>
              <p
                className={`text-2xl font-bold ${
                  reportData.profit >= 0 ? 'text-emerald-900' : 'text-red-900'
                }`}
              >
                ₹{reportData.profit.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Total Revenue (Sales + Services)</span>
                <span className="font-medium text-gray-900">
                  ₹{(reportData.totalSales + reportData.totalServices).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Total Expenses (Purchases)</span>
                <span className="font-medium text-gray-900">
                  ₹{reportData.totalPurchases.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-800 font-semibold">Net Profit/Loss</span>
                <span
                  className={`font-bold ${
                    reportData.profit >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  ₹{reportData.profit.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
