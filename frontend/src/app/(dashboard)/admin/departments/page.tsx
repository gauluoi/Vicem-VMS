"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Building2, Users, UserCog, Check, X, Loader2, FileSpreadsheet, Edit3, Trash2, AlertTriangle, ShieldOff, Hash } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Department {
  id: number;
  name: string;
  code: string | null;
}

export default function DepartmentManagementPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptCode, setNewDeptCode] = useState('');

  // Import Excel
  const [importedDepts, setImportedDepts] = useState<string[]>([]);
  const [showImportPreview, setShowImportPreview] = useState(false);

  // Edit dept
  const [editingDept, setEditingDept] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');

  // Assign Manager
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [deptEmployees, setDeptEmployees] = useState<any[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  const fetchDepartments = async () => {
    try {
      const res = await apiFetch('/api/departments');
      if (res.ok) setDepartments(await res.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchDepartments(); }, []);

  const handleAddDept = async () => {
    if (!newDeptName.trim()) return;
    if (newDeptCode && newDeptCode.trim().length > 3) {
      alert('Mã phòng ban tối đa 3 ký tự!'); return;
    }
    try {
      const res = await apiFetch('/api/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newDeptName.trim(), code: newDeptCode.trim().toUpperCase() || undefined })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'already_exists') { alert('Phòng ban đã tồn tại!'); return; }
        setNewDeptName('');
        setNewDeptCode('');
        fetchDepartments();
      } else {
        const err = await res.json();
        alert(err.message || 'Lỗi khi tạo phòng ban');
      }
    } catch (e) { alert("Lỗi kết nối"); }
  };

  // === SỬA phòng ban ===
  const handleStartEdit = (dept: Department, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingDept(dept.name);
    setEditName(dept.name);
    setEditCode(dept.code || '');
  };

  const handleSaveEdit = async () => {
    if (!editingDept || !editName.trim()) {
      setEditingDept(null);
      return;
    }
    if (editCode && editCode.trim().length > 3) {
      alert('Mã phòng ban tối đa 3 ký tự!'); return;
    }
    try {
      const res = await apiFetch('/api/departments/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldName: editingDept, newName: editName.trim(), code: editCode.trim().toUpperCase() || undefined })
      });
      if (res.ok) {
        if (selectedDept === editingDept) setSelectedDept(editName.trim());
        setEditingDept(null);
        fetchDepartments();
      } else {
        const err = await res.json();
        alert(err.message || 'Lỗi khi đổi tên');
      }
    } catch (e) { alert("Lỗi kết nối"); }
  };

  // === XÓA phòng ban ===
  const handleDeleteDept = async (dept: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const checkRes = await apiFetch('/api/departments/check-employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: dept })
      });
      if (!checkRes.ok) return;
      const { employeeCount } = await checkRes.json();

      let confirmMsg = `Bạn có chắc muốn xóa phòng ban "${dept}"?`;
      if (employeeCount > 0) {
        confirmMsg = `⚠️ CẢNH BÁO: Phòng ban "${dept}" hiện có ${employeeCount} nhân viên.\n\nNếu xóa:\n• Tất cả nhân viên sẽ bị gỡ khỏi phòng ban\n• Quản lý đơn vị sẽ bị hạ quyền về Nhân viên\n\nBạn có chắc muốn tiếp tục?`;
      }
      if (!confirm(confirmMsg)) return;

      const res = await apiFetch('/api/departments/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: dept })
      });
      if (res.ok) {
        if (selectedDept === dept) { setSelectedDept(null); setDeptEmployees([]); }
        fetchDepartments();
      }
    } catch (e) { alert("Lỗi kết nối"); }
  };

  // === Import Excel ===
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await apiFetch('/api/departments/import-excel', {
        method: 'POST', body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setImportedDepts(data.departments);
        setShowImportPreview(true);
      }
    } catch (e) { alert("Lỗi đọc file Excel"); }
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    try {
      const res = await apiFetch('/api/departments/save-imported', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ departments: importedDepts })
      });
      if (res.ok) {
        const data = await res.json();
        setShowImportPreview(false);
        setImportedDepts([]);
        fetchDepartments();
        alert(`Import hoàn tất: ${data.imported} mới, ${data.skipped} đã tồn tại.`);
      }
    } catch (e) { alert("Lỗi"); }
  };

  // === Nhân viên theo phòng ban ===
  const handleSelectDept = async (dept: string) => {
    setSelectedDept(dept);
    setLoadingEmployees(true);
    try {
      const res = await apiFetch(`/api/departments/employees/${encodeURIComponent(dept)}`);
      if (res.ok) setDeptEmployees(await res.json());
    } catch (e) { console.error(e); }
    setLoadingEmployees(false);
  };

  const handleAssignManager = async (userId: number) => {
    if (!selectedDept) return;
    if (!confirm(`Gán người này làm Quản lý đơn vị "${selectedDept}"?\n\nNgười này sẽ có quyền phê duyệt booking của nhân viên trong phòng ban.`)) return;
    try {
      const res = await apiFetch('/api/departments/assign-manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, department: selectedDept })
      });
      if (res.ok) handleSelectDept(selectedDept);
    } catch (e) { alert("Lỗi"); }
  };

  const handleRevokeManager = async (userId: number) => {
    if (!confirm('Hủy quyền Quản lý đơn vị?\n\nNgười này sẽ trở về vai trò Nhân viên.')) return;
    try {
      const res = await apiFetch('/api/departments/revoke-manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      if (res.ok && selectedDept) handleSelectDept(selectedDept);
    } catch (e) { alert("Lỗi"); }
  };

  if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin w-10 h-10 mx-auto text-blue-500" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Quản lý Phòng ban</h1>
        <p className="text-slate-500 mt-1">Khai báo phòng ban, mã phòng ban (3 ký tự), import từ Excel, chỉ định quản lý đơn vị.</p>
      </div>

      {/* Add + Import Row */}
      <Card className="shadow-sm">
        <CardContent className="p-5 flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex gap-2">
            <Input value={newDeptCode} onChange={e => setNewDeptCode(e.target.value.toUpperCase().slice(0, 3))} placeholder="Mã (VD: CNT)" className="w-24 font-mono text-center uppercase tracking-widest"
              maxLength={3} />
            <Input value={newDeptName} onChange={e => setNewDeptName(e.target.value)} placeholder="Nhập tên phòng ban mới..." className="flex-1"
              onKeyDown={e => { if (e.key === 'Enter') handleAddDept(); }} />
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddDept}>
              <Plus className="mr-1 h-4 w-4" /> Thêm
            </Button>
          </div>
          <label className="cursor-pointer">
            <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" />
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-green-300 text-green-700 hover:bg-green-50 transition font-medium text-sm h-9">
              <FileSpreadsheet className="w-4 h-4" /> Import Excel
            </div>
          </label>
        </CardContent>
      </Card>

      {/* Import Preview */}
      {showImportPreview && (
        <Card className="border-l-4 border-l-green-500 shadow-sm">
          <CardContent className="p-5">
            <h3 className="font-bold text-green-800 mb-3 flex items-center">
              <FileSpreadsheet className="w-5 h-5 mr-2" /> Phòng ban tìm thấy ({importedDepts.length})
            </h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {importedDepts.map((d, i) => (
                <span key={i} className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full font-medium">{d}</span>
              ))}
            </div>
            {importedDepts.length === 0 && (
              <p className="text-sm text-slate-500">Không tìm thấy cột "Phòng ban" / "Department" / "Đơn vị". Kiểm tra header file Excel.</p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowImportPreview(false)}>Hủy</Button>
              {importedDepts.length > 0 && (
                <Button className="bg-green-600 hover:bg-green-700" onClick={handleConfirmImport}>
                  <Check className="mr-1 h-4 w-4" /> Xác nhận Import
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department List */}
        <Card className="shadow-sm">
          <CardContent className="p-5">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center"><Building2 className="w-5 h-5 mr-2 text-blue-600" /> Danh sách Phòng ban ({departments.length})</h2>
            {departments.length === 0 && <p className="text-slate-500 text-sm text-center py-4">Chưa có phòng ban nào.</p>}
            <div className="space-y-2">
              {departments.map((dept) => (
                <div key={dept.id} className={`rounded-lg border transition ${selectedDept === dept.name ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                  {editingDept === dept.name ? (
                    /* Editing mode */
                    <div className="flex items-center gap-2 px-4 py-3">
                      <Input value={editCode} onChange={e => setEditCode(e.target.value.toUpperCase().slice(0, 3))} className="w-20 h-8 text-sm font-mono text-center uppercase tracking-widest"
                        placeholder="Mã" maxLength={3} />
                      <Input value={editName} onChange={e => setEditName(e.target.value)} className="flex-1 h-8 text-sm"
                        onKeyDown={e => { if (e.key === 'Enter') handleSaveEdit(); if (e.key === 'Escape') setEditingDept(null); }}
                        autoFocus />
                      <Button size="sm" className="h-8 bg-green-600 hover:bg-green-700 px-2" onClick={handleSaveEdit}><Check className="w-4 h-4" /></Button>
                      <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => setEditingDept(null)}><X className="w-4 h-4" /></Button>
                    </div>
                  ) : (
                    /* Display mode */
                    <div onClick={() => handleSelectDept(dept.name)} className="w-full text-left px-4 py-3 flex justify-between items-center cursor-pointer">
                      <div className="flex items-center">
                        <Building2 className={`w-4 h-4 mr-3 ${selectedDept === dept.name ? 'text-blue-600' : 'text-slate-400'}`} />
                        {dept.code && (
                          <span className="bg-indigo-100 text-indigo-700 text-[11px] font-mono font-bold px-1.5 py-0.5 rounded mr-2 tracking-wider">{dept.code}</span>
                        )}
                        <span className="font-medium text-slate-800">{dept.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={(e) => handleStartEdit(dept, e)} className="p-1.5 rounded hover:bg-slate-200 text-slate-400 hover:text-blue-600 transition" title="Sửa">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={(e) => handleDeleteDept(dept.name, e)} className="p-1.5 rounded hover:bg-red-100 text-slate-400 hover:text-red-600 transition" title="Xóa">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Employee List per Department */}
        <Card className="shadow-sm">
          <CardContent className="p-5">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2 text-green-600" />
              {selectedDept ? `Nhân viên — ${selectedDept}` : 'Chọn phòng ban để xem'}
            </h2>

            {!selectedDept && (
              <p className="text-slate-500 text-sm text-center py-8">← Chọn 1 phòng ban bên trái để xem danh sách và chỉ định Quản lý.</p>
            )}

            {loadingEmployees && <div className="text-center py-6"><Loader2 className="animate-spin w-6 h-6 mx-auto text-blue-500" /></div>}

            {selectedDept && !loadingEmployees && deptEmployees.length === 0 && (
              <p className="text-slate-500 text-sm text-center py-6">Chưa có nhân viên nào trong phòng ban này.</p>
            )}

            {selectedDept && !loadingEmployees && (
              <div className="space-y-2">
                {deptEmployees.map(emp => {
                  const isManager = emp.role === 'MANAGER';
                  return (
                    <div key={emp.id} className={`flex justify-between items-center p-3 rounded-lg border ${isManager ? 'bg-blue-50 border-blue-200' : 'border-slate-200'}`}>
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isManager ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                          {emp.name?.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-sm text-slate-800">{emp.name}</span>
                            {isManager && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">QUẢN LÝ</span>}
                          </div>
                          <span className="text-xs text-slate-500">{emp.email}{emp.staffCode ? ` • ${emp.staffCode}` : ''}</span>
                          {isManager && <p className="text-xs text-blue-600 mt-0.5">Có quyền phê duyệt booking đơn vị</p>}
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        {isManager ? (
                          <Button size="sm" variant="outline" className="text-red-500 border-red-200 hover:bg-red-50 text-xs" onClick={() => handleRevokeManager(emp.id)}>
                            <ShieldOff className="w-3 h-3 mr-1" /> Hủy QL
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50 text-xs" onClick={() => handleAssignManager(emp.id)}>
                            <UserCog className="w-3 h-3 mr-1" /> Gán QL
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
