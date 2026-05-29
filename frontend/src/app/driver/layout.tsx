import { Car, Map, UserCircle } from 'lucide-react';
import Link from 'next/link';

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen bg-slate-100 max-w-md mx-auto shadow-2xl relative overflow-hidden sm:border-x sm:border-slate-300">
      {/* Top Header */}
      <header className="bg-blue-600 text-white p-4 shadow-md z-10 flex justify-between items-center">
        <div className="font-bold text-lg">Vicem VMS Tài xế</div>
        <div className="flex items-center space-x-2">
          <span className="text-sm">Bác Tài: C</span>
          <UserCircle size={24} />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 left-0 right-0 bg-white border-t flex justify-around p-3 pb-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-10">
        <Link href="/driver" className="flex flex-col items-center text-blue-600">
          <Car size={24} />
          <span className="text-xs mt-1 font-medium">Chuyến Đi</span>
        </Link>
        <Link href="#" className="flex flex-col items-center text-slate-400">
          <Map size={24} />
          <span className="text-xs mt-1 font-medium">Bản Đồ</span>
        </Link>
        <Link href="#" className="flex flex-col items-center text-slate-400">
          <UserCircle size={24} />
          <span className="text-xs mt-1 font-medium">Cá Nhân</span>
        </Link>
      </nav>
    </div>
  );
}
