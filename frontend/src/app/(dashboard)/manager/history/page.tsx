"use client";
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, CalendarDays, Users, Loader2, CheckCircle, XCircle, Search, Clock } from 'lucide-react';
import Link from 'next/link';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { apiFetch } from '@/lib/api';

export default function ApprovalHistoryPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      let url = `/api/bookings/approvals-history?approverId=${user?.id}`;
      if (startDate) url += `&startDate=${startDate.toISOString()}`;
      if (endDate) url += `&endDate=${endDate.toISOString()}`;
      
      const res = await apiFetch(url);
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Lịch Sử Duyệt Yêu Cầu</h1>
          <p className="text-slate-500 mt-1">Xem lại các phiếu đặt xe mà bạn đã phê duyệt hoặc từ chối.</p>
        </div>
        <Link href="/manager/approvals">
          <Button variant="outline">Quay lại trang Chờ duyệt</Button>
        </Link>
      </div>

      <Card className="shadow-sm border-slate-200">
        <CardContent className="p-4 md:p-6 flex flex-col md:flex-row items-end gap-4">
          <div className="space-y-2 w-full md:w-auto flex-1 relative">
            <label className="text-sm font-medium text-slate-700">Từ ngày</label>
            <DatePicker
              selected={startDate}
              onChange={(date: Date | null) => setStartDate(date)}
              dateFormat="dd/MM/yyyy"
              placeholderText="DD/MM/YYYY"
              customInput={<Input className="w-full" />}
            />
          </div>
          <div className="space-y-2 w-full md:w-auto flex-1 relative">
            <label className="text-sm font-medium text-slate-700">Đến ngày</label>
            <DatePicker
              selected={endDate}
              onChange={(date: Date | null) => setEndDate(date)}
              dateFormat="dd/MM/yyyy"
              placeholderText="DD/MM/YYYY"
              customInput={<Input className="w-full" />}
            />
          </div>
          <Button onClick={fetchHistory} className="w-full md:w-auto bg-blue-600 hover:bg-blue-700">
            <Search className="w-4 h-4 mr-2" /> Lọc kết quả
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {loading && <div className="text-center py-8"><Loader2 className="animate-spin w-8 h-8 mx-auto text-blue-500" /></div>}
        
        {!loading && history.length === 0 && (
          <div className="text-center py-10 bg-slate-50 rounded-lg text-slate-500 border border-slate-200">
            Không tìm thấy lịch sử duyệt nào trong khoảng thời gian này.
          </div>
        )}

        {!loading && history.map(item => {
          const isApproved = item.action === 'APPROVED';
          const booking = item.booking;
          
          return (
            <Card key={item.id} className={`border-l-4 shadow-sm hover:shadow-md transition ${isApproved ? 'border-l-green-500' : 'border-l-red-500'}`}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center">
                      <span className="font-bold text-lg text-slate-900 mr-2">{booking.requester?.name || 'Nguyễn Văn A'}</span>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase ${isApproved ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {isApproved ? 'Đã duyệt' : 'Đã từ chối'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-slate-600">
                      <div className="flex items-center"><MapPin className="w-4 h-4 mr-2 text-slate-400 shrink-0" /> {booking.pickupLocation} &rarr; {booking.destination}</div>
                      <div className="flex flex-col space-y-1">
                        <div className="flex items-center"><CalendarDays className="w-4 h-4 mr-2 text-slate-400 shrink-0" /> Đi: {formatDate(booking.departureTime)}</div>
                        {booking.returnTime && (
                          <div className="flex items-center"><CalendarDays className="w-4 h-4 mr-2 text-slate-400 shrink-0" /> Về: {formatDate(booking.returnTime)}</div>
                        )}
                      </div>
                      <div className="flex items-center"><Users className="w-4 h-4 mr-2 text-slate-400 shrink-0" /> {booking.passengers} người</div>
                    </div>
                    
                    {!isApproved && item.note && (
                      <div className="text-sm text-red-700 bg-red-50 p-2 rounded inline-block mt-2 border border-red-200">
                        <strong>Lý do từ chối:</strong> {item.note}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end text-sm text-slate-500 space-y-2 shrink-0 md:pl-4 md:border-l border-slate-100">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" /> Lúc xử lý:
                    </div>
                    <span className="font-medium text-slate-700">{formatDate(item.createdAt)}</span>
                  </div>

                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
