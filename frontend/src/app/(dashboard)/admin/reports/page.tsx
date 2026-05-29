"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, PieChart as PieChartIcon, BarChart3, TrendingUp, Car, Users, CalendarDays, DollarSign } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState<string>('');
  const [year, setYear] = useState<string>(new Date().getFullYear().toString());

  useEffect(() => {
    let url = '/api/reports/dashboard';
    const params = new URLSearchParams();
    if (month) params.append('month', month);
    if (year) params.append('year', year);
    if (params.toString()) url += `?${params.toString()}`;

    setLoading(true);
    apiFetch(url)
      .then(r => r.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(e => {
        console.error(e);
        setLoading(false);
      });
  }, [month, year]);

  if (loading) return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-blue-500" /></div>;
  if (!data) return <div className="text-center py-20 text-slate-500">Không có dữ liệu báo cáo.</div>;

  const { overview, bookingsByDept, bookingsByStatus, costsByType, topDrivers } = data;

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
  const STATUS_COLORS: Record<string, string> = {
    'PENDING': '#f59e0b',
    'APPROVED': '#3b82f6',
    'ASSIGNED': '#8b5cf6',
    'IN_PROGRESS': '#06b6d4',
    'COMPLETED': '#10b981',
    'CANCELED': '#94a3b8',
    'REJECTED': '#ef4444',
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Báo cáo & Phân tích</h1>
          <p className="text-slate-500 mt-1">Tổng hợp dữ liệu vận hành đội xe Vicem Hà Tiên.</p>
        </div>
        
        <div className="flex items-center space-x-3 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
          <select 
            value={month} 
            onChange={e => setMonth(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-500"
          >
            <option value="">Cả năm</option>
            {Array.from({length: 12}, (_, i) => i + 1).map(m => (
              <option key={m} value={m}>Tháng {m}</option>
            ))}
          </select>
          <select 
            value={year} 
            onChange={e => setYear(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-500"
          >
            <option value="">Tất cả các năm</option>
            {[2024, 2025, 2026, 2027].map(y => (
              <option key={y} value={y}>Năm {y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><Car className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Tổng Phương Tiện</p>
              <h3 className="text-2xl font-bold text-slate-900">{overview?.totalVehicles || 0}</h3>
              <p className="text-xs text-green-600 mt-1">{overview?.availableVehicles || 0} xe đang sẵn sàng</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl"><CalendarDays className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Tổng Phiếu Đặt</p>
              <h3 className="text-2xl font-bold text-slate-900">{overview?.totalBookings || 0}</h3>
              <p className="text-xs text-slate-500 mt-1">Trong toàn hệ thống</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-xl"><TrendingUp className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Chuyến Hoàn Thành</p>
              <h3 className="text-2xl font-bold text-slate-900">{overview?.completedTrips || 0}</h3>
              <p className="text-xs text-slate-500 mt-1">Tỷ lệ: {overview?.totalBookings ? Math.round((overview.completedTrips / overview.totalBookings) * 100) : 0}%</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-xl"><DollarSign className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Tổng Chi Phí</p>
              <h3 className="text-2xl font-bold text-slate-900">{overview?.totalCost ? (overview.totalCost / 1000000).toFixed(1) + 'M' : '0'}</h3>
              <p className="text-xs text-slate-500 mt-1">{formatCurrency(overview?.totalCost || 0)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Biểu đồ Tròn: Đặt xe theo phòng ban */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center"><PieChartIcon className="w-5 h-5 mr-2 text-blue-500" /> Đặt xe theo phòng ban</CardTitle>
            <CardDescription>Tỷ lệ sử dụng xe giữa các đơn vị</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {bookingsByDept && bookingsByDept.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={bookingsByDept} cx="50%" cy="50%" labelLine={true} label={({ name, percent }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`} outerRadius={100} fill="#8884d8" dataKey="value">
                      {bookingsByDept.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-center text-slate-500 mt-20">Chưa có dữ liệu</p>}
            </div>
          </CardContent>
        </Card>

        {/* Biểu đồ Cột: Trạng thái phiếu */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center"><BarChart3 className="w-5 h-5 mr-2 text-indigo-500" /> Trạng thái Phiếu yêu cầu</CardTitle>
            <CardDescription>Số lượng phiếu phân theo tiến độ xử lý</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {bookingsByStatus && bookingsByStatus.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingsByStatus} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" fontSize={12} tickFormatter={(val) => val.substring(0, 8)} />
                    <YAxis allowDecimals={false} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {bookingsByStatus.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || COLORS[0]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-center text-slate-500 mt-20">Chưa có dữ liệu</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Tài xế */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center"><Users className="w-5 h-5 mr-2 text-green-500" /> Hiệu suất Tài xế</CardTitle>
            <CardDescription>Top 5 tài xế hoạt động tích cực nhất</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topDrivers && topDrivers.length > 0 ? topDrivers.map((driver: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 mr-3">
                      {i + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{driver.name}</p>
                      <p className="text-xs text-slate-500">{driver.km} km đã chạy</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-600">{driver.trips}</p>
                    <p className="text-xs text-slate-500">chuyến</p>
                  </div>
                </div>
              )) : <p className="text-center text-slate-500 py-6">Chưa có dữ liệu chuyến hoàn thành</p>}
            </div>
          </CardContent>
        </Card>

        {/* Biểu đồ Chi phí */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center"><DollarSign className="w-5 h-5 mr-2 text-orange-500" /> Phân bổ Chi phí</CardTitle>
            <CardDescription>Chi phí vận hành theo hạng mục</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {costsByType && costsByType.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={costsByType} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tickFormatter={(val) => `${val / 1000000}M`} />
                    <YAxis dataKey="type" type="category" fontSize={12} width={60} />
                    <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                    <Bar dataKey="amount" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-center text-slate-500 mt-20">Chưa có dữ liệu chi phí</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
