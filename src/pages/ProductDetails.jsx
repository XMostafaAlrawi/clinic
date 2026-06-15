import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { database, ref, onValue, get, update } from '../firebase';
import { Calendar, Bookmark, Sun, Moon, Gem, User, ArrowLeft, Package, Check, ZoomIn, ChevronLeft, ChevronRight, EyeOff } from 'lucide-react';
import ImageLightbox from '../components/ImageLightbox';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, addToCart, cart, savedProducts, toggleSaveProduct, theme, setTheme, isAdmin, chatMessages, setShowCart, setShowChat, setChatOrderId } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeImage, setActiveImage] = useState('');
  const [touchStartX, setTouchStartX] = useState(0);
  const [touchEndX, setTouchEndX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const params = new URLSearchParams(window.location.search);
  const orderId = params.get('orderId');
  const [existingBookingItem, setExistingBookingItem] = useState(null);

  useEffect(() => {
    if (orderId && product) {
      const orderRef = ref(database, `orders/${orderId}`);
      get(orderRef).then((snapshot) => {
        if (snapshot.exists()) {
          const orderData = snapshot.val();
          const item = (orderData.items || []).find(it => String(it.id) === String(product.id));
          if (item) {
            setExistingBookingItem(item);
            setSelectedSize(item.doctorName); // Pre-select the doctor name
          }
        }
      }).catch((err) => console.error("Error fetching order for edit:", err));
    }
  }, [orderId, product]);

  // Fetch categories, flatten products, and find the matching product
  useEffect(() => {
    const catRef = ref(database, 'categories');
    const unsub = onValue(catRef, (snap) => {
      const data = snap.val();
      if (data) {
        const cats = Object.entries(data).map(([catId, val]) => ({
          id: catId,
          name: val.name,
          icon: val.icon,
          products: val.products
            ? Object.entries(val.products).map(([pid, p]) => ({ id: pid, ...p, categoryId: catId }))
            : []
        }));
        const prods = cats.flatMap(c => c.products);
        const found = prods.find(p => String(p.id) === String(id));
        setProduct(found);
        setActiveImage(found?.image || '');
        
        // Keep sizes unselected by default so it's optional
        setSelectedSize('');
      } else {
        setProduct(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [id]);

  useEffect(() => {
    if (!isAdmin && chatMessages && chatMessages.length > 0) {
      const unread = chatMessages.filter(m => m.sender === 'admin' && !m.read).length;
      setUnreadCount(unread);
    }
  }, [chatMessages, isAdmin]);

  const formatPrice = (price) => {
    return Number(price).toLocaleString('en-US');
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    try {
      const parts = timeStr.split(':');
      if (parts.length < 2) return timeStr;
      let hour = parseInt(parts[0], 10);
      const min = parts[1];
      const period = hour >= 12 ? 'مساءً' : 'صباحاً';
      hour = hour % 12;
      if (hour === 0) hour = 12;
      return `${hour}:${min} ${period}`;
    } catch (e) {
      return timeStr;
    }
  };

  const handleSaveOrderEdit = async () => {
    const hasDocs = product.doctors && product.doctors.length > 0;
    if (hasDocs && !selectedSize) {
      alert('الرجاء اختيار الطبيب المعالج أولاً للمتابعة!');
      return;
    }

    const chosenDoc = hasDocs 
      ? product.doctors.find(d => d.name === selectedSize)
      : null;

    try {
      const orderRef = ref(database, `orders/${orderId}`);
      const snapshot = await get(orderRef);
      if (snapshot.exists()) {
        const orderData = snapshot.val();
        const updatedItems = (orderData.items || []).map(item => {
          if (String(item.id) === String(product.id)) {
            return {
              ...item,
              doctorName: chosenDoc ? chosenDoc.name : (product.doctorName || 'المختص'),
              days: chosenDoc ? (chosenDoc.days || []).join('، ') : (product.days || 'طيلة الأسبوع'),
              timeFrom: chosenDoc ? formatTime(chosenDoc.timeFrom) : (product.timeFrom || '9:00 صباحاً'),
              timeTo: chosenDoc ? formatTime(chosenDoc.timeTo) : (product.timeTo || '5:00 مساءً')
            };
          }
          return item;
        });

        await update(orderRef, { items: updatedItems });
        alert('تم تعديل الطبيب المعالج وتفاصيل الجلسة بنجاح!');
        navigate('/dashboard?tab=orders');
      }
    } catch (error) {
      console.error("Error updating order item:", error);
      alert("حدث خطأ أثناء تعديل الحجز: " + error.message);
    }
  };

  const allImages = product?.images && product.images.length > 0
    ? product.images
    : (product?.image ? [product.image] : []);

  const currentStock = product?.quantity;
  const hasStockDefined = currentStock !== undefined && currentStock !== null && String(currentStock).trim() !== '';
  const isOutOfStock = hasStockDefined && Number(String(currentStock).trim()) <= 0;

  const handlePrevImage = (e) => {
    e.stopPropagation();
    if (allImages.length <= 1) return;
    const currentIndex = allImages.indexOf(activeImage);
    const prevIndex = (currentIndex - 1 + allImages.length) % allImages.length;
    setActiveImage(allImages[prevIndex]);
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    if (allImages.length <= 1) return;
    const currentIndex = allImages.indexOf(activeImage);
    const nextIndex = (currentIndex + 1) % allImages.length;
    setActiveImage(allImages[nextIndex]);
  };

  // Touch and Mouse swipe gestures for product page main image
  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
    setTouchEndX(e.touches[0].clientX);
    setIsDragging(false);
  };

  const handleTouchMove = (e) => {
    setTouchEndX(e.touches[0].clientX);
    if (Math.abs(e.touches[0].clientX - touchStartX) > 8) setIsDragging(true);
  };

  const handleTouchEnd = () => {
    const diff = touchStartX - touchEndX;
    const threshold = 40;
    if (Math.abs(diff) > threshold) {
      const mockEvent = { stopPropagation: () => {} };
      if (diff > 0) handleNextImage(mockEvent);
      else handlePrevImage(mockEvent);
    }
    setTouchStartX(0);
    setTouchEndX(0);
    setTimeout(() => setIsDragging(false), 100);
  };

  const handleMouseDownSlider = (e) => {
    setTouchStartX(e.clientX);
    setTouchEndX(e.clientX);
    setIsDragging(false);
  };

  const handleMouseMoveSlider = (e) => {
    if (touchStartX === 0) return;
    setTouchEndX(e.clientX);
    if (Math.abs(e.clientX - touchStartX) > 8) setIsDragging(true);
  };

  const handleMouseUpSlider = () => {
    const diff = touchStartX - touchEndX;
    const threshold = 40;
    if (Math.abs(diff) > threshold) {
      const mockEvent = { stopPropagation: () => {} };
      if (diff > 0) handleNextImage(mockEvent);
      else handlePrevImage(mockEvent);
    }
    setTouchStartX(0);
    setTouchEndX(0);
    setTimeout(() => setIsDragging(false), 100);
  };

  const handleMouseLeaveSlider = () => {
    setTouchStartX(0);
    setTouchEndX(0);
    setIsDragging(false);
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 ${
        theme === 'light' ? 'bg-slate-50 text-slate-950' : 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white'
      }`}>
        <div className={`w-12 h-12 border-4 rounded-full animate-spin ${
          theme === 'light' ? 'border-slate-200 border-t-emerald-600' : 'border-white/30 border-t-white'
        }`} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-300 ${
        theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white'
      }`} dir="rtl">
        <Package className="w-20 h-20 mb-4 text-gray-500 opacity-60" />
        <h2 className="text-2xl font-bold mb-2">الخدمة غير موجودة</h2>
        <p className="text-gray-400 mb-6">قد يكون تم حذفها أو تعديل الرابط الخاص بها.</p>
        <button
          onClick={() => navigate('/products')}
          className={`px-6 py-3 rounded-xl font-semibold transition shadow-md ${
            theme === 'light'
              ? 'bg-slate-900 text-white hover:bg-slate-805'
              : 'bg-white/10 hover:bg-white/15 border border-white/20 text-white'
          }`}
        >
          الذهاب لصفحة الخدمات
        </button>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pb-24 w-full transition-colors duration-300 ${
      theme === 'light'
        ? 'bg-slate-50 text-slate-900'
        : 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white'
    }`} dir="rtl">
      
      {/* Header */}
      <header className={`shadow-xl sticky top-0 z-40 border-b border-emerald-900/40 transition-colors duration-300 ${
        theme === 'light'
          ? 'bg-emerald-950'
          : 'bg-emerald-950/90 backdrop-blur-lg'
      }`}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-center items-center relative min-h-[112px] sm:min-h-[140px]">
          
          {/* العمود الأول (يمين في RTL): أزرار الحساب ووضع المود */}
          <div className="absolute right-6 sm:right-10 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-10">
            {/* زر تغيير الوضع (داكن / مضيء) في الأعلى */}
            <button
              onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
              className="flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition text-white shadow-lg cursor-pointer"
              title={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع المضيء'}
            >
              {theme === 'light' ? <Moon className="w-4.5 h-4.5 text-slate-200" /> : <Sun className="w-4.5 h-4.5 text-slate-200" />}
            </button>

            {/* زر الحساب في الأسفل */}
            {user ? (
              <Link
                to={isAdmin ? "/control-mr7" : "/dashboard"}
                className="relative flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition"
                title={isAdmin ? "لوحة التحكم" : "حسابي"}
              >
                <User className="w-4.5 h-4.5 text-white" />
                {!isAdmin && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition text-white shadow-lg hover:scale-110"
                title="تسجيل الدخول / إنشاء حساب"
              >
                <User className="w-4.5 h-4.5 text-slate-200" />
              </Link>
            )}
          </div>

          {/* العمود الثاني (وسط): لوجو العيادة واسمها */}
          <div className="flex flex-col justify-center items-center text-center px-20 sm:px-32">
            <Link to="/products" className="flex flex-col items-center">
              <img
                src="/diamond.png"
                alt="Clinic Logo"
                className="w-16 h-auto sm:w-28 h-auto object-contain transition-all hover:scale-105"
              />
              <div className="mt-1 sm:mt-1.5 w-full">
                <div className="flex items-center gap-1 sm:gap-2 justify-center mb-0.5 w-full">
                  <div className="h-[1px] bg-gradient-to-r from-transparent via-slate-600 to-slate-400 w-4 sm:w-16 md:w-24 flex-1"></div>
                  <Gem className="w-5 h-5 sm:w-6 h-6 text-slate-300 flex-shrink-0" />
                  <h1 className="text-[14px] sm:text-xl md:text-2xl font-bold tracking-wider animate-shimmer select-none drop-shadow-[0_2px_10px_rgba(255,255,255,0.15)] whitespace-nowrap text-white">
                    عيادة الاحلام التخصصية
                  </h1>
                  <Gem className="w-5 h-5 sm:w-6 h-6 text-slate-300 flex-shrink-0" />
                  <div className="h-[1px] bg-gradient-to-l from-transparent via-slate-600 to-slate-400 w-4 sm:w-16 md:w-24 flex-1"></div>
                </div>
                <p className="text-[10px] sm:text-sm md:text-base text-slate-400 tracking-wider font-light whitespace-nowrap">
                  حجز موثوق وتواصل مباشر مع الطبيب المختص لرعاية أفضل واحترافية عالية
                </p>
              </div>
            </Link>
          </div>

          {/* العمود الثالث (يسار في RTL): المحفوظات والسلة */}
          <div className="absolute left-6 sm:left-10 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-10">
            {/* زر المحفوظات في الأعلى */}
            {user && !isAdmin && (
              <Link
                to="/dashboard?tab=saved"
                className="relative flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition text-white shadow-lg cursor-pointer"
                title="المحفوظات"
              >
                <Bookmark className="w-4.5 h-4.5 text-white" />
                {savedProducts && savedProducts.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[9px] w-[16px] h-[16px] rounded-full flex items-center justify-center font-bold shadow-md">
                    {savedProducts.length}
                  </span>
                )}
              </Link>
            )}

            {/* زر الحجوزات والمواعيد في الأسفل */}
            <button
              onClick={() => setShowCart(true)}
              className="relative flex items-center justify-center bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-white/50 w-10 h-10 rounded-full transition group cursor-pointer"
              title="حجوزاتي ومواعيدي"
            >
              <Calendar className="w-4.5 h-4.5 text-white group-hover:scale-110 transition-transform" />
              {cart && cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs w-[22px] h-[22px] rounded-full flex items-center justify-center font-bold shadow-lg shadow-red-500/30 animate-pulse">
                  {cart.length}
                </span>
              )}
            </button>
          </div>

        </div>
      </header>

      {/* Breadcrumbs & Back Button */}
      <div className="max-w-6xl mx-auto px-4 pt-6 flex items-center gap-3">
        <button
          onClick={() => {
            const params = new URLSearchParams(window.location.search);
            if (params.get('from') === 'saved') {
              navigate('/dashboard?tab=saved');
            } else if (params.get('from') === 'chat') {
              const orderId = params.get('orderId');
              if (orderId && orderId !== 'null') {
                setChatOrderId(Number(orderId) || orderId);
              }
              setShowChat(true);
              if (isAdmin) {
                navigate('/control-mr7');
              } else {
                navigate('/dashboard?tab=orders');
              }
            } else {
              navigate(-1);
            }
          }}
          className={`p-2.5 rounded-xl transition flex items-center justify-center border shadow-sm ${
            theme === 'light'
              ? 'bg-emerald-900/60 text-white border-emerald-800 hover:bg-emerald-800/85'
              : 'bg-gray-800 text-white border-gray-700 hover:bg-gray-700'
          }`}
          title="الرجوع"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1.5 text-xs sm:text-sm select-none">
          <Link to="/products" className={`hover:underline ${theme === 'light' ? 'text-slate-200 hover:text-white' : 'text-slate-400'}`}>الخدمات</Link>
          <span className={theme === 'light' ? 'text-slate-500' : 'text-gray-600'}>/</span>
          <span className={theme === 'light' ? 'text-slate-300' : 'text-slate-400'}>{product.category}</span>
          <span className={theme === 'light' ? 'text-slate-500' : 'text-gray-600'}>/</span>
          <span className={`font-bold ${theme === 'light' ? 'text-white' : 'text-white'}`}>{product.name}</span>
        </div>
      </div>

      {/* Main Details Section */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
          
          {/* Right Column: Image & Carousel */}
          <div className="space-y-4 w-full">
            <div 
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onMouseDown={handleMouseDownSlider}
              onMouseMove={handleMouseMoveSlider}
              onMouseUp={handleMouseUpSlider}
              onMouseLeave={handleMouseLeaveSlider}
              className="relative rounded-3xl overflow-hidden border shadow-2xl group/img flex items-center justify-center bg-black/5 dark:bg-black/25 select-none cursor-grab active:cursor-grabbing" 
              style={{ minHeight: '300px', maxHeight: '500px' }}
            >
              {activeImage ? (
                <>
                  <img
                    src={activeImage}
                    alt={product.name || 'صورة المنتج'}
                    className="max-w-full max-h-[500px] object-contain transition-transform duration-500 group-hover/img:scale-102 cursor-pointer"
                    onClick={() => { if (!isDragging) setLightboxOpen(true); }}
                    draggable={false}
                  />



                  <button
                    onClick={() => setLightboxOpen(true)}
                    className="absolute bottom-4 right-4 bg-black/55 hover:bg-black/75 text-white p-2.5 rounded-2xl backdrop-blur-sm shadow-md transition hover:scale-110 active:scale-95"
                    title="تكبير الصورة"
                  >
                    <ZoomIn className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <div className={`w-full h-full flex items-center justify-center ${
                  theme === 'light' ? 'bg-slate-100' : 'bg-gray-800'
                }`}>
                  <Package className={`w-24 h-24 ${theme === 'light' ? 'text-slate-300' : 'text-gray-700'}`} />
                </div>
              )}
            </div>

            {/* Thumbnail Navigation Strip */}
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto py-1 scroll-smooth no-scrollbar justify-center" dir="rtl">
                {allImages.map((imgUrl, index) => {
                  const isActive = imgUrl === activeImage;
                  return (
                    <button
                      key={index}
                      onClick={() => setActiveImage(imgUrl)}
                      className={`relative w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition duration-200 cursor-pointer ${
                        isActive
                          ? 'border-yellow-500 shadow-md shadow-yellow-500/10'
                          : theme === 'light' ? 'border-slate-200 hover:border-slate-400' : 'border-gray-700 hover:border-gray-500'
                      }`}
                    >
                      <img src={imgUrl} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* ─── Clinic / Doctors and Availability Selector ─── */}
            <div className={`rounded-2xl border p-4 space-y-4 ${
              theme === 'light' ? 'border-slate-200 bg-slate-50 text-slate-800' : 'border-gray-700/50 bg-gray-800/30 text-gray-205'
            }`}>
              <h3 className="font-extrabold text-base sm:text-lg border-b border-dashed border-gray-700/30 pb-2 text-right flex items-center gap-2">
                <span>🩺</span>
                <span>اختر الطبيب المعالج وجدول المواعيد:</span>
              </h3>

              {(!product.doctors || product.doctors.length === 0) ? (
                <p className="text-sm text-gray-500 text-center py-2">بإشراف الطبيب المختص المتواجد بالمركز حالياً.</p>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-2.5">
                    {product.doctors.map((doc, idx) => {
                      const isSelected = selectedSize === doc.name; // Use selectedSize state to keep selected doctor
                      return (
                        <button
                          key={doc.id || idx}
                          type="button"
                          onClick={() => {
                            setSelectedSize(doc.name);
                          }}
                          className={`w-full text-right p-4 rounded-xl border-2 transition duration-200 flex flex-col gap-1.5 cursor-pointer ${
                            isSelected
                              ? `border-emerald-500 bg-emerald-600/10 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`
                              : theme === 'light'
                              ? 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                              : 'border-gray-800 hover:border-gray-700 text-gray-300 bg-gray-900/50'
                          }`}
                        >
                          <div className="flex justify-between items-center w-full">
                            <span className="font-bold text-base sm:text-lg">د. {doc.name}</span>
                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                              isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-gray-500'
                            }`}>
                              {isSelected && <Check className="w-3 h-3 text-white" />}
                            </div>
                          </div>
                          
                          <div className={`text-xs sm:text-sm space-y-1 ${theme === 'light' ? 'text-black/90' : 'text-gray-300'}`}>
                            <p>📅 أيام التواجد: <span className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'}`}>{(doc.days || []).join('، ') || 'طيلة أيام الأسبوع'}</span></p>
                            <p>🕒 ساعات العمل: <span className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'}`}>{formatTime(doc.timeFrom)} - {formatTime(doc.timeTo)}</span></p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Left Column: Product Info */}
          <div className="flex flex-col justify-between h-full space-y-6">
            <div>
              {/* Category */}
              <span className="bg-gradient-to-r from-slate-500 to-slate-700 text-white px-3.5 py-1 rounded-full text-xs font-extrabold shadow-md inline-block mb-3.5">
                {product.category}
              </span>

              {/* Name */}
              <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-black mb-3 leading-tight ${
                theme === 'light' ? 'text-white' : 'text-white'
              }`}>
                {product.name}
              </h1>

              {/* Prices */}
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className={`text-lg sm:text-xl font-black ${
                  theme === 'light'
                    ? 'text-white'
                    : 'bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent'
                }`}>
                  سعر الجلسة: {formatPrice(product.price)} د.ع
                </span>
                {product.discountPercentage > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="line-through text-lg text-gray-500">{formatPrice(product.originalPrice)} د.ع</span>
                  </div>
                )}
                {isOutOfStock && (
                  <span className="bg-red-500/10 border border-red-500/25 text-red-500 px-3 py-1 rounded-full text-xs font-bold mr-2 animate-pulse">
                    نفذت الكمية (غير متوفر)
                  </span>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <div className={`rounded-2xl p-4 sm:p-5 border mb-6 ${
                  theme === 'light'
                    ? 'bg-slate-50 border-slate-200 text-black'
                    : 'bg-gray-800/40 border-gray-700 text-gray-300'
                }`}>
                  <h3 className={`text-sm font-bold mb-2 ${theme === 'light' ? 'text-black' : 'text-slate-200'}`}>تفاصيل الخدمة/الجلسة:</h3>
                  <p className="text-sm leading-relaxed whitespace-pre-line text-black dark:text-gray-300">{product.description}</p>
                </div>
              )}
            </div>

            {/* Actions: Add to Booking & Save Bookmark next to each other below */}
            <div className="flex gap-4 pt-4 border-t border-slate-800/20">
              {/* Add to Booking */}
              {orderId ? (
                <button
                  onClick={handleSaveOrderEdit}
                  className={`flex-1 py-4 sm:py-5 rounded-2xl font-black transition-all duration-300 flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base cursor-pointer ${
                    theme === 'light'
                      ? 'bg-emerald-700 hover:bg-emerald-650 text-white shadow-emerald-700/10'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                  }`}
                >
                  <Check className="w-5 h-5 text-white" />
                  <span>حفظ تعديل الجلسة ✏️</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (!user) {
                      setShowCart(true);
                      return;
                    }

                    // Verification if a doctor exists for the product, one must be chosen
                    const hasDocs = product.doctors && product.doctors.length > 0;
                    if (hasDocs && !selectedSize) {
                      alert('الرجاء اختيار الطبيب المعالج أولاً للمتابعة!');
                      return;
                    }

                    const chosenDoc = hasDocs 
                      ? product.doctors.find(d => d.name === selectedSize)
                      : null;

                    const bookingProduct = {
                      ...product,
                      doctorName: chosenDoc ? chosenDoc.name : (product.doctorName || 'المختص'),
                      days: chosenDoc ? (chosenDoc.days || []).join('، ') : (product.days || 'طيلة الأسبوع'),
                      timeFrom: chosenDoc ? formatTime(chosenDoc.timeFrom) : (product.timeFrom || '9:00 صباحاً'),
                      timeTo: chosenDoc ? formatTime(chosenDoc.timeTo) : (product.timeTo || '5:00 مساءً')
                    };

                    addToCart(bookingProduct, ['حجز جلسة']);
                    alert('تمت إضافة الخدمة مع الطبيب المختار إلى قائمة الحجوزات بنجاح!');
                  }}
                  className={`flex-1 py-4 sm:py-5 rounded-2xl font-black transition-all duration-300 flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base ${
                    theme === 'light'
                      ? 'bg-slate-900 hover:bg-slate-850 border border-slate-900 text-white shadow-slate-900/10 cursor-pointer'
                      : 'bg-white/10 hover:bg-white/15 border border-white/20 text-slate-200 hover:text-white backdrop-blur-sm cursor-pointer'
                  }`}
                >
                  <Calendar className="w-5 h-5 text-slate-355" />
                  <span>احجز هذه الخدمة الآن</span>
                </button>
              )}

              {/* Bookmark Save */}
              <button
                onClick={() => toggleSaveProduct(product)}
                className={`p-4 sm:p-5 rounded-2xl flex items-center justify-center border transition-all duration-300 cursor-pointer shadow-md hover:scale-105 active:scale-95 ${
                  theme === 'light'
                    ? 'bg-slate-900 hover:bg-slate-850 border border-slate-900 text-white shadow-slate-900/10'
                    : 'bg-gray-800 hover:bg-gray-755 text-white border-gray-700'
                }`}
                title={savedProducts.some(p => String(p.id) === String(product.id)) ? 'إزالة من المحفوظات' : 'حفظ في المحفوظات'}
              >
                <Bookmark
                  className={`w-5.5 h-5.5 transition-colors ${
                    savedProducts.some(p => String(p.id) === String(product.id))
                      ? 'text-white fill-white'
                      : theme === 'light' ? 'text-white/80' : 'text-slate-300'
                  }`}
                />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Image Lightbox Modal */}
      {lightboxOpen && activeImage && (
        <ImageLightbox
          src={activeImage}
          alt={product.name || 'صورة المنتج'}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
