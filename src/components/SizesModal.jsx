import { useState } from 'react';
import { X, ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SizesModal({ product, onClose }) {
  const { user, addToCart } = useAuth();
  const [selectedSize, setSelectedSize] = useState('');

  const handleAddToCart = () => {
    if (!user) {
      alert('يرجى تسجيل الدخول لإضافة المنتجات إلى السلة');
      return;
    }
    const size = selectedSize || 'بدون قياس';
    addToCart(product, [size]);
    alert('تمت إضافة المنتج إلى السلة بنجاح!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" dir="rtl">
      <div className="bg-gray-800 rounded-3xl shadow-2xl max-w-md w-full p-5 sm:p-8 border border-gray-700 text-white relative">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-white">تفاصيل المنتج والقياس</h3>
          <button
            onClick={onClose}
            className="bg-gray-700 hover:bg-gray-600 p-2 rounded-full transition cursor-pointer"
          >
            <X className="w-6 h-6 text-gray-300" />
          </button>
        </div>

        <div className="mb-4 sm:mb-6">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-36 sm:h-48 object-cover rounded-2xl mb-3 sm:mb-4 border border-transparent shadow-md"
          />
          <h4 className="text-lg sm:text-xl font-bold text-white mb-1 sm:mb-2">{product.name}</h4>
          <p className="text-xs sm:text-sm text-gray-400 line-clamp-2">{product.description}</p>
        </div>

        {/* Sizes Dropdown selector */}
        <div className="mb-6 flex flex-col items-center">
          <label className="block font-semibold text-white mb-2 text-sm sm:text-base">
            اختر القياس (اختياري):
          </label>
          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            className="text-center w-full max-w-[130px] px-2 py-1.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-white/40 focus:ring-2 focus:ring-white/10 outline-none font-bold transition duration-300 cursor-pointer"
          >
            <option value="" className="text-center">بدون تحديد</option>
            {product.sizes.map((size, index) => (
              <option key={index} value={size} className="text-center">
                {size}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 text-white py-3 sm:py-4 rounded-xl font-bold transition transform hover:scale-105 shadow-xl flex items-center justify-center gap-1.5 sm:gap-2 backdrop-blur-sm text-sm sm:text-base cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 h-5 text-slate-350" />
            <span>أضف للسلة</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-3 sm:px-6 sm:py-4 bg-gray-700 text-gray-300 rounded-xl font-bold hover:bg-gray-600 transition text-sm sm:text-base cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
