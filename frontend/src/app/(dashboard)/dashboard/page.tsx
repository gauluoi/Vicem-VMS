"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Car, Users, CalendarDays, AlertTriangle, Clock, MapPin, Loader2, Wrench, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await apiFetch('/api/trips/dashboard/stats');
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    fetchStats();
  }, []);

  if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin w-10 h-10 mx-auto text-blue-500" /></div>;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const STATUS_MAP: Record<string, { label: string; color: string }> = {
    'PENDING': { label: 'Chờ duyệt', color: 'bg-yellow-100 text-yellow-700' },
    'APPROVED': { label: 'Đã duyệt', color: 'bg-blue-100 text-blue-700' },
    'ASSIGNED': { label: 'Đã gán xe', color: 'bg-green-100 text-green-700' },
    'REJECTED': { label: 'Từ chối', color: 'bg-red-100 text-red-700' },
    'IN_PROGRESS': { label: 'Đang chạy', color: 'bg-indigo-100 text-indigo-700' },
    'COMPLETED': { label: 'Hoàn thành', color: 'bg-slate-200 text-slate-700' },
    'CANCELED': { label: 'Đã hủy', color: 'bg-gray-100 text-gray-500' },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Tổng Quan Hệ Thống</h1>
        <p className="text-slate-500 mt-1">Vicem Hà Tiên Vehicle Management System — Dashboard.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-l-4 border-l-blue-500">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Tổng xe</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.totalVehicles || 0}</p>
              </div>
              <div className="bg-blue-100 p-2 rounded-lg"><Car className="w-6 h-6 text-blue-600" /></div>
            </div>
            <div className="mt-3 flex gap-3 text-xs">
              <span className="text-green-600 font-semibold">{stats?.availableVehicles} sẵn sàng</span>
              <span className="text-orange-600">{stats?.onTripVehicles} đang chạy</span>
              <span className="text-red-600">{stats?.maintenanceVehicles} bảo dưỡng</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-green-500">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Tài xế</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.totalDrivers || 0}</p>
              </div>
              <div className="bg-green-100 p-2 rounded-lg"><Users className="w-6 h-6 text-green-600" /></div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-yellow-500">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Phiếu chờ duyệt</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.pendingBookings || 0}</p>
              </div>
              <div className="bg-yellow-100 p-2 rounded-lg"><AlertTriangle className="w-6 h-6 text-yellow-600" /></div>
            </div>
            <Link href="/manager/approvals" className="mt-3 text-xs text-blue-600 hover:underline inline-block">Xem phiếu chờ →</Link>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-indigo-500">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Chuyến hôm nay</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.todayTrips || 0}</p>
              </div>
              <div className="bg-indigo-100 p-2 rounded-lg"><CalendarDays className="w-6 h-6 text-indigo-600" /></div>
            </div>
            <Link href="/dispatcher/calendar" className="mt-3 text-xs text-blue-600 hover:underline inline-block">Xem lịch điều xe →</Link>
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link href="/employee/book-vehicle">
          <Card className="hover:shadow-md transition cursor-pointer h-full">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2">
              <Car className="w-8 h-8 text-blue-500" />
              <span className="font-semibold text-sm text-slate-700">Đặt xe mới</span>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dispatcher/calendar">
          <Card className="hover:shadow-md transition cursor-pointer h-full">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2">
              <CalendarDays className="w-8 h-8 text-green-500" />
              <span className="font-semibold text-sm text-slate-700">Lịch điều xe</span>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/vehicles">
          <Card className="hover:shadow-md transition cursor-pointer h-full">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2">
              <Wrench className="w-8 h-8 text-orange-500" />
              <span className="font-semibold text-sm text-slate-700">Quản lý xe</span>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/drivers">
          <Card className="hover:shadow-md transition cursor-pointer h-full">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2">
              <Users className="w-8 h-8 text-purple-500" />
              <span className="font-semibold text-sm text-slate-700">Quản lý tài xế</span>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Bookings */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Phiếu đặt xe gần đây</h2>
          {stats?.recentBookings?.length === 0 && (
            <p className="text-slate-500 text-sm text-center py-4">Chưa có phiếu đặt xe nào.</p>
          )}
          <div className="space-y-3">
            {stats?.recentBookings?.map((b: any) => {
              const sc = STATUS_MAP[b.status] || { label: b.status, color: 'bg-gray-100 text-gray-700' };
              return (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100 transition">
                  <div className="flex items-center space-x-4 flex-1 min-w-0">
                    <div className="bg-white p-2 rounded-full border border-slate-200 shrink-0">
                      <MapPin className="w-4 h-4 text-slate-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">{b.pickupLocation} → {b.destination}</p>
                      <p className="text-xs text-slate-500 flex items-center mt-0.5">
                        <Clock className="w-3 h-3 mr-1" /> {formatDate(b.departureTime)} • {b.requester?.name}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase shrink-0 ml-3 ${sc.color}`}>
                    {sc.label}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
