"use client";
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Home, Car, History, ClipboardCheck, Calendar, CalendarOff, Users, Settings, Wrench, Truck, LayoutDashboard, LogOut, Shield, UserCog, Building2, BarChart3 } from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const role = user?.role || 'EMPLOYEE';

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Phân quyền menu theo nhóm
  const canBooking = ['EMPLOYEE', 'MANAGER', 'DISPATCHER', 'ADMIN'].includes(role);
  const canApprove = ['MANAGER', 'ADMIN'].includes(role);
  const canDispatch = ['DISPATCHER', 'ADMIN'].includes(role);
  const canDrive = ['DRIVER', 'ADMIN'].includes(role);
  const canAdmin = ['ADMIN'].includes(role);

  const ROLE_LABELS: Record<string, string> = {
    'ADMIN': 'Quản trị viên',
    'MANAGER': 'Quản lý đơn vị',
    'DISPATCHER': 'Điều phối viên',
    'DRIVER': 'Tài xế',
    'EMPLOYEE': 'Nhân viên'
  };

  return (
    <div className="flex flex-col w-64 h-screen bg-slate-900 text-white p-4">
      <div className="flex justify-center mb-6 mt-2">
        <img src="/logo.png" alt="Vicem Hà Tiên Logo" className="h-[86px] w-auto object-contain bg-white rounded-xl p-3" />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        <Link href="/dashboard" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
          <LayoutDashboard size={20} /> <span>Tổng quan</span>
        </Link>

        {canBooking && (
          <>
            <div className="text-xs uppercase text-slate-400 font-semibold mb-1 mt-4 px-2">Nhân viên</div>
            <Link href="/employee/book-vehicle" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <Car size={20} /> <span>Đặt Xe Mới</span>
            </Link>
            <Link href="/employee/history" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <History size={20} /> <span>Lịch sử đặt xe</span>
            </Link>
          </>
        )}

        {canApprove && (
          <>
            <div className="text-xs uppercase text-slate-400 font-semibold mb-1 mt-4 px-2">Quản lý</div>
            <Link href="/manager/approvals" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <ClipboardCheck size={20} /> <span>Duyệt yêu cầu</span>
            </Link>
          </>
        )}

        {canDispatch && (
          <>
            <div className="text-xs uppercase text-slate-400 font-semibold mb-1 mt-4 px-2">Điều phối</div>
            <Link href="/dispatcher/calendar" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <Calendar size={20} /> <span>Lịch Điều Xe</span>
            </Link>
            <Link href="/admin/driver-schedules" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <CalendarOff size={20} /> <span>Duyệt lịch nghỉ TX</span>
            </Link>
          </>
        )}

        {canDrive && (
          <>
            <div className="text-xs uppercase text-slate-400 font-semibold mb-1 mt-4 px-2">Tài xế</div>
            <Link href="/driver/trips" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <Truck size={20} /> <span>Lịch trình của tôi</span>
            </Link>
            <Link href="/driver/schedule" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <Calendar size={20} /> <span>Lịch nghỉ & Bảo dưỡng</span>
            </Link>
          </>
        )}

        {canAdmin && (
          <>
            <div className="text-xs uppercase text-slate-400 font-semibold mb-1 mt-4 px-2">Hệ thống</div>
            <Link href="/admin/vehicles" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <Settings size={20} /> <span>Quản lý Phương tiện</span>
            </Link>
            <Link href="/admin/drivers" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <Users size={20} /> <span>Quản lý tài xế</span>
            </Link>
            <Link href="/admin/maintenance" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <Wrench size={20} /> <span>Bảo dưỡng & Giấy tờ</span>
            </Link>
            <Link href="/admin/users" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <UserCog size={20} /> <span>Quản lý người dùng</span>
            </Link>
            <Link href="/admin/departments" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <Building2 size={20} /> <span>Quản lý Phòng ban</span>
            </Link>
            <Link href="/admin/reports" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition">
              <BarChart3 size={20} /> <span>Báo cáo & Phân tích</span>
            </Link>
            <Link href="/admin/history" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-800 transition text-blue-300">
              <History size={20} /> <span>Lịch sử tổng quát</span>
            </Link>
          </>
        )}
      </nav>

      <div className="mt-auto border-t border-slate-700 pt-4 pb-2 px-1 space-y-3">
        <div className="flex items-center space-x-3 px-2">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex justify-center items-center font-bold text-sm shrink-0">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-sm truncate">{user?.name || 'Chưa đăng nhập'}</div>
            <div className="text-xs text-slate-400">{ROLE_LABELS[role] || role}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="flex items-center space-x-2 w-full px-3 py-2.5 rounded-md hover:bg-red-900/50 text-red-300 hover:text-red-200 transition text-sm">
          <LogOut size={16} /> <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );
}
