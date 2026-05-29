"use client";
import { useState, useEffect, useRef } from 'react';
import { Bell, Menu, Search, Loader2, MapPin, User, Car, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function Header() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Notifications state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notiOpen, setNotiOpen] = useState(false);
  const notiRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
      if (notiRef.current && !notiRef.current.contains(event.target as Node)) {
        setNotiOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const [notiRes, countRes] = await Promise.all([
        apiFetch(`/api/notifications/${user.id}`),
        apiFetch(`/api/notifications/${user.id}/unread-count`),
      ]);
      if (notiRes.ok) setNotifications(await notiRes.json());
      if (countRes.ok) {
        const data = await countRes.json();
        setUnreadCount(data.count || 0);
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkAllRead = async () => {
    if (!user) return;
    try {
      await apiFetch(`/api/notifications/${user.id}/read-all`, { method: 'PATCH' });
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (e) { console.error(e); }
  };

  const handleMarkRead = async (id: number) => {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (e) { console.error(e); }
  };

  // Search logic
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      setLoading(true);
      apiFetch(`/api/bookings/search?q=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
          setResults(Array.isArray(data) ? data : []);
          setIsOpen(true);
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const STATUS_COLORS: Record<string, string> = {
    'PENDING': 'bg-yellow-100 text-yellow-800',
    'APPROVED': 'bg-blue-100 text-blue-800',
    'ASSIGNED': 'bg-purple-100 text-purple-800',
    'IN_PROGRESS': 'bg-cyan-100 text-cyan-800',
    'COMPLETED': 'bg-green-100 text-green-800',
    'CANCELED': 'bg-gray-100 text-gray-800',
    'REJECTED': 'bg-red-100 text-red-800',
  };

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} giờ trước`;
    const days = Math.floor(hours / 24);
    return `${days} ngày trước`;
  };

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-6 shadow-sm relative z-50">
      <div className="flex items-center text-slate-500">
        <Menu className="cursor-pointer hover:text-slate-900 md:hidden" />
      </div>
      
      <div className="flex-1 flex justify-center max-w-2xl mx-4" ref={dropdownRef}>
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <Input 
            type="search" 
            placeholder="Tìm kiếm mã phiếu, tên nhân viên, tài xế, điểm đến..." 
            className="pl-9 bg-slate-50 border-slate-200 w-full focus-visible:ring-blue-500"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => { if (query.trim()) setIsOpen(true); }}
          />
          {loading && <Loader2 className="absolute right-3 top-2.5 h-4 w-4 text-slate-400 animate-spin" />}
          
          {isOpen && query.trim() !== '' && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 shadow-xl rounded-md max-h-[400px] overflow-y-auto z-50 py-2">
              {results.length === 0 && !loading ? (
                <div className="px-4 py-6 text-center text-slate-500 text-sm">Không tìm thấy kết quả phù hợp</div>
              ) : (
                results.map((booking) => (
                  <div key={booking.id} className="px-4 py-3 hover:bg-slate-50 border-b border-slate-50 last:border-0 cursor-pointer transition">
                    <div className="flex justify-between items-start mb-1">
                      <div className="font-medium text-slate-800 flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> {booking.destination}
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${STATUS_COLORS[booking.status] || 'bg-slate-100 text-slate-800'}`}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-slate-500 space-x-3 mt-1.5">
                      <div className="flex items-center"><User className="w-3.5 h-3.5 mr-1 text-slate-400" /> {booking.requester?.name}</div>
                      {booking.assignment?.driver?.user?.name && (
                        <div className="flex items-center"><Car className="w-3.5 h-3.5 mr-1 text-green-500" /> {booking.assignment.driver.user.name}</div>
                      )}
                      <div className="text-slate-400">
                        {format(new Date(booking.departureTime), "HH:mm dd/MM/yyyy", { locale: vi })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Notification bell */}
      <div className="flex items-center space-x-4 text-slate-500" ref={notiRef}>
        <button 
          className="relative p-2 rounded-full hover:bg-slate-100 transition"
          onClick={() => setNotiOpen(!notiOpen)}
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center px-1">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {notiOpen && (
          <div className="absolute right-4 top-14 w-96 bg-white border border-slate-200 shadow-2xl rounded-lg z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b">
              <span className="font-semibold text-slate-800 text-sm">Thông báo</span>
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center">
                  <Check className="w-3.5 h-3.5 mr-1" /> Đọc tất cả
                </button>
              )}
            </div>
            <div className="max-h-[360px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-slate-400 text-sm">
                  <Bell className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  Không có thông báo
                </div>
              ) : (
                notifications.map(n => (
                  <div
                    key={n.id}
                    className={`px-4 py-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition ${!n.isRead ? 'bg-blue-50/50' : ''}`}
                    onClick={() => { if (!n.isRead) handleMarkRead(n.id); }}
                  >
                    <div className="flex justify-between items-start">
                      <p className={`text-sm ${!n.isRead ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>{n.title}</p>
                      {!n.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5"></span>}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.body}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{formatTimeAgo(n.createdAt)}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
