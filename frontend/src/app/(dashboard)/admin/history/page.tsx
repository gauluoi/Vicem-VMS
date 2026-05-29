"use client";
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, CalendarDays, Users, Loader2, Info, XCircle, Edit3, Repeat } from 'lucide-react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function BookingHistoryPage() {
  const { user } = useAuth();
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [month, setMonth] = useState<string>("");
  const [year, setYear] = useState<string>(new Date().getFullYear().toString());
  const [department, setDepartment] = useState<string>("");
  const [departments, setDepartments] = useState<any[]>([]);

  const fetchDepartments = async () => {
    try {
      const res = await apiFetch('/api/departments');
      if (res.ok) setDepartments(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMyBookings = async () => {
    if (!user) return;
    try {
      let url = `/api/bookings/history?userId=${user.id}&role=${user.role}&department=${encodeURIComponent(user.department || '')}`;
      if (month) url += `&month=${month}`;
      if (year) url += `&year=${year}`;
      if (department) url += `&department=${department}`;
      
      const res = await apiFetch(url);
      if (res.ok) {
        const data = await res.json();
        setMyBookings(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchMyBookings();
  }, [month, year, department]);

  const handleCancel = async (id: number) => {
    try {
      const res = await apiFetch(`/api/bookings/${id}/cancel`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id, cancelReason })
      });
      if (res.ok) {
        setCancelingId(null);
        setCancelReason("");
        fetchMyBookings();
      } else {
        alert("Không thể hủy phiếu lúc này.");
      }
    } catch (e) {
      alert("Lỗi kết nối.");
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const STATUS_MAP: Record<string, { label: string, color: string, border: string }> = {
    'PENDING': { label: 'Chờ duyệt', color: 'bg-yellow-100 text-yellow-700', border: 'border-l-yellow-400' },
    'APPROVED': { label: 'Đã duyệt', color: 'bg-blue-100 text-blue-700', border: 'border-l-blue-400' },
    'ASSIGNED': { label: 'Đã gán xe', color: 'bg-green-100 text-green-700', border: 'border-l-green-400' },
    'REJECTED': { label: 'Từ chối', color: 'bg-red-100 text-red-700', border: 'border-l-red-400' },
    'IN_PROGRESS': { label: 'Đang di chuyển', color: 'bg-indigo-100 text-indigo-700', border: 'border-l-indigo-400' },
    'COMPLETED': { label: 'Đã hoàn thành', color: 'bg-slate-200 text-slate-700', border: 'border-l-slate-400' },
    'CANCELED': { label: 'Đã hủy', color: 'bg-gray-100 text-gray-500', border: 'border-l-gray-300' },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Lịch sử Tất cả Đặt Xe (Admin)</h1>
        <p className="text-slate-500 mt-1">Theo dõi trạng thái các chuyến đi của tất cả phòng ban.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-4 items-end bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        <div className="space-y-1 w-full md:w-48">
          <label className="text-sm font-medium text-slate-700">Phòng ban</label>
          <select className="w-full border p-2 rounded focus:ring-blue-500 focus:border-blue-500" value={department} onChange={e => setDepartment(e.target.value)}>
            <option value="">-- Tất cả Phòng ban --</option>
            {departments.map(d => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1 w-full md:w-48">
          <label className="text-sm font-medium text-slate-700">Tháng</label>
          <select className="w-full border p-2 rounded focus:ring-blue-500 focus:border-blue-500" value={month} onChange={e => setMonth(e.target.value)}>
            <option value="">-- Tất cả --</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
              <option key={m} value={m}>Tháng {m}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1 w-full md:w-48">
          <label className="text-sm font-medium text-slate-700">Năm</label>
          <select className="w-full border p-2 rounded focus:ring-blue-500 focus:border-blue-500" value={year} onChange={e => setYear(e.target.value)}>
            <option value="">-- Tất cả --</option>
            <option value="2023">2023</option>
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {loading && <div className="text-center py-8"><Loader2 className="animate-spin w-8 h-8 mx-auto text-blue-500" /></div>}
        
        {!loading && myBookings.length === 0 && (
          <div className="text-center py-10 bg-slate-50 rounded-lg text-slate-500 border border-slate-200">
            Không tìm thấy phiếu đặt xe nào phù hợp.
          </div>
        )}

        {!loading && myBookings.map(req => {
          const statusConfig = STATUS_MAP[req.status] || { label: req.status, color: 'bg-gray-100 text-gray-700', border: 'border-l-gray-400' };
          
          return (
            <Card key={req.id} className={`border-l-4 ${statusConfig.border} shadow-sm hover:shadow-md transition`}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between md:justify-start md:space-x-4">
                      <span className="font-bold text-lg text-slate-900">Mã phiếu: #{req.id}</span>
                      <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase ${statusConfig.color}`}>
                        {statusConfig.label}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-slate-600 mt-3">
                      <div className="flex flex-col space-y-1">
                        <span className="font-semibold text-slate-700">Người đặt:</span>
                        <span>{req.requester?.name} ({req.requester?.department})</span>
                      </div>
                      {req.approval && (
                        <div className="flex flex-col space-y-1">
                          <span className="font-semibold text-slate-700">Người phê duyệt:</span>
                          <span>{req.approval?.approver?.name}</span>
                        </div>
                      )}
                      <div className="flex flex-col space-y-1 lg:col-span-2">
                        <span className="font-semibold text-slate-700">Lộ trình & Thời gian:</span>
                        <div className="flex items-center"><MapPin className="w-4 h-4 mr-2 text-slate-400 shrink-0" /> {req.pickupLocation} &rarr; {req.destination}</div>
                        <div className="flex items-center"><CalendarDays className="w-4 h-4 mr-2 text-slate-400 shrink-0" /> {formatDate(req.departureTime)} {req.returnTime && `- ${formatDate(req.returnTime)}`}</div>
                      </div>
                      <div className="flex items-center"><Users className="w-4 h-4 mr-2 text-slate-400 shrink-0" /> {req.passengers} người</div>
                      <div className="flex items-center lg:col-span-3"><span className="font-semibold mr-1">Mục đích:</span> {req.purpose}</div>
                    </div>

                    {req.assignments && req.assignments.length > 0 && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100 text-sm">
                        <span className="font-semibold text-blue-800 block mb-2">Chi tiết điều xe ({req.assignments.length} xe):</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {req.assignments.map((a: any, i: number) => (
                            <div key={i} className="flex flex-col space-y-1 bg-white p-2 rounded shadow-sm">
                              <div className="font-semibold">{a.vehicle?.plateNumber} ({a.vehicle?.capacity} chỗ)</div>
                              <div className="text-slate-600">TX: {a.driver?.user?.name} {a.driver?.user?.phone && `- ${a.driver.user.phone}`}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {req.approval?.note && req.status === 'REJECTED' && (
                      <div className="text-sm text-red-700 bg-red-50 p-2 rounded flex items-center mt-2 border border-red-200">
                        <Info className="w-4 h-4 mr-2" />
                        <strong>Lý do từ chối:</strong> {req.approval.note}
                      </div>
                    )}
                    {req.status === 'CANCELED' && req.cancelReason && (
                      <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded flex items-center mt-2 border border-gray-200">
                        <Info className="w-4 h-4 mr-2" />
                        <strong>Lý do hủy:</strong> {req.cancelReason}
                      </div>
                    )}
                  </div>
                  
                  {(req.status === 'PENDING' || req.status === 'APPROVED') && (
                    <>
                      {cancelingId === req.id ? (
                        <div className="mt-4 md:mt-0 flex-shrink-0 self-end md:self-center w-full md:w-72 space-y-2 bg-red-50 p-3 rounded-lg border border-red-100">
                          <p className="text-sm font-semibold text-red-700">Lý do hủy phiếu:</p>
                          <textarea 
                            className="w-full text-sm p-2 border border-red-200 rounded focus:outline-none focus:ring-2 focus:ring-red-400"
                            rows={2}
                            placeholder="Nhập lý do..."
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            autoFocus
                          />
                          <div className="flex space-x-2 justify-end">
                            <Button variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-700" onClick={() => setCancelingId(null)}>Đóng</Button>
                            <Button 
                              size="sm" 
                              className="h-8 bg-red-600 hover:bg-red-700 text-white" 
                              disabled={!cancelReason.trim()}
                              onClick={() => handleCancel(req.id)}
                            >
                              Xác nhận hủy
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 md:mt-0 flex-shrink-0 self-end md:self-center flex flex-col gap-2">
                          {req.status === 'PENDING' && (
                            <Link href={`/employee/book-vehicle?editId=${req.id}`}>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                              >
                                <Edit3 className="w-4 h-4 mr-1" /> Sửa phiếu
                              </Button>
                            </Link>
                          )}
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full text-red-500 hover:text-red-700 hover:bg-red-50 border-red-200"
                            onClick={() => { setCancelingId(req.id); setCancelReason(""); }}
                          >
                            <XCircle className="w-4 h-4 mr-1" /> Hủy chuyến
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                  {req.status === 'CANCELED' && (
                    <div className="mt-4 md:mt-0 flex-shrink-0 self-end md:self-center">
                      <Link href={`/employee/book-vehicle?cloneId=${req.id}`}>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-slate-600 hover:text-slate-800 hover:bg-slate-100"
                        >
                          <Repeat className="w-4 h-4 mr-1" /> Đặt lại chuyến này
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
