"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Search, Car, Settings, Users, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiFetch } from '@/lib/api';

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'CREATE'|'EDIT'>('CREATE');
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    plateNumber: '',
    brand: '',
    model: '',
    type: 'SUV',
    capacity: '',
    fuelRate: '',
    requiredLicense: 'B',
    image: ''
  });

  const fetchVehicles = async () => {
    try {
      const res = await apiFetch('/api/vehicles');
      if (res.ok) {
        const data = await res.json();
        setVehicles(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const openCreateModal = () => {
    setModalMode('CREATE');
    setFormData({ plateNumber: '', brand: '', model: '', type: 'SUV', capacity: '', fuelRate: '', requiredLicense: 'B', image: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (vehicle: any) => {
    setModalMode('EDIT');
    setEditingId(vehicle.id);
    setFormData({
      plateNumber: vehicle.plateNumber,
      brand: vehicle.brand,
      model: vehicle.model,
      type: vehicle.type,
      capacity: vehicle.capacity?.toString() || '',
      fuelRate: vehicle.fuelRate?.toString() || '',
      requiredLicense: vehicle.requiredLicense || 'B',
      image: vehicle.image || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    const isEdit = modalMode === 'EDIT';
    const url = isEdit ? `/api/vehicles/${editingId}` : '/api/vehicles';
    const method = isEdit ? 'PATCH' : 'POST';

    try {
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          capacity: parseInt(formData.capacity) || 0,
          fuelRate: parseFloat(formData.fuelRate) || 0
        })
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchVehicles();
      } else {
        alert("Có lỗi xảy ra khi lưu xe!");
      }
    } catch (e) {
      alert("Lỗi kết nối Server");
    }
  };

  const filteredVehicles = vehicles.filter(v => 
    v.plateNumber.toLowerCase().includes(search.toLowerCase()) || 
    v.brand.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-100 text-green-700';
      case 'ON_TRIP': return 'bg-blue-100 text-blue-700';
      case 'MAINTENANCE': return 'bg-orange-100 text-orange-700';
      case 'OUT_OF_SERVICE': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'SẴN SÀNG';
      case 'ON_TRIP': return 'ĐANG CHẠY';
      case 'MAINTENANCE': return 'BẢO DƯỠNG';
      case 'OUT_OF_SERVICE': return 'NGƯNG HĐ';
      default: return status;
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Danh mục Xe</h1>
          <p className="text-slate-500 mt-1">Quản lý phương tiện và theo dõi trạng thái.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={openCreateModal}>
          <Plus className="mr-2 h-4 w-4" /> Thêm xe mới
        </Button>
      </div>

      <div className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <Input placeholder="Tìm biển số, hãng xe..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading && <div className="col-span-3 text-center py-10 text-slate-500">Đang tải dữ liệu...</div>}
        {!loading && filteredVehicles.map((v) => (
          <Card key={v.id} className="hover:shadow-md transition cursor-pointer" onClick={() => openEditModal(v)}>
            <CardContent className="p-0">
              <div className="h-32 bg-slate-100 flex items-center justify-center border-b overflow-hidden relative">
                {v.image ? (
                  <img src={v.image} alt="vehicle" className="w-full h-full object-cover" />
                ) : (
                  <Car size={48} className="text-slate-300" />
                )}
                <span className={`absolute top-3 right-3 text-xs px-2 py-1 rounded-full font-bold shadow-sm ${getStatusColor(v.status)}`}>
                  {getStatusText(v.status)}
                </span>
                <span className="absolute bottom-3 right-3 text-[10px] px-2 py-0.5 rounded-sm font-bold bg-slate-800 text-white shadow-sm">
                  GPLX: {v.requiredLicense || 'B'}
                </span>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{v.plateNumber}</h3>
                    <p className="text-sm text-slate-500">{v.brand} {v.model}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
                  <div className="flex items-center"><Settings className="w-4 h-4 mr-2 text-slate-400"/> {v.type}</div>
                  <div className="flex items-center"><Users className="w-4 h-4 mr-2 text-slate-400"/> {v.capacity} chỗ</div>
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
              <h2 className="text-xl font-bold text-slate-800">{modalMode === 'CREATE' ? 'Thêm Xe Mới' : 'Cập Nhật Thông Tin Xe'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Biển số xe <span className="text-red-500">*</span></Label>
                  <Input value={formData.plateNumber} onChange={e => setFormData({...formData, plateNumber: e.target.value})} placeholder="VD: 51H-123.45" />
                </div>
                <div className="space-y-2">
                  <Label>Hãng xe</Label>
                  <Input value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} placeholder="Toyota, Ford..." />
                </div>
                <div className="space-y-2">
                  <Label>Mẫu xe (Model)</Label>
                  <Input value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})} placeholder="Innova, Everest..." />
                </div>
                <div className="space-y-2">
                  <Label>Loại xe</Label>
                  <select 
                    className="w-full h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value})}
                  >
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="MPV">MPV</option>
                    <option value="Bán tải">Bán tải</option>
                    <option value="Xe khách">Xe khách</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Số chỗ ngồi</Label>
                  <Input type="number" value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Mức tiêu hao (L/100km)</Label>
                  <Input type="number" step="0.1" value={formData.fuelRate} onChange={e => setFormData({...formData, fuelRate: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Yêu cầu GPLX tối thiểu <span className="text-red-500">*</span></Label>
                  <select 
                    className="w-full h-9 border border-input bg-transparent px-2.5 text-sm rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                    value={formData.requiredLicense}
                    onChange={e => setFormData({...formData, requiredLicense: e.target.value})}
                  >
                    <option value="B">Hạng B (≤ 8 chỗ, tải &lt; 3.5T)</option>
                    <option value="C1">Hạng C1 (Tải 3.5T - 7.5T)</option>
                    <option value="C">Hạng C (Tải &gt; 7.5T)</option>
                    <option value="D1">Hạng D1 (9 - 16 chỗ)</option>
                    <option value="D2">Hạng D2 (17 - 29 chỗ)</option>
                    <option value="D">Hạng D (&gt; 29 chỗ, giường nằm)</option>
                  </select>
                </div>
                
                <div className="space-y-2 col-span-2">
                  <Label>Hình ảnh xe</Label>
                  <Input type="file" accept="image/*" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    
                    const fd = new FormData();
                    fd.append('file', file);
                    
                    try {
                      const res = await apiFetch('/api/upload', {
                        method: 'POST',
                        body: fd
                      });
                      if (res.ok) {
                        const data = await res.json();
                        setFormData({...formData, image: data.url});
                      } else {
                        alert("Lỗi upload ảnh");
                      }
                    } catch (err) {
                      alert("Không thể kết nối đến server upload");
                    }
                  }} />
                  {formData.image && (
                    <div className="mt-2">
                      <img src={formData.image} alt="Preview" className="h-32 w-auto object-cover rounded border border-slate-200 shadow-sm" />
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
