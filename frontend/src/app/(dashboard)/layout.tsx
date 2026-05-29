"use client";
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { Loader2 } from 'lucide-react';

// Quyền truy cập trang theo role
const ROLE_ROUTES: Record<string, string[]> = {
  EMPLOYEE: ['/dashboard', '/employee'],
  MANAGER: ['/dashboard', '/employee', '/manager'],
  DISPATCHER: ['/dashboard', '/employee', '/dispatcher', '/admin/driver-schedules'],
  DRIVER: ['/dashboard', '/driver'],
  ADMIN: [], // Admin truy cập tất cả
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
        return;
      }

      // Kiểm tra quyền truy cập (Role-Based Access Control)
      if (user.role !== 'ADMIN') {
        const allowedRoutes = ROLE_ROUTES[user.role] || [];
        const isAllowed = allowedRoutes.some(route => pathname.startsWith(route));
        
        if (!isAllowed) {
          router.replace('/dashboard');
        }
      }
    }
  }, [user, loading, router, pathname]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin w-10 h-10 text-blue-500" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar - ẩn trên mobile */}
      <div className="hidden md:block">
        <Sidebar />
      </div>
      
      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
