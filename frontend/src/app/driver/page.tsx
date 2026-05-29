"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Clock, Users, Play, Square, Fuel, Camera, Loader2, CheckCircle2, DollarSign, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export default function DriverTodayTripsPage() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ODO input
  const [activeOdoId, setActiveOdoId] = useState<number | null>(null);
  const [odoValue, setOdoValue] = useState('');
  const [odoMode, setOdoMode] = useState<'START' | 'END'>('START');

  // Expense modal
  const [expenseTrip, setExpenseTrip] = useState<any>(null);
  const [expenseData, setExpenseData] = useState({ type: 'FUEL', amount: '', note: '' });

  const fetchTrips = async () => {
    if (!user) return;
    try {
      const res = await apiFetch(`/api/trips/driver/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setAssignments(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleStartTrip = async (assignmentId: number) => {
    if (!odoValue) { alert("Vui lòng nhập số km hiện tại!"); return; }
    try {
      const res = await apiFetch(`/api/trips/${assignmentId}/start`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ odometerStart: parseInt(odoValue) })
      });
      if (res.ok) {
        setActiveOdoId(null);
        setOdoValue('');
        fetchTrips();
      }
    } catch (e) { alert("Lỗi kết nối"); }
  };

  const handleEndTrip = async (assignmentId: number) => {
    if (!odoValue) { alert("Vui lòng nhập số km kết thúc!"); return; }
    try {
      const res = await apiFetch(`/api/trips/${assignmentId}/end`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ odometerEnd: parseInt(odoValue) })
      });
      if (res.ok) {
        setActiveOdoId(null);
        setOdoValue('');
        fetchTrips();
      }
    } catch (e) { alert("Lỗi kết nối"); }
  };

  const handleAddExpense = async () => {
    if (!expenseData.amount || !expenseTrip) return;
    try {
      const res = await apiFetch(`/api/trips/${expenseTrip.id}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: expenseData.type,
          amount: parseFloat(expenseData.amount),
          note: expenseData.note
        })
      });
      if (res.ok) {
        setExpenseTrip(null);
        setExpenseData({ type: 'FUEL', amount: '', note: '' });
        fetchTrips();
      }
    } catch (e) { alert("Lỗi kết nối"); }
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const getTripStatus = (a: any) => {
    if (a.trip?.status === 'COMPLETED') return { text: 'Hoàn thành', color: 'bg-slate-200 text-slate-700' };
    if (a.trip?.status === 'IN_PROGRESS') return { text: 'Đang chạy', color: 'bg-green-100 text-green-700' };
    if (a.booking.status === 'ASSIGNED') return { text: 'Sẵn sàng', color: 'bg-blue-100 text-blue-700' };
    return { text: a.booking.status, color: 'bg-gray-100 text-gray-700' };
  };

  if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin w-10 h-10 mx-auto text-blue-500" /></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-4 p-4">
      <h2 className="font-bold text-slate-800 text-xl">Lịch trình của tôi</h2>
      <p className="text-sm text-slate-500 mb-4">
        {assignments.length === 0 ? 'Hiện chưa có chuyến nào được phân bổ.' : `Bạn có ${assignments.length} chuyến đi.`}
      </p>

      {assignments.map(a => {
        const status = getTripStatus(a);
        const isReady = a.booking.status === 'ASSIGNED' && !a.trip;
        const isRunning = a.trip?.status === 'IN_PROGRESS';
        const isDone = a.trip?.status === 'COMPLETED';

        return (
          <Card key={a.id} className={`border-t-4 shadow-md ${isRunning ? 'border-t-green-500' : isDone ? 'border-t-slate-400' : 'border-t-blue-500'}`}>
            <CardContent className="p-5 space-y-4">
              <div className="flex justify-between items-start border-b pb-3">
                <div>
                  <div className="font-bold text-lg text-slate-900">Chuyến #{a.booking.id}</div>
                  <div className="text-sm text-slate-500">Người đi: {a.booking.requester?.name} • {a.booking.passengers} người</div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase ${status.color}`}>
                  {status.text}
                </span>
              </div>

              {/* Route timeline */}
              <div className="relative pl-6 space-y-4">
                <div className="absolute left-1.5 top-2 bottom-2 w-0.5 bg-slate-200"></div>
                <div className="relative">
                  <div className="absolute -left-6 bg-blue-500 rounded-full w-3 h-3 ring-4 ring-white mt-1"></div>
                  <div className="text-sm font-bold text-slate-900">{a.booking.pickupLocation}</div>
                  <div className="text-xs text-slate-500 flex items-center mt-1">
                    <Clock className="w-3 h-3 mr-1" /> {formatTime(a.booking.departureTime)}
                  </div>
                </div>
                <div className="relative">
                  <div className="absolute -left-6 bg-slate-300 rounded-full w-3 h-3 ring-4 ring-white mt-1"></div>
                  <div className="text-sm font-bold text-slate-900">{a.booking.destination}</div>
                </div>
              </div>

              {/* Info */}
              <div className="flex space-x-4 text-sm text-slate-600 bg-slate-50 p-3 rounded-md">
                <div className="flex items-center"><MapPin className="w-4 h-4 mr-1 text-slate-400" /> Xe: {a.vehicle.plateNumber}</div>
                {a.trip?.odometerStart && <div className="flex items-center"><Camera className="w-4 h-4 mr-1 text-slate-400" /> ODO đầu: {a.trip.odometerStart} km</div>}
                {a.trip?.odometerEnd && <div className="flex items-center"><CheckCircle2 className="w-4 h-4 mr-1 text-slate-400" /> ODO cuối: {a.trip.odometerEnd} km</div>}
              </div>

              {/* ODO Input Panel */}
              {activeOdoId === a.id && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 space-y-3">
                  <Label className="text-blue-800 font-semibold">{odoMode === 'START' ? 'Nhập số km hiện tại (ODO bắt đầu)' : 'Nhập số km kết thúc (ODO cuối)'}</Label>
                  <Input type="number" value={odoValue} onChange={e => setOdoValue(e.target.value)} placeholder="VD: 45200" autoFocus />
                  <div className="flex space-x-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => setActiveOdoId(null)}>Đóng</Button>
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => {
                      if (odoMode === 'START') handleStartTrip(a.id);
                      else handleEndTrip(a.id);
                    }}>Xác nhận</Button>
                  </div>
                </div>
              )}

              {/* Expenses list */}
              {a.trip?.expenses && a.trip.expenses.length > 0 && (
                <div className="border-t pt-3">
                  <p className="text-sm font-semibold text-slate-700 mb-2">Chi phí phát sinh:</p>
                  {a.trip.expenses.map((exp: any) => (
                    <div key={exp.id} className="flex justify-between text-sm py-1 px-2 bg-slate-50 rounded mb-1">
                      <span className="text-slate-600">{exp.type === 'FUEL' ? '⛽ Xăng' : exp.type === 'TOLL' ? '🛣️ Cầu đường' : exp.type === 'PARKING' ? '🅿️ Đỗ xe' : '📝 Khác'}{exp.note ? ` - ${exp.note}` : ''}</span>
                      <span className="font-bold text-slate-900">{exp.amount.toLocaleString('vi-VN')}₫</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                {isReady && (
                  <Button className="w-full bg-green-600 hover:bg-green-700 text-white h-14 text-lg shadow-lg" onClick={() => {
                    setActiveOdoId(a.id); setOdoMode('START'); setOdoValue('');
                  }}>
                    <Play className="mr-2 h-6 w-6" /> BẮT ĐẦU CHUYẾN
                  </Button>
                )}
                {isRunning && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" className="h-16 flex flex-col justify-center items-center" onClick={() => {
                        setExpenseTrip(a.trip);
                        setExpenseData({ type: 'FUEL', amount: '', note: '' });
                      }}>
                        <DollarSign className="h-5 w-5 mb-1 text-slate-600" />
                        <span className="text-xs">Khai báo Chi phí</span>
                      </Button>
                      <Button className="h-16 bg-red-600 hover:bg-red-700 text-white flex flex-col justify-center items-center" onClick={() => {
                        setActiveOdoId(a.id); setOdoMode('END'); setOdoValue('');
                      }}>
                        <Square className="h-5 w-5 mb-1" />
                        <span className="text-xs">KẾT THÚC CHUYẾN</span>
                      </Button>
                    </div>
                  </>
                )}
                {isDone && (
                  <div className="text-center text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border">
                    <CheckCircle2 className="w-5 h-5 mx-auto mb-1 text-green-500" />
                    Chuyến đã hoàn thành
                    {a.trip.odometerStart && a.trip.odometerEnd && (
                      <span className="block mt-1 font-semibold text-slate-700">Quãng đường: {a.trip.odometerEnd - a.trip.odometerStart} km</span>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* Expense Modal */}
      {expenseTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-lg font-bold text-slate-800">Khai Báo Chi Phí</h2>
              <button onClick={() => setExpenseTrip(null)}><X className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-2">
                <Label>Loại chi phí</Label>
                <select className="w-full h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm" value={expenseData.type} onChange={e => setExpenseData({ ...expenseData, type: e.target.value })}>
                  <option value="FUEL">⛽ Xăng dầu</option>
                  <option value="TOLL">🛣️ Cầu đường / BOT</option>
                  <option value="PARKING">🅿️ Phí đỗ xe</option>
                  <option value="OTHER">📝 Chi phí khác</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Số tiền (VNĐ)</Label>
                <Input type="number" value={expenseData.amount} onChange={e => setExpenseData({ ...expenseData, amount: e.target.value })} placeholder="VD: 250000" />
              </div>
              <div className="space-y-2">
                <Label>Ghi chú</Label>
                <Input value={expenseData.note} onChange={e => setExpenseData({ ...expenseData, note: e.target.value })} placeholder="VD: Đổ xăng RON95 tại cây xăng Petrolimex" />
              </div>
            </div>
            <div className="p-5 border-t bg-slate-50 flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setExpenseTrip(null)}>Hủy</Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddExpense}>Lưu chi phí</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
