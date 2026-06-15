import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Calendar, LogOut, Home, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
  const { user, cart, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16 relative">

          {/* العنوان في الوسط */}
          <Link to="/products" className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
            <span className="text-xl font-bold bg-gradient-to-r from-blue-500 to-emerald-600 bg-clip-text text-transparent tracking-wide">
              عيادة المواعيد والحجوزات
            </span>
          </Link>

          {/* يسار: فراغ */}
          <div />

          {/* يمين: الأزرار */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {isAdmin ? (
                  <Link
                    to="/control-mr7"
                    className="flex items-center gap-2 text-gray-700 hover:text-emerald-600 transition"
                  >
                    <LayoutDashboard className="w-6 h-6" />
                    <span className="hidden sm:inline">لوحة التحكم</span>
                  </Link>
                ) : (
                  <Link
                    to="/cart"
                    className="relative flex items-center gap-2 text-gray-700 hover:text-emerald-600 transition"
                  >
                    <Calendar className="w-6 h-6" />
                    {cart.length > 0 && (
                      <span className="absolute -top-2 -right-2 bg-emerald-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                        {cart.length}
                      </span>
                    )}
                    <span className="hidden sm:inline">المواعيد المحددة</span>
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-gray-700 hover:text-red-600 transition"
                >
                  <LogOut className="w-6 h-6" />
                  <span className="hidden sm:inline">خروج</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="bg-gradient-to-r from-blue-500 to-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:from-blue-600 hover:to-emerald-700 transition"
              >
                دخول
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
