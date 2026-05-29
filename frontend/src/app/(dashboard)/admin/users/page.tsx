"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Edit3, Trash2, X, Loader2, Shield, UserCog } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const ROLE_OPTIONS = [
  { value: 'EMPLOYEE', label: 'Nhân viên', desc: 'Đặt xe, xem lịch sử' },
  { value: 'MANAGER', label: 'Quản lý đơn vị', desc: 'Phê duyệt booking' },
  { value: 'DISPATCHER', label: 'Điều phối viên', desc: 'Phân công xe & tài xế' },
  { value: 'DRIVER', label: 'Tài xế', desc: 'Nhận chuyến, khai báo ODO & chi phí' },
  { value: 'ADMIN', label: 'Quản trị hệ thống', desc: 'Toàn quyền' },
];

const ROLE_COLORS: Record<string, string> = {
  'ADMIN': 'bg-red-100 text-red-700',
  'MANAGER': 'bg-blue-100 text-blue-700',
  'DISPATCHER': 'bg-green-100 text-green-700',
  'DRIVER': 'bg-orange-100 text-orange-700',
  'EMPLOYEE': 'bg-slate-100 text-slate-700',
};

export default function UserManagementPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    email: '', password: '', name: '', phone: '', department: '', role: 'EMPLOYEE', staffCode: ''
  });
  const [departments, setDepartments] = useState<string[]>([]);

  const fetchUsers = async () => {
    try {
      const res = await apiFetch('/api/users');
      if (res.ok) setUsers(await res.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
    apiFetch('/api/departments').then(r => r.ok ? r.json() : []).then(setDepartments).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditingUser(null);
    setFormData({ email: '', password: '', name: '', phone: '', department: '', role: 'EMPLOYEE', staffCode: '' });
    setIsModalOpen(true);
  };

  const openEdit = (u: any) => {
    setEditingUser(u);
    setFormData({
      email: u.email, password: '', name: u.name, phone: u.phone || '',
      department: u.department || '', role: u.role, staffCode: u.staffCode || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.email) { alert('Vui lòng nhập tên và email'); return; }
    if (!editingUser && !formData.password) { alert('Vui lòng nhập mật khẩu'); return; }
    try {
      const isEdit = !!editingUser;
      const url = isEdit ? `/api/users/${editingUser.id}` : '/api/users';
      const method = isEdit ? 'PATCH' : 'POST';
      const body: any = { ...formData };
      if (isEdit && !body.password) delete body.password;
      // email có thể sửa

      const res = await apiFetch(url, {
        method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchUsers();
      } else {
        const err = await res.json();
        alert(err.message || 'Lỗi khi lưu');
      }
    } catch (e) { alert("Lỗi kết nối"); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc muốn xóa người dùng này?')) return;
    try {
      const res = await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
      if (res.ok) fetchUsers();
    } catch (e) { alert("Lỗi"); }
  };

  const formatDate = (d: string) => {
    const dt = new Date(d);
    return `${dt.getDate().toString().padStart(2, '0')}/${(dt.getMonth() + 1).toString().padStart(2, '0')}/${dt.getFullYear()}`;
  };

  if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin w-10 h-10 mx-auto text-blue-500" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Quản lý Người dùng</h1>
          <p className="text-slate-500 mt-1">Tạo tài khoản, phân nhóm và phân quyền người dùng hệ thống.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> Tạo người dùng
        </Button>
      </div>

      {/* Role Legend */}
      <div className="flex flex-wrap gap-2">
        {ROLE_OPTIONS.map(r => (
          <div key={r.value} className={`text-xs px-3 py-1.5 rounded-full font-semibold ${ROLE_COLORS[r.value]}`}>
            {r.label}: {r.desc}
          </div>
        ))}
      </div>

      {/* User List */}
      <div className="space-y-3">
        {users.length === 0 && (
          <div className="text-center py-10 bg-white rounded-lg border text-slate-500">Chưa có người dùng nào.</div>
        )}
        {users.map(u => (
          <Card key={u.id} className="shadow-sm hover:shadow-md transition">
            <CardContent className="p-5 flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 shrink-0">
                  {u.name?.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900">{u.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${ROLE_COLORS[u.role]}`}>
                      {ROLE_OPTIONS.find(r => r.value === u.role)?.label || u.role}
                    </span>
                  </div>
                  <div className="text-sm text-slate-500 space-x-3">
                    <span>{u.email}</span>
                    {u.phone && <span>• {u.phone}</span>}
                    {u.department && <span>• {u.department}</span>}
                    {u.staffCode && <span>• Mã NV: {u.staffCode}</span>}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">Ngày tạo: {formatDate(u.createdAt)}</div>
                </div>
              </div>
              <div className="flex space-x-2 shrink-0">
                <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => openEdit(u)}>
                  <Edit3 className="w-4 h-4 mr-1" /> Sửa
                </Button>
                <Button variant="outline" size="sm" className="text-red-500 border-red-200 hover:bg-red-50" onClick={() => handleDelete(u.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-slate-800">{editingUser ? 'Chỉnh sửa Người dùng' : 'Tạo Người dùng Mới'}</h2>
              <button onClick={() => setIsModalOpen(false)}><X className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Họ tên <span className="text-red-500">*</span></Label>
                  <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Nguyễn Văn A" />
                </div>
                <div className="space-y-2">
                  <Label>Email <span className="text-red-500">*</span></Label>
                  <Input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="email@vicemhatien.com" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{editingUser ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu *'}</Label>
                  <Input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="••••••••" />
                </div>
                <div className="space-y-2">
                  <Label>Số điện thoại</Label>
                  <Input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="0909xxx" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phòng ban</Label>
                  <select className="w-full h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })}>
                    <option value="">-- Chọn phòng ban --</option>
                    {departments.map((d: any, idx: number) => <option key={typeof d === 'string' ? d : d.id || idx} value={typeof d === 'string' ? d : d.name}>{typeof d === 'string' ? d : d.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Mã nhân viên</Label>
                  <Input value={formData.staffCode} onChange={e => setFormData({ ...formData, staffCode: e.target.value })} placeholder="NV001" />
                </div>
              </div>

              {/* Role Selection */}
              <div className="space-y-2">
                <Label className="flex items-center"><Shield className="w-4 h-4 mr-1 text-blue-600" /> Nhóm quyền <span className="text-red-500 ml-1">*</span></Label>
                <div className="grid grid-cols-1 gap-2">
                  {ROLE_OPTIONS.map(r => (
                    <label key={r.value} className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition ${formData.role === r.value ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input type="radio" name="role" value={r.value} checked={formData.role === r.value} onChange={e => setFormData({ ...formData, role: e.target.value })} className="mr-3 accent-blue-600" />
                      <div>
                        <span className="font-semibold text-sm text-slate-800">{r.label}</span>
                        <span className="text-xs text-slate-500 ml-2">{r.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-6 border-t bg-slate-50 flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Hủy</Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSave}>
                {editingUser ? 'Cập nhật' : 'Tạo mới'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
