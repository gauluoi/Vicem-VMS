"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, CalendarOff, Wrench, Plus, Trash2, Car, Clock, CheckCircle2, XCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { apiFetch } from '@/lib/api';

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  PENDING: { label: 'Chờ duyệt', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Clock },
  APPROVED: { label: 'Đã duyệt', color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2 },
  REJECTED: { label: 'Từ chối', color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle },
};

export default function DriverSchedulePage() {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [driverId, setDriverId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Bộ lọc tháng/năm
  const now = new Date();
  const [filterMonth, setFilterMonth] = useState(now.getMonth() + 1);
  const [filterYear, setFilterYear] = useState(now.getFullYear());

  const [form, setForm] = useState({
    type: 'LEAVE' as 'LEAVE' | 'MAINTENANCE',
    startDate: '',
    endDate: '',
    reason: '',
    vehicleId: '',
  });

  const fetchDriverProfile = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    try {
      const res = await apiFetch('/api/drivers');
      if (res.ok) {
        const drivers = await res.json();
        const myProfile = drivers.find((d: any) => d.userId === user.id);
        if (myProfile) {
          setDriverId(myProfile.id);
          return; // fetchSchedules will handle setLoading(false)
        }
      }
    } catch (e) { console.error(e); }
    setLoading(false); // No driver profile found, stop loading
  };

  const fetchSchedules = async () => {
    if (!driverId) return;
    try {
      const res = await apiFetch(`/api/driver-schedule/${driverId}?month=${filterMonth}&year=${filterYear}`);
      if (res.ok) setSchedules(await res.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const fetchVehicles = async () => {
    try {
      const res = await apiFetch('/api/dispatch/resources');
      if (res.ok) {
        const data = await res.json();
        setVehicles(data.vehicles || []);
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchDriverProfile(); fetchVehicles(); }, [user]);
  useEffect(() => { if (driverId) fetchSchedules(); }, [driverId, filterMonth, filterYear]);

  const handleSubmit = async () => {
    if (!form.startDate || !form.endDate) { alert("Vui lòng chọn ngày bắt đầu và kết thúc!"); return; }
    if (new Date(form.endDate) < new Date(form.startDate)) { alert("Ngày kết thúc phải sau ngày bắt đầu!"); return; }
    try {
      const res = await apiFetch('/api/driver-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driverId, type: form.type, startDate: form.startDate, endDate: form.endDate,
          reason: form.reason || null, vehicleId: form.vehicleId ? parseInt(form.vehicleId) : null,
        })
      });
      if (res.ok) {
        setShowForm(false);
        setForm({ type: 'LEAVE', startDate: '', endDate: '', reason: '', vehicleId: '' });
        fetchSchedules();
      } else { const err = await res.json(); alert(err.message || "Không thể tạo lịch."); }
    } catch (e) { alert("Lỗi kết nối."); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa lịch này?")) return;
    try {
      const res = await apiFetch(`/api/driver-schedule/${id}`, { method: 'DELETE' });
      if (res.ok) { fetchSchedules(); }
      else { const err = await res.json(); alert(err.message || "Không thể xóa."); }
    } catch (e) { alert("Lỗi kết nối."); }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()} ${hours}:${minutes}`;
  };

  if (loading && !driverId) return <div className="text-center py-20"><Loader2 className="animate-spin w-10 h-10 mx-auto text-blue-500" /></div>;

  if (!driverId) return (
    <div className="text-center py-20 text-slate-500">
      <CalendarOff className="w-12 h-12 mx-auto mb-3 text-slate-300" />
      <p className="text-lg font-semibold">Không tìm thấy hồ sơ tài xế</p>
      <p className="text-sm mt-1">Tài khoản của bạn chưa được liên kết với hồ sơ tài xế nào.</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Lịch nghỉ & Bảo dưỡng</h1>
          <p className="text-slate-500 mt-1">Đặt lịch nghỉ phép hoặc bảo dưỡng xe. Cần được Điều phối viên hoặc Admin phê duyệt.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" /> Đặt lịch mới
        </Button>
      </div>

      {/* Bộ lọc tháng/năm */}
      <div className="flex items-center gap-3 bg-white border rounded-lg p-3 shadow-sm">
        <Label className="text-sm font-medium text-slate-600">Lọc:</Label>
        <select className="border rounded px-3 py-1.5 text-sm" value={filterMonth} onChange={e => setFilterMonth(+e.target.value)}>
          {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>)}
        </select>
        <select className="border rounded px-3 py-1.5 text-sm" value={filterYear} onChange={e => setFilterYear(+e.target.value)}>
          {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Form tạo lịch */}
      {showForm && (
        <Card className="border-2 border-blue-200 shadow-lg">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-800">Tạo lịch mới</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Loại lịch</Label>
                <select className="w-full border p-2 rounded" value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value as 'LEAVE' | 'MAINTENANCE', vehicleId: '' })}>
                  <option value="LEAVE">🏖️ Nghỉ phép</option>
                  <option value="MAINTENANCE">🔧 Bảo dưỡng xe</option>
                </select>
              </div>
              {form.type === 'MAINTENANCE' && (
                <div className="space-y-2">
                  <Label>Chọn xe bảo dưỡng</Label>
                  <select className="w-full border p-2 rounded" value={form.vehicleId}
                    onChange={e => setForm({ ...form, vehicleId: e.target.value })}>
                    <option value="">-- Chọn xe --</option>
                    {vehicles.map(v => <option key={v.id} value={v.id}>{v.plateNumber} ({v.brand} {v.model})</option>)}
                  </select>
                </div>
              )}
              <div className="space-y-2">
                <Label>Ngày bắt đầu</Label>
                <DatePicker 
                  selected={form.startDate ? new Date(form.startDate) : null} 
                  onChange={(date: Date | null) => setForm({ ...form, startDate: date ? date.toISOString() : '' })} 
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="dd/MM/yyyy HH:mm"
                  placeholderText="DD/MM/YYYY HH:mm"
                  customInput={<Input className="w-full" />}
                />
              </div>
              <div className="space-y-2">
                <Label>Ngày kết thúc</Label>
                <DatePicker 
                  selected={form.endDate ? new Date(form.endDate) : null} 
                  onChange={(date: Date | null) => setForm({ ...form, endDate: date ? date.toISOString() : '' })} 
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="dd/MM/yyyy HH:mm"
                  placeholderText="DD/MM/YYYY HH:mm"
                  customInput={<Input className="w-full" />}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Lý do (không bắt buộc)</Label>
                <Input value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}
                  placeholder={form.type === 'LEAVE' ? 'VD: Nghỉ phép thường niên' : 'VD: Bảo dưỡng định kỳ 10.000km'} />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <Button variant="outline" onClick={() => setShowForm(false)}>Hủy</Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSubmit}>Gửi yêu cầu</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Danh sách */}
      {schedules.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {schedules.map(s => {
            const statusInfo = STATUS_MAP[s.status] || STATUS_MAP.PENDING;
            const StatusIcon = statusInfo.icon;
            const canDelete = s.status !== 'APPROVED';
            return (
              <Card key={s.id} className={`border-l-4 shadow-sm ${s.type === 'LEAVE' ? 'border-l-orange-400' : 'border-l-blue-400'}`}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      {s.type === 'LEAVE' ? <CalendarOff className="w-5 h-5 text-orange-500" /> : <Wrench className="w-5 h-5 text-blue-500" />}
                      <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase ${s.type === 'LEAVE' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                        {s.type === 'LEAVE' ? 'Nghỉ phép' : 'Bảo dưỡng'}
                      </span>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full border flex items-center gap-1 ${statusInfo.color}`}>
                      <StatusIcon className="w-3 h-3" /> {statusInfo.label}
                    </span>
                  </div>

                  <div className="text-sm space-y-1 text-slate-600">
                    <div className="font-semibold text-slate-800">{formatDate(s.startDate)} → {formatDate(s.endDate)}</div>
                    {s.reason && <div className="text-slate-500">{s.reason}</div>}
                    {s.vehicle && (
                      <div className="flex items-center text-blue-600 bg-blue-50 px-2 py-1 rounded text-xs w-fit">
                        <Car className="w-3.5 h-3.5 mr-1" /> {s.vehicle.plateNumber}
                      </div>
                    )}
                  </div>

                  {/* Thông tin phê duyệt */}
                  {s.conflictingAssignments && s.conflictingAssignments.length > 0 && s.status === 'PENDING' && (
                    <div className="flex flex-col gap-1 text-xs text-orange-700 bg-orange-50 border border-orange-200 p-2 rounded">
                      <div className="font-bold flex items-center">
                        <AlertTriangle className="w-4 h-4 mr-1 text-orange-600" />
                        Cảnh báo: Bạn đã được phân bổ {s.conflictingAssignments.length} chuyến xe trong thời gian này!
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

                  {s.status === 'APPROVED' && s.approvedBy && (
                    <div className="text-xs text-green-600 bg-green-50 p-2 rounded">✅ Duyệt bởi: {s.approvedBy.name}</div>
                  )}
                  {s.status === 'REJECTED' && (
                    <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                      ❌ Từ chối{s.approvedBy ? ` bởi ${s.approvedBy.name}` : ''}: {s.rejectReason}
                    </div>
                  )}

                  {/* Nút xóa (chỉ hiện khi chưa duyệt) */}
                  {canDelete && (
                    <div className="flex justify-end pt-1">
                      <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(s.id)}>
                        <Trash2 className="w-4 h-4 mr-1" /> Xóa
                      </Button>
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
          <p className="text-lg font-semibold">Không có lịch nào trong tháng {filterMonth}/{filterYear}</p>
          <p className="text-sm mt-1">Bấm "Đặt lịch mới" để tạo lịch nghỉ phép hoặc bảo dưỡng.</p>
        </div>
      )}
    </div>
  );
}
