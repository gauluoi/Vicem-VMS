"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { MapPin, Users, CalendarDays, CheckCircle2, Loader2, UserCircle, ShieldCheck } from 'lucide-react';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function BookVehiclePage() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    pickupLocation: '',
    destination: '',
    departureTime: '',
    returnTime: '',
    passengers: 1,
    purpose: '',
    note: '',
    department: ''
  });
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [approver, setApprover] = useState<any>(null);
  const [loadingApprover, setLoadingApprover] = useState(true);

  // Tìm quản lý phòng ban (người phê duyệt)
  useEffect(() => {
    if (!user) { setLoadingApprover(false); return; }
    
    // Nếu là Admin, tự động là người phê duyệt và tải danh sách phòng ban
    if (user.role === 'ADMIN') {
      setApprover(user);
      setLoadingApprover(false);
      
      // Load danh sách phòng ban cho Admin chọn
      apiFetch('/api/departments')
        .then(r => r.json())
        .then(data => setDepartments(data))
        .catch(console.error);
        
      return;
    }

    if (!user.department) { setLoadingApprover(false); return; }
    
    apiFetch(`/api/departments/employees/${encodeURIComponent(user.department)}`)
      .then(r => r.ok ? r.json() : [])
      .then((employees: any[]) => {
        const mgr = employees.find((e: any) => e.role === 'MANAGER');
        setApprover(mgr || null);
      })
      .catch(() => {})
      .finally(() => setLoadingApprover(false));
  }, [user]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const eId = params.get('editId');
    const cId = params.get('cloneId');
    const targetId = eId || cId;
    
    if (targetId) {
      if (eId) setEditId(eId);
      
      apiFetch(`/api/bookings/${targetId}`)
        .then(async res => {
          if (!res.ok) return null;
          const text = await res.text();
          return text ? JSON.parse(text) : null;
        })
        .then(data => {
          if (data) {
            setFormData({
              pickupLocation: data.pickupLocation || '',
              destination: data.destination || '',
              departureTime: data.departureTime || '',
              returnTime: data.returnTime || '',
              passengers: data.passengers || 1,
              purpose: data.purpose || 'Khác',
              note: data.specialRequest || '',
              department: data.department || data.requester?.department || ''
            });
          }
        })
        .catch(console.error);
    }
  }, []);

  const handleSubmit = async () => {
    if (!formData.pickupLocation || !formData.destination || !formData.departureTime || !formData.returnTime) {
      alert('Vui lòng điền đầy đủ điểm đón, điểm đến, thời gian đi và về!');
      return;
    }
    
    if (new Date(formData.returnTime) <= new Date(formData.departureTime)) {
      alert('Thời gian về phải sau thời gian đi dự kiến!');
      return;
    }

    // Kiểm tra thời gian đi phải sau hiện tại (trừ Admin)
    if (user?.role !== 'ADMIN' && new Date(formData.departureTime) < new Date()) {
      alert('Giờ đi dự kiến phải lớn hơn thời gian hiện tại!');
      return;
    }

    setLoading(true);
    try {
      const isEdit = !!editId;
      const url = isEdit ? `/api/bookings/${editId}` : '/api/bookings';
      const method = isEdit ? 'PATCH' : 'POST';
      
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 1,
          requesterId: user?.id || 1,
          pickupLocation: formData.pickupLocation,
          destination: formData.destination,
          departureTime: new Date(formData.departureTime).toISOString(),
          returnTime: new Date(formData.returnTime).toISOString(),
          passengers: Number(formData.passengers),
          purpose: formData.purpose || 'Đi họp / Gặp gỡ đối tác',
          specialRequest: formData.note,
          department: formData.department || user?.department || '',
        }),
      });
      if (res.ok) {
        setSuccess(true);
        if (!isEdit) {
          setFormData({ pickupLocation: '', destination: '', departureTime: '', returnTime: '', passengers: 1, purpose: '', note: '', department: '' });
        }
        setTimeout(() => {
          setSuccess(false);
          if (isEdit) window.location.href = '/employee/history';
        }, 3000);
      } else {
        alert('Có lỗi xảy ra khi lưu phiếu.');
      }
    } catch (error) {
      alert('Không thể kết nối đến server.');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">{editId ? 'Cập Nhật Yêu Cầu' : 'Tạo Phiếu Đặt Xe'}</h1>
        <p className="text-slate-500 mt-2">{editId ? 'Chỉnh sửa thông tin hành trình của bạn.' : 'Điền thông tin chuyến đi để gửi yêu cầu duyệt xe.'}</p>
      </div>

      {success && (
        <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-lg flex items-center">
          <CheckCircle2 className="w-5 h-5 mr-2" />
          <span>{editId ? 'Cập nhật phiếu thành công! Đang chuyển hướng...' : 'Tạo phiếu đặt xe thành công! Yêu cầu của bạn đang chờ phê duyệt.'}</span>
        </div>
      )}

      {/* Thông tin Người tạo & Người phê duyệt */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="flex items-center p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center shrink-0 mr-3">
            <UserCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs text-blue-500 font-semibold uppercase tracking-wide">Người tạo phiếu</p>
            <p className="text-sm font-bold text-slate-800">{user?.name || '—'}</p>
            <p className="text-xs text-slate-500">{user?.email}{user?.department ? ` • ${user.department}` : ''}</p>
          </div>
        </div>

        <div className={`flex items-center p-4 rounded-xl border ${approver ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 mr-3 ${approver ? 'bg-green-500' : 'bg-amber-400'}`}>
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className={`text-xs font-semibold uppercase tracking-wide ${approver ? 'text-green-600' : 'text-amber-600'}`}>Người phê duyệt</p>
            {loadingApprover ? (
              <p className="text-sm text-slate-500">Đang tìm...</p>
            ) : approver ? (
              <>
                <p className="text-sm font-bold text-slate-800">{approver.name}</p>
                <p className="text-xs text-slate-500">
                  {approver.email} 
                  {approver.role === 'ADMIN' ? ' • Hệ thống (Admin)' : ` • Quản lý ${user?.department || ''}`}
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-bold text-slate-800">Chưa có quản lý</p>
                <p className="text-xs text-amber-600">Liên hệ Admin để chỉ định QL đơn vị</p>
              </>
            )}
          </div>
        </div>
      </div>

      <Card className="shadow-md border-slate-200">
        <CardHeader className="bg-slate-50/50 border-b pb-6">
          <CardTitle className="text-xl flex items-center text-slate-800">
            <MapPin className="mr-2 text-blue-600" /> Thông tin hành trình
          </CardTitle>
          <CardDescription>Nhập chính xác điểm đón và nơi đến.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {/* Row 0: Department (Admin only or disabled) */}
          <div className="space-y-2">
            <Label htmlFor="department">Phòng ban sử dụng</Label>
            {user?.role === 'ADMIN' ? (
              <Select onValueChange={(val) => setFormData({...formData, department: val || ''})} value={formData.department || user?.department || ''}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn phòng ban" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d: any, idx: number) => (
                    <SelectItem key={typeof d === 'string' ? d : d.id || idx} value={typeof d === 'string' ? d : d.name}>{typeof d === 'string' ? d : d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input id="department" value={user?.department || 'Chưa xác định'} disabled className="bg-slate-100 text-slate-500 font-medium" />
            )}
          </div>

          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="pickup">Điểm đón</Label>
              <Input id="pickup" value={formData.pickupLocation} onChange={e => setFormData({...formData, pickupLocation: e.target.value})} placeholder="VD: Trụ sở chính Vicem Hà Tiên" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Điểm đến</Label>
              <Input id="destination" value={formData.destination} onChange={e => setFormData({...formData, destination: e.target.value})} placeholder="VD: Nhà máy Kiên Lương" />
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="date">Giờ đi dự kiến</Label>
              <div className="relative">
                <DatePicker
                  selected={formData.departureTime ? new Date(formData.departureTime) : null}
                  onChange={(date: Date | null) => {
                    if (date && user?.role !== 'ADMIN' && date < new Date()) {
                      alert('Giờ đi dự kiến phải lớn hơn thời gian hiện tại!');
                      setFormData({...formData, departureTime: ''});
                      return;
                    }
                    setFormData({...formData, departureTime: date?.toISOString() || ''})
                  }}
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="dd/MM/yyyy HH:mm"
                  placeholderText="DD/MM/YYYY HH:mm"
                  customInput={<Input id="date" className="pl-9 w-full" />}
                />
                <CalendarDays className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="returnDate">Giờ về dự kiến</Label>
              <div className="relative">
                <DatePicker
                  selected={formData.returnTime ? new Date(formData.returnTime) : null}
                  onChange={(date: Date | null) => setFormData({...formData, returnTime: date?.toISOString() || ''})}
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="dd/MM/yyyy HH:mm"
                  placeholderText="DD/MM/YYYY HH:mm"
                  customInput={<Input id="returnDate" className="pl-9 w-full" />}
                />
                <CalendarDays className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="passengers">Số lượng người đi</Label>
              <div className="relative">
                <Input type="number" id="passengers" min="1" max="45" value={formData.passengers} onChange={e => setFormData({...formData, passengers: Number(e.target.value)})} className="pl-9" />
                <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="purpose">Mục đích chuyến đi</Label>
              <Select onValueChange={(val) => setFormData({...formData, purpose: val || ''})} value={formData.purpose}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn mục đích" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Đi họp / Gặp gỡ đối tác">Đi họp / Gặp gỡ đối tác</SelectItem>
                  <SelectItem value="Khảo sát nhà máy / công trình">Khảo sát nhà máy / công trình</SelectItem>
                  <SelectItem value="Đưa đón cán bộ / chuyên gia">Đưa đón cán bộ / chuyên gia</SelectItem>
                  <SelectItem value="Khác">Khác</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 4 */}
          <div className="space-y-2">
            <Label htmlFor="note">Yêu cầu đặc biệt (tùy chọn)</Label>
            <Textarea 
              id="note" 
              placeholder="Ghi chú thêm: xe 7 chỗ, cần cốp rộng chở tài liệu..." 
              className="resize-none h-24"
              value={formData.note}
              onChange={e => setFormData({...formData, note: e.target.value})}
            />
          </div>
        </CardContent>
        <CardFooter className="bg-slate-50/50 border-t p-6 flex justify-between items-center">
          <Button variant="outline" onClick={() => setFormData({ pickupLocation: '', destination: '', departureTime: '', returnTime: '', passengers: 1, purpose: '', note: '', department: '' })}>Xóa trắng</Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8" onClick={handleSubmit} disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
            {loading ? 'Đang lưu...' : (editId ? 'Cập Nhật' : 'Gửi Yêu Cầu')}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
