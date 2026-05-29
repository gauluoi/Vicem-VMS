"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CalendarDays, Car, User, Clock, Users, XCircle, FileText, Building2, Info } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export default function DispatcherCalendarPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // States cho Phân bổ
  const [viewMode, setViewMode] = useState<'LIST'|'CALENDAR'>('LIST');
  const [assigningId, setAssigningId] = useState<number | null>(null);
  const [resources, setResources] = useState<{ vehicles: any[], drivers: any[] }>({ vehicles: [], drivers: [] });
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedDriver, setSelectedDriver] = useState('');

  // States cho Hủy
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  // Logic Hạng Bằng Lái
  const licenseHierarchy: Record<string, number> = { 'B': 1, 'C1': 2, 'C': 3, 'D1': 4, 'D2': 5, 'D': 6 };
  
  const selectedVehicleObj = resources.vehicles.find(v => v.id.toString() === selectedVehicle);
  const selectedDriverObj = resources.drivers.find(d => d.id.toString() === selectedDriver);
  
  const isLicenseValid = () => {
    if (!selectedVehicleObj || !selectedDriverObj) return true;
    const req = selectedVehicleObj.requiredLicense || 'B';
    const drv = selectedDriverObj.licenseClass || 'B';
    return (licenseHierarchy[drv] || 0) >= (licenseHierarchy[req] || 0);
  };

  const fetchBookings = async () => {
    try {
      const res = await apiFetch('/api/dispatch/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const fetchResources = async (bookingId?: number) => {
    try {
      const url = bookingId ? `/api/dispatch/resources?bookingId=${bookingId}` : '/api/dispatch/resources';
      const res = await apiFetch(url);
      if (res.ok) {
        const data = await res.json();
        setResources(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const openAssignPanel = (id: number) => {
    setAssigningId(id);
    setSelectedVehicle('');
    setSelectedDriver('');
    setCancelingId(null);
    fetchResources(id);
  };

  const confirmAssign = async (id: number) => {
    if (!selectedVehicle || !selectedDriver) {
      alert("Vui lòng chọn cả Xe và Tài xế!");
      return;
    }
    if (!isLicenseValid()) {
      alert("Hạng bằng lái của tài xế không đủ điều kiện cho phương tiện này!");
      return;
    }
    try {
      const res = await apiFetch(`/api/dispatch/assign/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleId: parseInt(selectedVehicle), driverId: parseInt(selectedDriver) })
      });
      if (res.ok) {
        setAssigningId(null);
        fetchBookings();
      }
    } catch (e) {
      alert("Lỗi kết nối");
    }
  };

  const confirmCancel = async (id: number) => {
    try {
      const res = await apiFetch(`/api/dispatch/cancel/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cancelReason })
      });
      if (res.ok) {
        setCancelingId(null);
        setCancelReason("");
        fetchBookings();
      }
    } catch (e) {
      alert("Lỗi kết nối");
    }
  };

  const handleRemoveAssignment = async (assignmentId: number) => {
    if (!confirm('Bạn có chắc muốn xóa phân bổ này?')) return;
    try {
      const res = await apiFetch(`/api/dispatch/remove-assignment/${assignmentId}`, {
        method: 'PATCH',
      });
      if (res.ok) fetchBookings();
    } catch (e) {
      alert("Lỗi kết nối");
    }
  };

  const getAllocatedCapacity = (assignments: any[]) => {
    if (!assignments || assignments.length === 0) return 0;
    return assignments.reduce((total: number, a: any) => total + (a.vehicle?.capacity || 0), 0);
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

  const getBookingsByDate = () => {
    const grouped: { [key: string]: any[] } = {};
    bookings.forEach(b => {
      const dt = new Date(b.departureTime);
      const date = `${dt.getDate().toString().padStart(2, '0')}/${(dt.getMonth() + 1).toString().padStart(2, '0')}/${dt.getFullYear()}`;
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(b);
    });
    return grouped;
  };

  const groupedBookings = getBookingsByDate();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Lịch Điều Xe (Dispatcher)</h1>
          <p className="text-slate-500 mt-1">Phân bổ xe và tài xế cho các phiếu đã được duyệt.</p>
        </div>
        <Button 
          className={viewMode === 'LIST' ? "bg-blue-600 hover:bg-blue-700" : "bg-slate-600 hover:bg-slate-700"}
          onClick={() => setViewMode(viewMode === 'LIST' ? 'CALENDAR' : 'LIST')}
        >
          <CalendarDays className="mr-2 h-4 w-4" /> {viewMode === 'LIST' ? 'Xem dạng Lịch' : 'Xem dạng Danh sách'}
        </Button>
      </div>

      {viewMode === 'CALENDAR' && (
        <div className="grid grid-cols-1 gap-6">
          {Object.keys(groupedBookings).length === 0 && !loading && (
            <div className="text-center py-10 text-slate-500 bg-white rounded-lg border">Chưa có lịch trình nào.</div>
          )}
          {Object.keys(groupedBookings).sort().map(date => (
            <div key={date} className="space-y-4">
              <h2 className="text-xl font-bold text-slate-800 bg-slate-100 p-3 rounded-lg border-l-4 border-slate-400">
                Lịch trình ngày: {date}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupedBookings[date].map(b => (
                  <Card key={b.id} className="shadow-sm border-t-4 border-t-blue-500 flex flex-col">
                    <CardContent className="p-4 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-md text-slate-900">{b.pickupLocation} &rarr; {b.destination}</span>
                      </div>
                      <div className="text-sm text-slate-600 mb-4 space-y-1 border-b border-slate-100 pb-3">
                        <div className="flex items-center"><Clock className="w-4 h-4 mr-2 text-slate-400 shrink-0" /> {`${new Date(b.departureTime).getHours().toString().padStart(2, '0')}:${new Date(b.departureTime).getMinutes().toString().padStart(2, '0')}`}</div>
                        <div className="flex items-center"><Users className="w-4 h-4 mr-2 text-slate-400 shrink-0" /> {b.passengers} người</div>
                        <div className="flex items-start"><Building2 className="w-4 h-4 mr-2 text-slate-400 shrink-0 mt-0.5" /> <span className="line-clamp-1">{b.requester?.department || 'Chưa rõ'}</span></div>
                        <div className="flex items-start"><FileText className="w-4 h-4 mr-2 text-slate-400 shrink-0 mt-0.5" /> <span className="line-clamp-1">{b.purpose}</span></div>
                        {b.specialRequest && (
                          <div className="flex items-start text-orange-600 bg-orange-50 p-1 rounded"><Info className="w-4 h-4 mr-2 shrink-0 mt-0.5" /> <span className="line-clamp-2 text-xs">{b.specialRequest}</span></div>
                        )}
                      </div>
                      <div className="mt-auto bg-slate-50 p-2 rounded text-xs space-y-1 border border-slate-100">
                        {(!b.assignments || b.assignments.length === 0) ? (
                          <div className="text-slate-500 italic">Chưa xếp xe</div>
                        ) : (
                          b.assignments.map((a: any) => (
                            <div key={a.id} className="border-b border-slate-200 pb-1 mb-1 last:border-0 last:pb-0 last:mb-0">
                              <div><span className="font-semibold text-slate-500">Xe:</span> {a.vehicle?.plateNumber} ({a.vehicle?.capacity} chỗ)</div>
                              <div><span className="font-semibold text-slate-500">TX:</span> {a.driver?.user?.name}</div>
                            </div>
                          ))
                        )}
                        {b.assignments?.length > 0 && (
                          <div className={`mt-1 font-semibold ${getAllocatedCapacity(b.assignments) >= b.passengers ? 'text-green-600' : 'text-orange-500'}`}>
                            Đã xếp: {getAllocatedCapacity(b.assignments)} / {b.passengers} chỗ
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'LIST' && (
        <div className="grid grid-cols-1 gap-4">
        {loading && <div className="text-center py-10 text-slate-500">Đang tải dữ liệu...</div>}
        
        {!loading && bookings.length === 0 && (
          <div className="text-center py-10 text-slate-500 bg-white rounded-lg border">Chưa có phiếu đặt xe nào cần xử lý.</div>
        )}

        {!loading && bookings.map(b => (
          <Card key={b.id} className={`border-l-4 shadow-sm ${
            b.status === 'APPROVED' ? 'border-l-blue-500' : 
            (b.status === 'ASSIGNED' || b.status === 'IN_PROGRESS') ? 'border-l-green-500' : 'border-l-gray-300'
          }`}>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-center">
                    <span className="font-bold text-lg text-slate-900 mr-2">{b.pickupLocation} &rarr; {b.destination}</span>
                    {b.status === 'APPROVED' && <span className="text-xs bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded-full uppercase">Cần phân bổ</span>}
                    {b.status === 'ASSIGNED' && <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-1 rounded-full uppercase">Đã phân bổ</span>}
                    {b.status === 'IN_PROGRESS' && <span className="text-xs bg-indigo-100 text-indigo-700 font-bold px-2 py-1 rounded-full uppercase">Đang di chuyển</span>}
                    {b.status === 'CANCELED' && <span className="text-xs bg-gray-100 text-gray-500 font-bold px-2 py-1 rounded-full uppercase">Đã hủy</span>}
                  </div>
                  
                  <div className="flex flex-col text-sm text-slate-600 space-y-2 mt-2">
                    <div className="flex items-center space-x-6">
                      <div className="flex items-center"><Clock className="w-4 h-4 mr-2 text-slate-400" /> {formatTime(b.departureTime)}</div>
                      <div className="flex items-center"><Users className="w-4 h-4 mr-2 text-slate-400" /> {b.passengers} người</div>
                      <div className="flex items-center"><Building2 className="w-4 h-4 mr-2 text-slate-400" /> {b.requester?.department || 'Chưa rõ phòng ban'}</div>
                    </div>
                    <div className="flex items-center"><FileText className="w-4 h-4 mr-2 text-slate-400" /> Mục đích: {b.purpose}</div>
                    {b.specialRequest && (
                      <div className="flex items-center text-orange-600 bg-orange-50 p-2 rounded w-fit border border-orange-100">
                        <Info className="w-4 h-4 mr-2" /> Lưu ý: {b.specialRequest}
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg flex flex-col space-y-2 min-w-[280px] border border-slate-100">
                  <div className="font-semibold text-slate-700 text-sm mb-1 border-b pb-1 border-slate-200">Danh sách phân bổ:</div>
                  {(!b.assignments || b.assignments.length === 0) ? (
                    <div className="text-sm text-slate-500 italic">Chưa phân bổ xe nào</div>
                  ) : (
                    b.assignments.map((a: any) => (
                      <div key={a.id} className="text-sm border border-slate-200 bg-white p-2 rounded shadow-sm relative group">
                        <div className="flex items-center">
                          <Car className="w-4 h-4 mr-2 text-slate-500 shrink-0" />
                          <span className="font-semibold text-slate-900">{a.vehicle?.plateNumber} ({a.vehicle?.capacity} chỗ)</span>
                        </div>
                        <div className="flex items-center mt-1">
                          <User className="w-4 h-4 mr-2 text-slate-500 shrink-0" />
                          <span className="text-slate-800">{a.driver?.user?.name}</span>
                        </div>
                        {b.status !== 'IN_PROGRESS' && b.status !== 'CANCELED' && (
                          <button onClick={() => handleRemoveAssignment(a.id)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 hidden group-hover:block bg-red-50 p-1 rounded">
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                  {b.assignments?.length > 0 && (
                    <div className={`text-sm font-semibold mt-2 ${getAllocatedCapacity(b.assignments) >= b.passengers ? 'text-green-600' : 'text-orange-500'}`}>
                      Tổng số chỗ đã xếp: {getAllocatedCapacity(b.assignments)} / {b.passengers} người
                      {getAllocatedCapacity(b.assignments) < b.passengers && <span className="ml-1">(Thiếu {b.passengers - getAllocatedCapacity(b.assignments)} chỗ)</span>}
                    </div>
                  )}

                  {b.status === 'CANCELED' && b.cancelReason && (
                    <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100">
                      <strong>Lý do hủy:</strong> {b.cancelReason}
                    </div>
                  )}
                </div>

                {assigningId === b.id ? (
                  <div className="mt-4 md:mt-0 md:ml-4 w-full md:w-80 space-y-3 bg-blue-50 p-4 rounded-lg border border-blue-100 shadow-sm">
                    <p className="text-sm font-semibold text-blue-800">Chọn nguồn lực phân bổ:</p>
                    <select className="w-full text-sm p-2 rounded border border-slate-300" value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)}>
                      <option value="">-- Chọn xe đang rảnh --</option>
                      {resources.vehicles.map(v => (
                        <option key={v.id} value={v.id}>{v.plateNumber} ({v.brand} - {v.capacity} chỗ - Yêu cầu bằng {v.requiredLicense || 'B'})</option>
                      ))}
                    </select>
                    <select className="w-full text-sm p-2 rounded border border-slate-300" value={selectedDriver} onChange={e => setSelectedDriver(e.target.value)}>
                      <option value="">-- Chọn tài xế --</option>
                      {resources.drivers.map(d => (
                        <option key={d.id} value={d.id}>{d.user?.name || 'N/A'} — Hạng {d.licenseClass}{d.user?.phone ? ` (${d.user.phone})` : ''}</option>
                      ))}
                    </select>
                    {selectedVehicle && selectedDriver && !isLicenseValid() && (
                      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-2 text-xs rounded shadow-sm">
                        ⚠️ Tài xế <b>{selectedDriverObj?.user?.name}</b> (Hạng {selectedDriverObj?.licenseClass}) không đủ điều kiện lái xe <b>{selectedVehicleObj?.plateNumber}</b> (Yêu cầu Hạng {selectedVehicleObj?.requiredLicense || 'B'}).
                      </div>
                    )}
                    <div className="flex space-x-2 justify-end pt-1">
                      <Button variant="ghost" size="sm" onClick={() => setAssigningId(null)}>Đóng</Button>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50" onClick={() => confirmAssign(b.id)} disabled={selectedVehicle && selectedDriver && !isLicenseValid()}>Thêm xe</Button>
                    </div>
                  </div>
                ) : cancelingId === b.id ? (
                  <div className="mt-4 md:mt-0 md:ml-4 w-full md:w-80 space-y-2 bg-red-50 p-4 rounded-lg border border-red-100 shadow-sm">
                    <p className="text-sm font-semibold text-red-700">Lý do hủy chuyến:</p>
                    <textarea 
                      className="w-full text-sm p-2 border border-red-200 rounded focus:outline-none focus:ring-2 focus:ring-red-400"
                      rows={2}
                      placeholder="Nhập lý do hủy (Bắt buộc)..."
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      autoFocus
                    />
                    <div className="flex space-x-2 justify-end">
                      <Button variant="ghost" size="sm" onClick={() => setCancelingId(null)}>Đóng</Button>
                      <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white" disabled={!cancelReason.trim()} onClick={() => confirmCancel(b.id)}>
                        Xác nhận Hủy
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex space-x-2">
                    {b.status !== 'IN_PROGRESS' && b.status !== 'CANCELED' && (
                      <Button 
                        variant="outline" 
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 border-red-200"
                        onClick={() => { setCancelingId(b.id); setAssigningId(null); setCancelReason(""); }}
                      >
                        <XCircle className="w-4 h-4 mr-1" /> Hủy chuyến
                      </Button>
                    )}
                    {b.status === 'APPROVED' && (
                      <Button className="bg-blue-600 hover:bg-blue-700 text-white w-full md:w-auto shadow-md" onClick={() => openAssignPanel(b.id)}>
                        Phân bổ ngay
                      </Button>
                    )}
                    {b.status === 'ASSIGNED' && (
                      <Button variant="outline" className="text-slate-600 w-full md:w-auto" onClick={() => openAssignPanel(b.id)}>
                        + Thêm xe
                      </Button>
                    )}
                  </div>
                )}
                
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      )}
    </div>
  );
}
