"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Wrench, AlertTriangle, CheckCircle2, X, Loader2, Calendar } from 'lucide-react';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { apiFetch } from '@/lib/api';

export default function MaintenancePage() {
  const [records, setRecords] = useState<any[]>([]);
  const [expiringDocs, setExpiringDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    vehicleId: '',
    type: 'Định kỳ',
    scheduledDate: '',
    cost: '',
    description: ''
  });
  const [vehicles, setVehicles] = useState<any[]>([]);

  const fetchAll = async () => {
    try {
      const [mRes, dRes, vRes] = await Promise.all([
        apiFetch('/api/maintenances'),
        apiFetch('/api/maintenances/expiring-docs'),
        apiFetch('/api/vehicles')
      ]);
      if (mRes.ok) setRecords(await mRes.json());
      if (dRes.ok) setExpiringDocs(await dRes.json());
      if (vRes.ok) setVehicles(await vRes.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSave = async () => {
    try {
      const res = await apiFetch('/api/maintenances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: parseInt(formData.vehicleId),
          type: formData.type,
          scheduledDate: formData.scheduledDate || undefined,
          cost: formData.cost ? parseFloat(formData.cost) : undefined,
          description: formData.description || undefined
        })
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchAll();
      }
    } catch (e) { alert("Lỗi kết nối"); }
  };

  const handleComplete = async (id: number) => {
    try {
      const res = await apiFetch(`/api/maintenances/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completedDate: new Date().toISOString() })
      });
      if (res.ok) fetchAll();
    } catch (e) { alert("Lỗi"); }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  };

  if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin w-10 h-10 mx-auto text-blue-500" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Bảo Dưỡng & Giấy Tờ Xe</h1>
          <p className="text-slate-500 mt-1">Quản lý lịch bảo dưỡng và cảnh báo hạn giấy tờ.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => {
          setFormData({ vehicleId: '', type: 'Định kỳ', scheduledDate: '', cost: '', description: '' });
          setIsModalOpen(true);
        }}>
          <Plus className="mr-2 h-4 w-4" /> Tạo lịch bảo dưỡng
        </Button>
      </div>

      {/* Alerts */}
      {expiringDocs.length > 0 && (
        <Card className="border-l-4 border-l-red-500 bg-red-50">
          <CardContent className="p-4">
            <h3 className="font-bold text-red-800 flex items-center mb-2"><AlertTriangle className="w-5 h-5 mr-2" /> Cảnh báo giấy tờ sắp hết hạn</h3>
            <div className="space-y-2">
              {expiringDocs.map(doc => (
                <div key={doc.id} className="flex justify-between items-center text-sm bg-white p-2 rounded border border-red-100">
                  <span className="font-semibold text-slate-800">{doc.vehicle.plateNumber} — {doc.type}</span>
                  <span className="text-red-600 font-bold">Hết hạn: {formatDate(doc.expiryDate)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Maintenance List */}
      <div className="space-y-3">
        {records.length === 0 && (
          <div className="text-center py-10 bg-white rounded-lg border text-slate-500">Chưa có lịch bảo dưỡng nào.</div>
        )}
        {records.map(m => (
          <Card key={m.id} className={`shadow-sm border-l-4 ${m.completedDate ? 'border-l-green-500' : 'border-l-orange-500'}`}>
            <CardContent className="p-5 flex justify-between items-center">
              <div className="space-y-1">
                <div className="flex items-center space-x-3">
                  <span className="font-bold text-slate-900">{m.vehicle?.plateNumber}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${m.completedDate ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {m.completedDate ? 'Đã hoàn thành' : 'Đang chờ'}
                  </span>
                </div>
                <p className="text-sm text-slate-600">Loại: {m.type}</p>
                {m.description && <p className="text-sm text-slate-500">{m.description}</p>}
                <div className="flex space-x-4 text-xs text-slate-500">
                  <span><Calendar className="w-3 h-3 inline mr-1" /> Lịch hẹn: {formatDate(m.scheduledDate)}</span>
                  {m.completedDate && <span><CheckCircle2 className="w-3 h-3 inline mr-1 text-green-600" /> Hoàn thành: {formatDate(m.completedDate)}</span>}
                  {m.cost && <span className="font-semibold text-slate-700">Chi phí: {m.cost.toLocaleString('vi-VN')}₫</span>}
                </div>
              </div>
              {!m.completedDate && (
                <Button size="sm" variant="outline" className="text-green-600 border-green-300 hover:bg-green-50" onClick={() => handleComplete(m.id)}>
                  <CheckCircle2 className="w-4 h-4 mr-1" /> Hoàn thành
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-slate-800">Tạo Lịch Bảo Dưỡng</h2>
              <button onClick={() => setIsModalOpen(false)}><X className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Chọn xe <span className="text-red-500">*</span></Label>
                <select className="w-full h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm" value={formData.vehicleId} onChange={e => setFormData({ ...formData, vehicleId: e.target.value })}>
                  <option value="">-- Chọn xe --</option>
                  {vehicles.map(v => <option key={v.id} value={v.id}>{v.plateNumber} ({v.brand} {v.model})</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Loại bảo dưỡng</Label>
                <select className="w-full h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                  <option value="Định kỳ">Định kỳ</option>
                  <option value="Sửa chữa đột xuất">Sửa chữa đột xuất</option>
                  <option value="Đăng kiểm">Đăng kiểm</option>
                  <option value="Bảo hiểm">Bảo hiểm</option>
                  <option value="Thay phụ tùng">Thay phụ tùng</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Ngày lịch hẹn</Label>
                  <DatePicker 
                    selected={formData.scheduledDate ? new Date(formData.scheduledDate) : null} 
                    onChange={(date: Date | null) => setFormData({ ...formData, scheduledDate: date ? date.toISOString().split('T')[0] : '' })} 
                    dateFormat="dd/MM/yyyy"
                    placeholderText="DD/MM/YYYY"
                    customInput={<Input className="w-full" />}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Chi phí dự kiến (₫)</Label>
                  <Input type="number" value={formData.cost} onChange={e => setFormData({ ...formData, cost: e.target.value })} placeholder="850000" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Mô tả / Hạng mục</Label>
                <Input value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Thay dầu + lọc gió, kiểm tra phanh..." />
              </div>
            </div>
            <div className="p-6 border-t bg-slate-50 flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Hủy</Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSave}>Lưu</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
