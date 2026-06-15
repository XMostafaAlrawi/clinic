import { useLocation, Link } from 'react-router-dom';
import { Calendar, CalendarCheck, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function BottomNav() {
  const location = useLocation();
  const { user, logout, setShowCart } = useAuth();

  if (!user) {
    return (
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-lg shadow-2xl border-t border-gray-700 z-50">
        <div className="max-w-md mx-auto px-4 py-4 flex justify-center items-center">
          <Link
            to="/login"
            className="flex items-center gap-2 bg-gradient-to-r from-slate-500 to-slate-700 text-white px-8 py-3 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
          >
            <User className="w-5 h-5" />
            <span>تسجيل الدخول</span>
          </Link>
        </div>
      </nav>
    );
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-lg shadow-2xl border-t border-gray-700 z-50">
      <div className="max-w-md mx-auto px-10 py-4 flex justify-between items-center relative">
        {/* Left side - Bookings drawer toggle */}
        <button
          onClick={() => setShowCart(true)}
          className={`flex flex-col items-center gap-1 transition-all duration-300 text-gray-400 hover:text-white cursor-pointer`}
        >
          <Calendar className="w-6 h-6" />
          <span className="text-xs font-medium">مواعيدي</span>
        </button>

        {/* placeholder لتوازن التصميم */}
        <div className="w-10" />

        {/* Center - Services (Highlighted) */}
        <div className="absolute left-1/2 transform -translate-x-1/2 -top-8">
          <Link
            to="/products"
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${
              location.pathname === '/products'
                ? 'bg-gradient-to-r from-slate-500 to-slate-700 text-white p-5 rounded-full shadow-2xl scale-110'
                : 'bg-gradient-to-r from-slate-500 to-slate-700 text-white p-5 rounded-full shadow-xl hover:shadow-2xl hover:scale-110'
            }`}
          >
            <CalendarCheck className="w-7 h-7" />
            <span className="text-xs font-semibold">الخدمات</span>
          </Link>
        </div>

        {/* Right side - Logout */}
        <button
          onClick={() => {
            logout();
            window.location.href = '/login';
          }}
          className="flex flex-col items-center gap-1 text-gray-400 hover:text-red-400 transition-all duration-300 hover:scale-110"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-xs font-medium">خروج</span>
        </button>
      </div>
    </nav>
  );
}
