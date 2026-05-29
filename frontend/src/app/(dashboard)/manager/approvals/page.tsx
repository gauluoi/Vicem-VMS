"use client";
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, X, MapPin, CalendarDays, Users, Loader2, History } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function ApprovalsPage() {
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const PURPOSE_MAP: Record<string, string> = {
    'meeting': 'Đi họp / Gặp gỡ đối tác',
    'site-visit': 'Khảo sát nhà máy / công trình',
    'transfer': 'Đưa đón cán bộ / chuyên gia',
    'other': 'Khác'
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

  const { user } = useAuth();

  const fetchPending = async () => {
    try {
      // MANAGER chỉ xem booking của nhân viên cùng phòng ban; ADMIN xem tất cả
      let url = '/api/bookings/pending';
      if (user?.role === 'MANAGER' && user?.department) {
        url += `?department=${encodeURIComponent(user.department)}`;
      }
      const res = await apiFetch(url);
      if (res.ok) {
        const data = await res.json();
        setPendingRequests(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApproveReject = async (id: number, action: 'APPROVED' | 'REJECTED', note?: string) => {
    try {
      const res = await apiFetch(`/api/bookings/${id}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approverId: user?.id,
          action,
          note,
        })
      });
      if (res.ok) {
        // Reset state & Refresh danh sách
        setRejectingId(null);
        setRejectReason("");
        fetchPending();
      } else {
        alert('Có lỗi xảy ra khi duyệt phiếu.');
      }
    } catch (e) {
      alert('Không thể kết nối server.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Duyệt Yêu Cầu Đặt Xe</h1>
          <p className="text-slate-500 mt-1">
            {user?.role === 'MANAGER' && user?.department
              ? `Phiếu chờ duyệt từ nhân viên đơn vị: ${user.department}`
              : 'Quản lý và phê duyệt các chuyến đi của nhân viên.'}
          </p>
        </div>
        <Link href="/manager/history">
          <Button variant="outline" className="text-slate-700 bg-white hover:bg-slate-50"><History className="w-4 h-4 mr-2" /> Xem lịch sử duyệt</Button>
        </Link>
      </div>

      <div className="space-y-4">
        {loading && <div className="text-center py-8"><Loader2 className="animate-spin w-8 h-8 mx-auto text-blue-500" /></div>}
        
        {!loading && pendingRequests.length === 0 && (
          <div className="text-center py-10 bg-slate-50 rounded-lg text-slate-500 border border-slate-200">
            Không có yêu cầu nào đang chờ duyệt.
          </div>
        )}

        {!loading && pendingRequests.map(req => (
          <Card key={req.id} className="border-l-4 border-l-yellow-400 shadow-sm hover:shadow-md transition">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-center">
                    <span className="font-bold text-lg text-slate-900 mr-2">{req.requester?.name || 'Nguyễn Văn A'}</span>
                    <span className="text-sm bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{req.requester?.department || 'Phòng ban'}</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-slate-600">
                    <div className="flex items-center"><MapPin className="w-4 h-4 mr-2 text-slate-400" /> {req.pickupLocation} &rarr; {req.destination}</div>
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center"><CalendarDays className="w-4 h-4 mr-2 text-slate-400" /> Đi: {formatDate(req.departureTime)}</div>
                      {req.returnTime && (
                        <div className="flex items-center"><CalendarDays className="w-4 h-4 mr-2 text-slate-400" /> Về: {formatDate(req.returnTime)}</div>
                      )}
                    </div>
                    <div className="flex items-center"><Users className="w-4 h-4 mr-2 text-slate-400" /> {req.passengers} người</div>
                    <div className="flex items-center"><span className="font-semibold mr-1">Mục đích:</span> {PURPOSE_MAP[req.purpose] || req.purpose}</div>
                  </div>
                  
                  {req.specialRequest && (
                    <div className="text-sm text-orange-600 bg-orange-50 p-2 rounded inline-block mt-2">
                      <strong>Ghi chú:</strong> {req.specialRequest}
                    </div>
                  )}
                </div>

                  {rejectingId === req.id ? (
                    <div className="mt-4 md:mt-0 md:ml-4 w-full md:w-72 space-y-2 bg-red-50 p-3 rounded-lg border border-red-100">
                      <p className="text-sm font-semibold text-red-700">Lý do từ chối:</p>
                      <textarea 
                        className="w-full text-sm p-2 border border-red-200 rounded focus:outline-none focus:ring-2 focus:ring-red-400"
                        rows={2}
                        placeholder="Nhập lý do (Bắt buộc)..."
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        autoFocus
                      />
                      <div className="flex space-x-2 justify-end">
                        <Button variant="ghost" size="sm" className="h-8 text-slate-500 hover:text-slate-700" onClick={() => setRejectingId(null)}>Hủy</Button>
                        <Button 
                          size="sm" 
                          className="h-8 bg-red-600 hover:bg-red-700 text-white" 
                          disabled={!rejectReason.trim()}
                          onClick={() => handleApproveReject(req.id, 'REJECTED', rejectReason)}
                        >
                          Xác nhận
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex space-x-2 mt-4 md:mt-0 md:ml-4 self-end md:self-center">
                      <Button variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={() => { setRejectingId(req.id); setRejectReason(""); }}>
                        <X className="w-4 h-4 mr-1" /> Từ chối
                      </Button>
                      <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleApproveReject(req.id, 'APPROVED')}>
                        <Check className="w-4 h-4 mr-1" /> Duyệt chuyến
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
  );
}
