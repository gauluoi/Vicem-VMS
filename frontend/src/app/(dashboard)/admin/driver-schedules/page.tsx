"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, CalendarOff, Wrench, CheckCircle2, XCircle, Clock, Car, User, AlertTriangle } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: 'Chờ duyệt', color: 'text-yellow-700', bg: 'bg-yellow-100 border-yellow-200' },
  APPROVED: { label: 'Đã duyệt', color: 'text-green-700', bg: 'bg-green-100 border-green-200' },
  REJECTED: { label: 'Từ chối', color: 'text-red-700', bg: 'bg-red-100 border-red-200' },
};

export default function AdminDriverSchedulesPage() {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Reject modal
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Bộ lọc
  const now = new Date();
  const [filterMonth, setFilterMonth] = useState(now.getMonth() + 1);
  const [filterYear, setFilterYear] = useState(now.getFullYear());
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/driver-schedule/all?month=${filterMonth}&year=${filterYear}`);
      if (res.ok) {
        const data = await res.json();
        setSchedules(data);
        if (data.length === 0) {
          console.warn("API returned empty array for month", filterMonth, "year", filterYear);
        }
      } else {
        alert("API Error: " + res.status + " " + await res.text());
      }
    } catch (e: any) { 
      alert("Fetch Exception: " + e.message); 
    }
    setLoading(false);
  };

  useEffect(() => { fetchSchedules(); }, [filterMonth, filterYear]);

  const handleApprove = async (id: number) => {
    try {
      const res = await apiFetch(`/api/driver-schedule/${id}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvedById: user?.id })
      });
      if (res.ok) fetchSchedules();
    } catch (e) { alert("Lỗi kết nối"); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { alert("Vui lòng nhập lý do từ chối!"); return; }
    try {
      const res = await apiFetch(`/api/driver-schedule/${rejectingId}/reject`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvedById: user?.id, rejectReason })
      });
      if (res.ok) { setRejectingId(null); setRejectReason(''); fetchSchedules(); }
    } catch (e) { alert("Lỗi kết nối"); }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()} ${hours}:${minutes}`;
  };

  const filtered = filterStatus === 'ALL' ? schedules : schedules.filter(s => s.status === filterStatus);
  const pendingCount = schedules.filter(s => s.status === 'PENDING').length;

  if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin w-10 h-10 mx-auto text-blue-500" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Quản lý Lịch nghỉ & Bảo dưỡng</h1>
        <p className="text-slate-500 mt-1">Phê duyệt hoặc từ chối yêu cầu nghỉ phép và bảo dưỡng xe của tài xế.</p>
        {pendingCount > 0 && (
          <div className="mt-2 inline-flex items-center bg-yellow-100 text-yellow-800 text-sm font-semibold px-3 py-1 rounded-full">
            <Clock className="w-4 h-4 mr-1" /> {pendingCount} yêu cầu đang chờ duyệt
          </div>
        )}
      </div>

      {/* Bộ lọc */}
      <div className="flex flex-wrap items-center gap-3 bg-white border rounded-lg p-3 shadow-sm">
        <Label className="text-sm font-medium text-slate-600">Lọc:</Label>
        <select className="border rounded px-3 py-1.5 text-sm" value={filterMonth} onChange={e => setFilterMonth(+e.target.value)}>
          {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>)}
        </select>
        <select className="border rounded px-3 py-1.5 text-sm" value={filterYear} onChange={e => setFilterYear(+e.target.value)}>
          {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <div className="border-l pl-3 ml-2">
          <select className="border rounded px-3 py-1.5 text-sm" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">⏳ Chờ duyệt</option>
            <option value="APPROVED">✅ Đã duyệt</option>
            <option value="REJECTED">❌ Từ chối</option>
          </select>
        </div>
      </div>

      {/* Danh sách */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map(s => {
            const statusInfo = STATUS_MAP[s.status] || STATUS_MAP.PENDING;
            return (
              <Card key={s.id} className={`shadow-sm border-l-4 ${s.type === 'LEAVE' ? 'border-l-orange-400' : 'border-l-blue-400'}`}>
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Thông tin */}
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {s.type === 'LEAVE' ? <CalendarOff className="w-5 h-5 text-orange-500" /> : <Wrench className="w-5 h-5 text-blue-500" />}
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full uppercase ${s.type === 'LEAVE' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                          {s.type === 'LEAVE' ? 'Nghỉ phép' : 'Bảo dưỡng'}
                        </span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${statusInfo.bg} ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="font-semibold text-slate-800">{s.driver?.user?.name || 'N/A'}</span>
                        {s.driver?.user?.department && <span className="text-slate-400">• {s.driver.user.department}</span>}
                      </div>

                      <div className="text-sm text-slate-600">
                        <span className="font-medium">{formatDate(s.startDate)} → {formatDate(s.endDate)}</span>
                        {s.reason && <span className="text-slate-400 ml-2">— {s.reason}</span>}
                      </div>

                      {s.vehicle && (
                        <div className="flex items-center text-blue-600 bg-blue-50 px-2 py-1 rounded text-xs w-fit">
                          <Car className="w-3.5 h-3.5 mr-1" /> {s.vehicle.plateNumber}
                        </div>
                      )}

                      {s.conflictingAssignments && s.conflictingAssignments.length > 0 && s.status === 'PENDING' && (
                        <div className="flex flex-col gap-1 mt-2 text-xs text-orange-700 bg-orange-50 border border-orange-200 p-2 rounded">
                          <div className="font-bold flex items-center">
                            <AlertTriangle className="w-4 h-4 mr-1 text-orange-600" />
                            Cảnh báo: Trùng với {s.conflictingAssignments.length} lịch trình đã phân bổ!
                          </div>
                          <ul className="list-disc pl-5">
                            {s.conflictingAssignments.map((conflict: any) => (
                              <li key={conflict.id}>
                                Phiếu #{conflict.bookingId} ({conflict.booking.pickupLocation} → {conflict.booking.destination}) 
                                - Đi lúc: {formatDate(conflict.booking.departureTime)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {s.status === 'REJECTED' && s.rejectReason && (
                        <div className="text-xs text-red-600 bg-red-50 p-2 rounded">❌ Lý do từ chối: {s.rejectReason}</div>
                      )}
                      {s.status === 'APPROVED' && s.approvedBy && (
                        <div className="text-xs text-green-600 bg-green-50 p-2 rounded">✅ Duyệt bởi: {s.approvedBy.name}</div>
                      )}
                    </div>

                    {/* Nút hành động */}
                    {s.status === 'PENDING' && (
                      <div className="flex flex-col gap-2 md:w-36">
                        <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white w-full" onClick={() => handleApprove(s.id)}>
                          <CheckCircle2 className="w-4 h-4 mr-1" /> Duyệt
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 w-full"
                          onClick={() => { setRejectingId(s.id); setRejectReason(''); }}>
                          <XCircle className="w-4 h-4 mr-1" /> Từ chối
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Reject form */}
                  {rejectingId === s.id && (
                    <div className="mt-4 bg-red-50 p-4 rounded-lg border border-red-100 space-y-3">
                      <Label className="text-red-700 font-semibold">Lý do từ chối (bắt buộc):</Label>
                      <Input value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                        placeholder="VD: Thiếu nhân lực trong ngày đó, cần tài xế..."
                        className="border-red-200" autoFocus />
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setRejectingId(null)}>Hủy</Button>
                        <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white" onClick={handleReject}
                          disabled={!rejectReason.trim()}>Xác nhận Từ chối</Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-10 bg-slate-50 rounded-lg text-slate-500 border">
          <CalendarOff className="w-10 h-10 mx-auto mb-3 text-slate-300" />
          <p className="text-lg font-semibold">Không có yêu cầu nào trong tháng {filterMonth}/{filterYear}</p>
        </div>
      )}
    </div>
  );
}
