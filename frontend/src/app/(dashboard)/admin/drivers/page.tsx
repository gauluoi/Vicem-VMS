"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Search, User, FileBadge, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { apiFetch } from '@/lib/api';

export default function AdminDriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'CREATE'|'EDIT'>('CREATE');
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    staffCode: '',
    licenseNumber: '',
    licenseClass: 'B2',
    licenseExpiry: null as Date | null,
    experienceYear: '',
    department: '',
    licenseImage: ''
  });

  const fetchDriversAndDepartments = async () => {
    try {
      const [driversRes, deptRes] = await Promise.all([
        apiFetch('/api/drivers'),
        apiFetch('/api/departments')
      ]);
      if (driversRes.ok && deptRes.ok) {
        setDrivers(await driversRes.json());
        setDepartments(await deptRes.json());
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDriversAndDepartments();
  }, []);

  const openCreateModal = () => {
    setModalMode('CREATE');
    setFormData({ name: '', phone: '', email: '', staffCode: '', department: 'Phòng Tổ chức hành chánh', licenseNumber: '', licenseClass: 'B2', licenseExpiry: null, experienceYear: '', licenseImage: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (driver: any) => {
    setModalMode('EDIT');
    setEditingId(driver.id);
    setFormData({
      name: driver.user.name,
      phone: driver.user.phone || '',
      email: driver.user.email || '',
      staffCode: driver.user.staffCode || '',
      department: driver.user.department || 'Phòng Tổ chức hành chánh',
      licenseNumber: driver.licenseNumber,
      licenseClass: driver.licenseClass,
      licenseExpiry: driver.licenseExpiry ? new Date(driver.licenseExpiry) : null,
      experienceYear: driver.experienceYear?.toString() || '',
      licenseImage: driver.licenseImage || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    const isEdit = modalMode === 'EDIT';
    const url = isEdit ? `/api/drivers/${editingId}` : '/api/drivers';
    const method = isEdit ? 'PATCH' : 'POST';

    try {
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          licenseExpiry: formData.licenseExpiry?.toISOString()
        })
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchDriversAndDepartments();
      } else {
        alert("Có lỗi xảy ra khi lưu!");
      }
    } catch (e) {
      alert("Lỗi kết nối Server");
    }
  };
  const filteredDrivers = drivers.filter(d => {
    const nameMatch = d.user?.name?.toLowerCase().includes(search.toLowerCase());
    const licenseMatch = d.licenseNumber?.toLowerCase().includes(search.toLowerCase());
    return nameMatch || licenseMatch;
  });
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Quản lý Tài Xế</h1>
          <p className="text-slate-500 mt-1">Danh sách nhân sự lái xe và trạng thái GPLX.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={openCreateModal}>
          <Plus className="mr-2 h-4 w-4" /> Thêm tài xế
        </Button>
      </div>

      <div className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <Input placeholder="Tìm tên hoặc số bằng lái..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading && <div className="col-span-3 text-center py-10 text-slate-500">Đang tải dữ liệu...</div>}
        {!loading && filteredDrivers.map((d) => (
          <Card key={d.id} className="hover:shadow-md transition cursor-pointer" onClick={() => openEditModal(d)}>
            <CardContent className="p-6 flex items-start space-x-4">
              <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 shrink-0 border border-slate-200 overflow-hidden">
                {d.licenseImage ? (
                  <img src={d.licenseImage} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={32} />
                )}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">
                    {d.user.name} <br/>
                    <span className="text-sm font-normal text-slate-500">({d.user.phone})</span>
                    {d.user.staffCode && <span className="ml-2 text-xs font-semibold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Mã: {d.user.staffCode}</span>}
                  </h3>
                </div>
                <div className="flex items-center text-sm text-slate-500 mt-1">
                  Phòng ban: <span className="font-medium text-slate-700 ml-1">{d.user.department || 'Chưa xác định'}</span>
                </div>
                <div className="flex items-center text-sm text-slate-600 mt-2">
                  <FileBadge className="h-4 w-4 mr-2 text-slate-400 shrink-0" /> 
                  Bằng {d.licenseClass} {d.experienceYear ? `• KN: ${d.experienceYear} năm` : ''}
                </div>
                <div className="text-sm text-slate-500">
                  Hết hạn GPLX: <span className="font-medium text-slate-700">{formatDate(d.licenseExpiry)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-slate-800">{modalMode === 'CREATE' ? 'Thêm Tài Xế Mới' : 'Cập Nhật Thông Tin Tài Xế'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tên tài xế <span className="text-red-500">*</span></Label>
                  <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Số danh bộ (Mã NV)</Label>
                  <Input value={formData.staffCode} onChange={e => setFormData({...formData, staffCode: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Số điện thoại</Label>
                  <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Phòng ban</Label>
                  <select 
                    className="w-full h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                    value={formData.department}
                    onChange={e => setFormData({...formData, department: e.target.value})}
                  >
                    <option value="">-- Chọn phòng ban --</option>
                    {departments.map((d: any) => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
                {modalMode === 'CREATE' ? (
                  <div className="space-y-2">
                    <Label>Email (Dùng đăng nhập)</Label>
                    <Input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="Tự sinh nếu rỗng" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" value={formData.email} disabled className="bg-slate-50 text-slate-500" />
                  </div>
                )}
              </div>

              <div className="h-px bg-slate-100 my-4" />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Số GPLX <span className="text-red-500">*</span></Label>
                  <Input value={formData.licenseNumber} onChange={e => setFormData({...formData, licenseNumber: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Hạng Bằng</Label>
                  <select 
                    className="w-full h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    value={formData.licenseClass}
                    onChange={e => setFormData({...formData, licenseClass: e.target.value})}
                  >
                    <option value="B2">Bằng B2</option>
                    <option value="C">Bằng C</option>
                    <option value="D">Bằng D</option>
                    <option value="E">Bằng E</option>
                  </select>
                </div>
                <div className="space-y-2 relative">
                  <Label>Ngày hết hạn GPLX</Label>
                  <DatePicker
                    selected={formData.licenseExpiry}
                    onChange={(date: Date | null) => setFormData({...formData, licenseExpiry: date})}
                    dateFormat="dd/MM/yyyy"
                    placeholderText="DD/MM/YYYY"
                    customInput={<Input className="w-full" />}
                    wrapperClassName="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Năm kinh nghiệm</Label>
                  <Input type="number" value={formData.experienceYear} onChange={e => setFormData({...formData, experienceYear: e.target.value})} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Ảnh chân dung / GPLX</Label>
                  <Input type="file" accept="image/*" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    
                    const fd = new FormData();
                    fd.append('file', file);
                    
                    try {
                      // Note: UploadController is not prefixed by /api if it's excluded, but since setGlobalPrefix('api') was added, it is /api/upload
                      const res = await apiFetch('/api/upload', {
                        method: 'POST',
                        body: fd
                      });
                      if (res.ok) {
                        const data = await res.json();
                        setFormData({...formData, licenseImage: data.url});
                      } else {
                        alert("Lỗi upload ảnh");
                      }
                    } catch (err) {
                      alert("Không thể kết nối đến server upload");
                    }
                  }} />
                  {formData.licenseImage && (
                    <div className="mt-2">
                      <img src={formData.licenseImage} alt="Preview" className="h-24 w-auto object-cover rounded border border-slate-200 shadow-sm" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t bg-slate-50 flex justify-end space-x-3 mt-auto">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Hủy bỏ</Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSave}>Lưu thông tin</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
