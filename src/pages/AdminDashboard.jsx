import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import {
  Users, ShoppingBag, MessageCircle, LogOut, Package, CheckCircle,
  Clock, XCircle, Plus, Trash2, Edit2, Save, X, Tag, ChevronDown,
  ChevronRight, Image, Layers, BarChart2, Upload, Eye, EyeOff, Settings, ArrowLeft, Calendar
} from 'lucide-react';
import { database, ref, push, onValue, set, update, remove } from '../firebase';

// ─── imgbb.com upload (يدعم CORS مباشرة) ──────────────────────────────────
const IMGBB_API_KEY = 'b4eeb1b5c70171a87b6370c806778ba5';

async function uploadImage(file) {
  // تحويل الصورة إلى base64
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  console.log('[imgbb] جاري رفع الصورة...', file.name);

  const formData = new FormData();
  formData.append('key', IMGBB_API_KEY);
  formData.append('image', base64);
  formData.append('name', file.name);

  // إرسال مباشر لـ imgbb — يدعم CORS بدون أي proxy
  const res = await fetch('https://api.imgbb.com/1/upload', {
    method: 'POST',
    body: formData,
  });

  console.log('[imgbb] HTTP Status:', res.status);

  if (!res.ok) throw new Error(`HTTP ${res.status}: فشل الاتصال`);

  const data = await res.json();
  console.log('[imgbb] Response:', data);

  if (!data.success) {
    throw new Error(data.error?.message || 'فشل رفع الصورة');
  }

  const url = data.data.url;
  console.log('[imgbb] ✅ نجح الرفع:', url);
  return url;
}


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

const Input = ({ label, ...props }) => (
  <div>
    {label && <label className="block text-gray-300 font-semibold mb-2 text-sm">{label}</label>}
    <input
      {...props}
      className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-white/40 focus:ring-2 focus:ring-white/10 outline-none transition placeholder-gray-500"
    />
  </div>
);

// ─── Image Upload Component ─────────────────────────────────────────────────
function ImageUpload({ value, onChange, label }) {
  const fileRef = useRef();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [progress, setProgress] = useState(0);
  const [localPreview, setLocalPreview] = useState(''); // blob مؤقت للمعاينة فقط

  // المعاينة: إذا كان هناك blob محلي نعرضه، وإلا نعرض الرابط المحفوظ
  const preview = localPreview || value || '';
  // هل الصورة مرفوعة بنجاح (رابط حقيقي وليس blob)
  const isUploaded = value && !value.startsWith('blob:');

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('يرجى اختيار ملف صورة صالح');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('حجم الصورة يجب أن يكون أقل من 10MB');
      return;
    }

    setUploadError('');
    setUploading(true);
    setProgress(20);

    // عرض معاينة محلية مؤقتة فقط — لا نُرسلها لـ Firebase
    const blobUrl = URL.createObjectURL(file);
    setLocalPreview(blobUrl);
    // نمسح القيمة الفعلية حتى لا يُحفظ blob في Firebase
    onChange('');

    try {
      setProgress(60);
      const url = await uploadImage(file);
      setProgress(100);
      setLocalPreview('');       // نزيل الـ blob المحلي
      URL.revokeObjectURL(blobUrl); // نحرر الذاكرة
      onChange(url);              // ✅ الرابط الحقيقي يُحفظ في Firebase
    } catch (err) {
      console.error('Upload error:', err);
      setUploadError(`فشل الرفع: ${err.message}`);
      setLocalPreview('');       // نُخفي المعاينة المحلية
      URL.revokeObjectURL(blobUrl);
      onChange('');              // نمسح أي قيمة خاطئة
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 1000);
    }

    e.target.value = '';
  };

  return (
    <div>
      {label && <label className="block text-gray-300 font-semibold mb-2 text-sm">{label}</label>}

      {/* منطقة الرفع */}
      <div
        onClick={() => !uploading && fileRef.current.click()}
        className={`relative border-2 border-dashed rounded-2xl transition-all duration-200 cursor-pointer group ${
          uploading
            ? 'border-yellow-500 bg-yellow-500/5 cursor-wait'
            : isUploaded
            ? 'border-green-500/40 hover:border-yellow-500/50'
            : preview
            ? 'border-orange-500/40 hover:border-yellow-500/50'
            : 'border-gray-600 hover:border-yellow-500 hover:bg-yellow-500/5'
        }`}
      >
        {preview ? (
          /* معاينة الصورة */
          <div className="relative h-48 rounded-2xl overflow-hidden">
            <img src={preview} alt="preview" className="w-full h-full object-cover" />

            {/* overlay عند التحميل */}
            {uploading && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-3">
                <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="text-white text-sm font-semibold">جاري الرفع على imgbb.com...</span>
              </div>
            )}

            {/* شريط التقدم */}
            {uploading && (
              <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/40">
                <div
                  className="h-full bg-gradient-to-r from-slate-400 to-slate-600 transition-all duration-500 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            {/* badge حالة الرفع */}
            {!uploading && (
              <div className="absolute top-2 left-2">
                {isUploaded ? (
                  <span className="flex items-center gap-1 bg-green-500/90 text-white text-xs px-2 py-1 rounded-full font-semibold">
                    ✅ محفوظة
                  </span>
                ) : (
                  <span className="flex items-center gap-1 bg-orange-500/90 text-white text-xs px-2 py-1 rounded-full font-semibold">
                    ⏳ معاينة فقط
                  </span>
                )}
              </div>
            )}

            {/* أزرار عند الاكتمال */}
            {!uploading && (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                <button
                  type="button"
                  onClick={(ev) => { ev.stopPropagation(); fileRef.current.click(); }}
                  className="bg-white/15 hover:bg-white/20 border border-white/25 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition backdrop-blur-sm"
                >
                  <Upload className="w-4 h-4" />
                  تغيير الصورة
                </button>
                <button
                  type="button"
                  onClick={(ev) => { ev.stopPropagation(); setLocalPreview(''); onChange(''); }}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition"
                >
                  <X className="w-4 h-4" />
                  حذف
                </button>
              </div>
            )}
          </div>
        ) : (
          /* حالة بدون صورة */
          <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
            {uploading ? (
              <>
                <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mb-3" />
                <p className="text-white font-semibold text-sm">جاري الرفع...</p>
                <p className="text-gray-500 text-xs mt-1">{progress}%</p>
              </>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-gray-700 flex items-center justify-center mb-3 group-hover:bg-white/5 transition">
                  <Upload className="w-7 h-7 text-gray-400 group-hover:text-white transition" />
                </div>
                <p className="text-gray-300 font-semibold text-sm mb-1">اضغط لاختيار صورة</p>
                <p className="text-gray-600 text-xs mt-1">PNG, JPG, WEBP — حتى 10MB</p>
              </>
            )}
          </div>
        )}
      </div>

      {/* حقل الرابط اليدوي */}
      <div className="mt-2 flex items-center gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="أو أدخل رابط الصورة مباشرة..."
          className="flex-1 bg-gray-700/60 text-white px-3 py-2.5 rounded-xl border border-gray-600 focus:border-white/40 focus:ring-1 focus:ring-white/10 outline-none transition placeholder-gray-600 text-sm"
        />
      </div>

      {/* رسالة الخطأ */}
      {uploadError && (
        <div className="mt-2 flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
          <X className="w-4 h-4 text-red-400 flex-shrink-0" />
          <p className="text-red-400 text-xs">{uploadError}</p>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export default function AdminDashboard() {
  const { user, allUsers, orders, setSelectedUserChat, logout, updateOrderStatus, setShowChat, setChatOrderId, deleteOrder, flatProducts } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.email !== '1111') {
      navigate('/login');
    }
  }, [user, navigate]);
  
  const handleDeleteCustomer = async (customer) => {
    const confirmDelete = window.confirm(`هل أنت متأكد من حذف الزبون "${customer.name || customer.email}" نهائياً من قاعدة البيانات؟ سيتم مسح حسابه ورسائله.`);
    if (!confirmDelete) return;

    try {
      const userDbKey = customer.dbKey || (customer.email || '').replace(/[\.#\$\[\]]/g, '_');
      
      // 1. حذف الزبون من قائمة المستخدمين
      const userRef = ref(database, `users/${userDbKey}`);
      await remove(userRef);

      // 2. حذف محادثات الزبون (إن وجدت)
      const chatRef = ref(database, `chats/${userDbKey}`);
      await remove(chatRef);

      alert('تم حذف الزبون وكافة بيانات محادثاته بنجاح.');
    } catch (error) {
      console.error('Error deleting customer:', error);
      alert('حدث خطأ أثناء حذف الزبون: ' + error.message);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    const confirmDelete = window.confirm('هل أنت متأكد من حذف هذا الطلب نهائياً من قاعدة البيانات؟');
    if (!confirmDelete) return;

    try {
      await deleteOrder(orderId);
      alert('تم حذف الطلب بنجاح.');
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('حدث خطأ أثناء حذف الطلب: ' + error.message);
    }
  };

  const [activeTab, setActiveTab] = useState('stats');
  
  // إعدادات رقم الواتساب
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [showOutOfStock, setShowOutOfStock] = useState(true);
  const [saveSettingsLoading, setSaveSettingsLoading] = useState(false);

  // إعدادات روابط شبكات التواصل الاجتماعي
  const [socialsForm, setSocialsForm] = useState({
    whatsapp: '',
    instagram: '',
    tiktok: '',
    telegram: '',
    facebook: ''
  });

  // جلب رقم الواتساب عند تحميل لوحة التحكم
  useEffect(() => {
    const whatsappRef = ref(database, 'settings/whatsappNumber');
    const unsub = onValue(whatsappRef, (snap) => {
      const val = snap.val();
      if (val) {
        setWhatsappNumber(val);
      }
    });

    const showOutOfStockRef = ref(database, 'settings/showOutOfStock');
    const unsubStockVisibility = onValue(showOutOfStockRef, (snap) => {
      const val = snap.val();
      if (val !== null) {
        setShowOutOfStock(val);
      }
    });

    // جلب روابط شبكات التواصل الاجتماعي
    const socialsRef = ref(database, 'settings/socials');
    const unsubSocials = onValue(socialsRef, (snap) => {
      const val = snap.val();
      if (val) {
        setSocialsForm(prev => ({ ...prev, ...val }));
      }
    });

    return () => {
      unsub();
      unsubStockVisibility();
      unsubSocials();
    };
  }, []);

  const saveSettings = async () => {
    setSaveSettingsLoading(true);
    try {
      await set(ref(database, 'settings/whatsappNumber'), whatsappNumber.trim());
      await set(ref(database, 'settings/showOutOfStock'), showOutOfStock);
      // حفظ روابط شبكات التواصل الاجتماعي
      const trimmedSocials = {};
      Object.entries(socialsForm).forEach(([key, val]) => {
        trimmedSocials[key] = val.trim();
      });
      await set(ref(database, 'settings/socials'), trimmedSocials);
      alert('تم حفظ الإعدادات بنجاح!');
    } catch (error) {
      console.error(error);
      alert('فشل حفظ الإعدادات، يرجى المحاولة مرة أخرى.');
    }
    setSaveSettingsLoading(false);
  };

  // ─── Categories (Naw3) state ────────────────────────────────────────────
  const [categories, setCategories] = useState([]);
  const [expandedCat, setExpandedCat] = useState(null);

  // ─── Category modal ─────────────────────────────────────────────────────
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', icon: '' });

  // ─── Product modal ──────────────────────────────────────────────────────
  const [showProdModal, setShowProdModal] = useState(false);
  const [editingProd, setEditingProd] = useState(null);
  const [prodCatId, setProdCatId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '', description: '', image: '', images: [],
    price: '', originalPrice: '', discountPercentage: 0,
    sizes: '', sizeUnit: 'مقاس', discountMode: 'percent',
    stone: '', carat: '', quantity: '', color: '', clarity: '', cut: '', goldKarat: ''
  });
  const [tempImgUrl, setTempImgUrl] = useState('');
  const [sizesInput, setSizesInput] = useState('');
  const [sizeRequired, setSizeRequired] = useState(true);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

  const [showSessionModal, setShowSessionModal] = useState(false);
  const [sessionOrder, setSessionOrder] = useState(null);
  const [sessionDate, setSessionDate] = useState('');
  const [sessionHour, setSessionHour] = useState('09');
  const [sessionMinute, setSessionMinute] = useState('00');
  const [sessionPeriod, setSessionPeriod] = useState('صباحاً');

  const getNext14Days = (allowedDaysStr) => {
    const list = [];
    const allowedDays = allowedDaysStr
      ? allowedDaysStr.split(/،|,|\s+/).map(d => d.trim()).filter(Boolean)
      : [];
    
    const normalizeStr = s => s.replace('أ', 'ا').replace('إ', 'ا').replace('ى', 'ي');
    const allowedDaysNormalized = allowedDays.map(normalizeStr);

    const dayMap = {
      0: 'الأحد',
      1: 'الاثنين',
      2: 'الثلاثاء',
      3: 'الأربعاء',
      4: 'الخميس',
      5: 'الجمعة',
      6: 'السبت'
    };

    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const nextDate = new Date();
      nextDate.setDate(today.getDate() + i);
      
      const year = nextDate.getFullYear();
      const month = String(nextDate.getMonth() + 1).padStart(2, '0');
      const day = String(nextDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const dayOfWeekNum = nextDate.getDay();
      const dayName = dayMap[dayOfWeekNum];
      
      const isAvailable = allowedDaysNormalized.length === 0 || allowedDaysNormalized.some(d => 
        normalizeStr(dayName) === d
      );

      const dateDisplay = nextDate.getDate() + '/' + (nextDate.getMonth() + 1);

      list.push({
        dateStr,
        dayName,
        dateDisplay,
        isAvailable
      });
    }
    return list;
  };

  const getArabicDayName = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const options = { weekday: 'long' };
    const dayName = new Intl.DateTimeFormat('ar-EG', options).format(date);
    
    const dayMap = {
      'السبت': 'السبت',
      'الأحد': 'الأحد',
      'الاثنين': 'الاثنين',
      'الأثنين': 'الاثنين',
      'الثلاثاء': 'الثلاثاء',
      'الأربعاء': 'الأربعاء',
      'الخميس': 'الخميس',
      'الجمعة': 'الجمعة'
    };
    
    const clean = dayName.replace('أ', 'ا').replace('إ', 'ا').trim();
    for (let key in dayMap) {
      if (key.replace('أ', 'ا').replace('إ', 'ا') === clean) {
        return dayMap[key];
      }
    }
    return dayName;
  };

  const getDetailedArabicDate = (dateStr, hour, minute, period) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const options = { weekday: 'long' };
    const dayName = new Intl.DateTimeFormat('ar-EG', options).format(date);
    return `${dayName}، ${dateStr} الساعة ${hour}:${minute} ${period}`;
  };

  const getDoctorTimes = (item, selectedPeriod, selectedHour) => {
    if (!item || !item.timeFrom || !item.timeTo) {
      return {
        periods: ['صباحاً', 'مساءً'],
        hours: Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')),
        minutes: Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))
      };
    }

    const parseTimeToMinutes = (tStr) => {
      if (!tStr) return 0;
      const clean = tStr.replace('صباحاً', '').replace('مساءً', '').trim();
      const isPm = tStr.includes('مساءً');
      const isAm = tStr.includes('صباحاً');
      const p = clean.split(':');
      if (p.length < 2) return 0;
      let h = parseInt(p[0], 10);
      const m = parseInt(p[1], 10);
      if (isPm && h < 12) h += 12;
      if (isAm && h === 12) h = 0;
      return h * 60 + m;
    };

    const startMinutes = parseTimeToMinutes(item.timeFrom);
    const endMinutes = parseTimeToMinutes(item.timeTo);

    const getMinutes = (period, hStr, mStr) => {
      let h = parseInt(hStr, 10);
      if (period === 'مساءً' && h < 12) h += 12;
      if (period === 'صباحاً' && h === 12) h = 0;
      const m = parseInt(mStr || '0', 10);
      return h * 60 + m;
    };

    const periods = [];
    let hasMorning = false;
    for (let m = 0; m < 720; m++) {
      if (m >= startMinutes && m <= endMinutes) {
        hasMorning = true;
        break;
      }
    }
    if (hasMorning) periods.push('صباحاً');

    let hasEvening = false;
    for (let m = 720; m < 1440; m++) {
      if (m >= startMinutes && m <= endMinutes) {
        hasEvening = true;
        break;
      }
    }
    if (hasEvening) periods.push('مساءً');

    const hours = [];
    for (let hNum = 1; hNum <= 12; hNum++) {
      const hStr = String(hNum).padStart(2, '0');
      let isHourAvailable = false;
      for (let mNum = 0; mNum < 60; mNum += 5) {
        const mins = getMinutes(selectedPeriod, hStr, String(mNum));
        if (mins >= startMinutes && mins <= endMinutes) {
          isHourAvailable = true;
          break;
        }
      }
      if (isHourAvailable) {
        hours.push(hStr);
      }
    }

    const minutes = [];
    for (let mNum = 0; mNum < 60; mNum++) {
      const mStr = String(mNum).padStart(2, '0');
      const mins = getMinutes(selectedPeriod, selectedHour, mStr);
      if (mins >= startMinutes && mins <= endMinutes) {
        minutes.push(mStr);
      }
    }

    return { periods, hours, minutes };
  };

  const openSessionModal = (order) => {
    setSessionOrder(order);
    const item = order.items && order.items[0];
    
    const today = new Date();
    const todayStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    setSessionDate(todayStr);

    // Time default
    if (item && item.timeFrom) {
      const [rawHour, minVal] = item.timeFrom.split(':');
      const hourNum = parseInt(rawHour, 10);
      const isPm = hourNum >= 12;
      const displayHour = hourNum % 12 === 0 ? '12' : String(hourNum % 12).padStart(2, '0');
      const periodVal = isPm ? 'مساءً' : 'صباحاً';
      setSessionHour(displayHour);
      setSessionMinute(minVal || '00');
      setSessionPeriod(periodVal);
    } else {
      setSessionHour('09');
      setSessionMinute('00');
      setSessionPeriod('صباحاً');
    }

    setShowSessionModal(true);
  };

  const saveSessionTime = async () => {
    if (!sessionOrder || !sessionDate) {
      alert('الرجاء اختيار تاريخ الجلسة');
      return;
    }
    const item = sessionOrder.items && sessionOrder.items[0];
    if (!item) return;

    const docName = item.doctorName || 'المختص';
    const allowedDaysStr = item.days || '';
    const timeFrom = item.timeFrom || '';
    const timeTo = item.timeTo || '';

    // Day validation (check if selected date's day of week matches doctor's days)
    const sessionDay = getArabicDayName(sessionDate);
    const normalizeStr = s => s.replace('أ', 'ا').replace('إ', 'ا').replace('ى', 'ي');
    
    if (allowedDaysStr) {
      const isAllowed = allowedDaysStr.split(/،|,|\s+/).map(d => d.trim()).filter(Boolean).some(d => 
        normalizeStr(d) === normalizeStr(sessionDay)
      );
      if (!isAllowed) {
        alert(`عذراً، يوم (${sessionDay}) غير متاح للدكتور ${docName}. أيام عمل الدكتور: ${allowedDaysStr}`);
        return;
      }
    }

    // Time conversion
    let targetHour = parseInt(sessionHour, 10);
    if (sessionPeriod === 'مساءً' && targetHour < 12) targetHour += 12;
    if (sessionPeriod === 'صباحاً' && targetHour === 12) targetHour = 0;
    const formattedTime = `${String(targetHour).padStart(2, '0')}:${sessionMinute}`;

    // Helper to compare minutes
    const timeToMinutes = (tStr) => {
      if (!tStr) return 0;
      const clean = tStr.replace('صباحاً', '').replace('مساءً', '').trim();
      const isPm = tStr.includes('مساءً');
      const isAm = tStr.includes('صباحاً');
      const p = clean.split(':');
      if (p.length < 2) return 0;
      let h = parseInt(p[0], 10);
      const m = parseInt(p[1], 10);
      if (isPm && h < 12) h += 12;
      if (isAm && h === 12) h = 0;
      return h * 60 + m;
    };

    const startMinutes = timeToMinutes(timeFrom);
    const endMinutes = timeToMinutes(timeTo);
    const selectedMinutes = timeToMinutes(formattedTime);

    if (startMinutes && endMinutes) {
      if (selectedMinutes < startMinutes || selectedMinutes > endMinutes) {
        alert(`عذراً، الوقت المحدد خارج ساعات عمل الدكتور ${docName} (${timeFrom} - ${timeTo})`);
        return;
      }
    }

    // Collision check
    const hasCollision = orders.some(o => {
      if (o.id === sessionOrder.id) return false;
      if (o.status !== 'completed') return false; // Only check completed/confirmed sessions
      if (o.sessionDate === sessionDate && o.sessionTime === formattedTime) {
        const otherItem = o.items && o.items[0];
        if (otherItem && otherItem.doctorName === item.doctorName) {
          return true;
        }
      }
      return false;
    });

    if (hasCollision) {
      alert(`عذراً، هذا الموعد المحدد (${sessionDate} الساعة ${sessionHour}:${sessionMinute} ${sessionPeriod}) محجوز مسبقاً لزبون آخر مع د. ${docName}!`);
      return;
    }

    const sessionText = getDetailedArabicDate(sessionDate, sessionHour, sessionMinute, sessionPeriod);

    // Success -> update DB
    try {
      const orderRef = ref(database, `orders/${sessionOrder.id}`);
      const res = await updateOrderStatus(sessionOrder.id, 'completed');
      if (res && res.success) {
        await update(orderRef, {
          sessionDate,
          sessionTime: formattedTime,
          sessionText
        });
        
        if (selectedOrderDetails && selectedOrderDetails.id === sessionOrder.id) {
          setSelectedOrderDetails(prev => ({
            ...prev,
            status: 'completed',
            sessionDate,
            sessionTime: formattedTime,
            sessionText
          }));
        }
        
        alert('تم تعيين وقت الجلسة وإكمال الحجز بنجاح!');
        setShowSessionModal(false);
      }
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء حفظ الموعد: ' + e.message);
    }
  };

  // ─── Gallery (صور المعرض) state ────────────────────────────────────────────
  const [gallery, setGallery] = useState([]);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [editingGallery, setEditingGallery] = useState(null);
  const [galleryForm, setGalleryForm] = useState({ title: '', subtitle: '', image: '' });

  // ─── Load gallery images from Firebase ────────────────────────────
  useEffect(() => {
    const galRef = ref(database, 'gallery');
    const unsub = onValue(galRef, (snap) => {
      const data = snap.val();
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({
          id,
          ...val
        }));
        setGallery(list);
      } else {
        setGallery([]);
      }
    });
    return () => unsub();
  }, []);

  // ─── Load categories + products from Firebase ────────────────────────────
  useEffect(() => {
    const catRef = ref(database, 'categories');
    const unsub = onValue(catRef, (snap) => {
      const data = snap.val();
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({
          id,
          ...val,
          products: val.products
            ? Object.entries(val.products).map(([pid, p]) => ({ id: pid, ...p }))
            : []
        }));
        setCategories(list);
      } else {
        setCategories([]);
      }
    });
    return () => unsub();
  }, []);

  // ─── Category CRUD ───────────────────────────────────────────────────────
  const openAddCat = () => { setEditingCat(null); setCatForm({ name: '', icon: '' }); setShowCatModal(true); };
  const openEditCat = (cat) => { setEditingCat(cat); setCatForm({ name: cat.name, icon: cat.icon || '' }); setShowCatModal(true); };

  const saveCat = async () => {
    if (!catForm.name.trim()) return;
    if (editingCat) {
      await update(ref(database, `categories/${editingCat.id}`), { name: catForm.name, icon: catForm.icon });
    } else {
      await push(ref(database, 'categories'), { name: catForm.name, icon: catForm.icon });
    }
    setShowCatModal(false);
  };

  const deleteCat = async (catId) => {
    if (window.confirm('سيتم حذف النوع وجميع منتجاته. هل أنت متأكد؟')) {
      await remove(ref(database, `categories/${catId}`));
    }
  };

  // ─── Product CRUD ────────────────────────────────────────────────────────
  const openAddProd = (catId) => {
    setProdCatId(catId);
    setEditingProd(null);
    setProdForm({ name: '', description: '', image: '', images: [], price: '', originalPrice: '', discountPercentage: 0, sizes: '', sizeUnit: 'مقاس', discountMode: 'percent', doctors: [] });
    setTempImgUrl('');
    setSizesInput('');
    setSizeRequired(false);
    setShowProdModal(true);
  };

  const openEditProd = (catId, prod) => {
    setProdCatId(catId);
    setEditingProd(prod);
    setProdForm({
      name: prod.name || '', description: prod.description || '',
      image: prod.image || '', price: prod.price, originalPrice: prod.originalPrice || '',
      discountPercentage: prod.discountPercentage || 0,
      sizes: '', sizeUnit: prod.sizeUnit || 'مقاس',
      discountMode: (prod.price && prod.originalPrice && prod.price < prod.originalPrice) ? 'manual' : 'percent',
      images: prod.images || (prod.image ? [prod.image] : []),
      doctors: prod.doctors || []
    });
    setTempImgUrl('');
    setSizesInput(prod.sizes ? prod.sizes.join('، ') : '');
    setSizeRequired(prod.sizes && prod.sizes.length > 0 ? true : false);
    setShowProdModal(true);
  };

  const saveProd = async () => {
    if (!prodForm.price) return;

    // ❌ منع الحفظ إذا كانت الصورة blob مؤقت
    if (prodForm.image && prodForm.image.startsWith('blob:')) {
      alert('⏳ الصورة لا تزال قيد الرفع. انتظر حتى يكتمل الرفع أو احذفها واستخدم رابطاً مباشراً.');
      return;
    }
    if (prodForm.images && prodForm.images.some(img => img && img.startsWith('blob:'))) {
      alert('⏳ إحدى الصور لا تزال قيد الرفع. انتظر حتى يكتمل الرفع أو احذفها.');
      return;
    }

    // تأكيد تعيين صورة رئيسية افتراضية إذا لم تكن محددة وكانت هناك صور
    let defaultImg = prodForm.image;
    if (!defaultImg && prodForm.images && prodForm.images.length > 0) {
      defaultImg = prodForm.images[0];
    }

    const sizesArr = sizeRequired
      ? ['8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20']
      : [];

    const data = {
      name: (prodForm.name || '').trim(),
      description: prodForm.description,
      image: defaultImg,
      images: prodForm.images || [],
      price: Number(prodForm.price),
      originalPrice: Number(prodForm.originalPrice) || Number(prodForm.price),
      discountPercentage: Number(prodForm.discountPercentage) || 0,
      sizes: sizesArr,
      sizeUnit: sizeRequired ? 'مقاس' : '',
      category: categories.find(c => c.id === prodCatId)?.name || '',
      doctors: prodForm.doctors || []
    };

    if (editingProd) {
      await update(ref(database, `categories/${prodCatId}/products/${editingProd.id}`), data);
      // also update in flat products node for customer view
      await update(ref(database, `products/${editingProd.id}`), data);
    } else {
      const newRef = await push(ref(database, `categories/${prodCatId}/products`), data);
      // mirror to flat products node
      await set(ref(database, `products/${newRef.key}`), { ...data, id: newRef.key });
    }
    setShowProdModal(false);
  };

  const deleteProd = async (catId, prodId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      await remove(ref(database, `categories/${catId}/products/${prodId}`));
      await remove(ref(database, `products/${prodId}`));
    }
  };

  // ─── Gallery CRUD ────────────────────────────────────────────────────────
  const openAddGallery = () => {
    setEditingGallery(null);
    setGalleryForm({ title: '', subtitle: '', image: '' });
    setShowGalleryModal(true);
  };

  const openEditGallery = (item) => {
    setEditingGallery(item);
    setGalleryForm({ title: item.title || '', subtitle: item.subtitle || '', image: item.image || '' });
    setShowGalleryModal(true);
  };

  const saveGallery = async () => {
    if (!galleryForm.image) {
      alert('يرجى اختيار صورة أولاً');
      return;
    }
    if (galleryForm.image.startsWith('blob:')) {
      alert('⏳ الصورة لا تزال قيد الرفع. انتظر حتى يكتمل الرفع أو احذفها واستخدم رابطاً مباشراً.');
      return;
    }

    const data = {
      title: galleryForm.title.trim(),
      subtitle: galleryForm.subtitle.trim(),
      image: galleryForm.image
    };

    if (editingGallery) {
      await update(ref(database, `gallery/${editingGallery.id}`), data);
    } else {
      await push(ref(database, 'gallery'), data);
    }
    setShowGalleryModal(false);
  };

  const deleteGallery = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الصورة من المعرض؟')) {
      await remove(ref(database, `gallery/${id}`));
    }
  };

  // ─── Orders helpers ──────────────────────────────────────────────────────
  const getStatusStyle = (s) => ({
    pending:   'bg-yellow-500/20 text-yellow-400 border-yellow-500',
    completed: 'bg-green-500/20 text-green-400 border-green-500',
    cancelled: 'bg-red-500/20 text-red-400 border-red-500',
  }[s] || 'bg-gray-500/20 text-gray-400 border-gray-500');

  const getStatusText = (s) => ({ pending: 'قيد الانتظار', completed: 'مكتمل', cancelled: 'ملغي' }[s] || s);

  const totalProducts = categories.reduce((sum, c) => sum + c.products.length, 0);

  const tabs = [
    { id: 'stats',    label: 'احصائيات',   icon: BarChart2 },
    { id: 'products', label: 'الخدمات', icon: Package },
    { id: 'gallery',  label: 'صور المعرض', icon: Image },
    { id: 'orders',   label: 'الحجوزات',  icon: ShoppingBag },
    { id: 'users',    label: 'المرضى',  icon: Users },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-950 text-white" dir="rtl">

      {/* ── Top Nav ── */}
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center shadow-lg">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none bg-gradient-to-r from-slate-250 to-slate-450 bg-clip-text text-transparent">
                لوحة تحكم الأدمن
              </h1>
              <p className="text-gray-400 text-xs mt-0.5">مرحباً، {user?.name}</p>
            </div>
          </div>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-xl border border-red-500/30 transition text-sm"
          >
            <LogOut className="w-4 h-4" />
            خروج
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">

        

        {/* ── Tabs ── */}
        <div className="flex gap-1.5 sm:gap-2 mb-6 bg-gray-900 p-1 rounded-xl sm:rounded-2xl border border-gray-800 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap justify-start">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => {
                setActiveTab(t.id);
                setSelectedOrderDetails(null);
              }}
              className={`flex-1 flex-shrink-0 flex items-center justify-center gap-1 sm:gap-2 py-2 px-3 sm:py-3 sm:px-4 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-white/10 border border-white/25 text-white shadow-md backdrop-blur-sm'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <t.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            TAB: STATISTICS (احصائية)
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'stats' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-bold mb-2">الإحصائيات العامة</h2>
            
            {/* The 4 Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
              {[
                { label: 'الأنواع', value: categories.length, icon: Tag, iconBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' },
                { label: 'المنتجات', value: totalProducts, icon: Package, iconBg: 'bg-slate-500/10 border-slate-500/20 text-slate-400' },
                { label: 'الطلبات', value: orders.length, icon: ShoppingBag, iconBg: 'bg-blue-500/10 border-blue-500/20 text-blue-400' },
                { label: 'الزبائن', value: allUsers.length, icon: Users, iconBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' },
              ].map(s => (
                <div 
                  key={s.label} 
                  className="bg-gray-900/60 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-gray-800/80 flex items-center justify-between hover:border-gray-700/50 transition-all duration-300 shadow-lg"
                >
                  <div className="min-w-0 text-right">
                    <p className="text-gray-400 text-xs sm:text-sm font-medium">{s.label}</p>
                    <p className="text-xl sm:text-3xl font-extrabold text-white mt-1 leading-none">{s.value}</p>
                  </div>
                  <div className={`w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl border flex items-center justify-center flex-shrink-0 ${s.iconBg}`}>
                    <s.icon className="w-5 h-5 sm:w-7 h-7" />
                  </div>
                </div>
              ))}
            </div>

            {/* Additional Premium Dashboard Stats */}
            <div className="mt-6 max-w-2xl">
              
              {/* Orders status summary */}
              <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-6 border border-gray-800">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-350">
                  <ShoppingBag className="w-5 h-5 text-slate-300" />
                  حالة الطلبات
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gray-950 p-4 rounded-xl text-center border border-gray-850">
                    <p className="text-yellow-400/90 text-xs font-semibold mb-1">قيد الانتظار</p>
                    <p className="text-2xl font-bold text-white">
                      {orders.filter(o => o.status === 'pending').length}
                    </p>
                  </div>
                  <div className="bg-gray-950 p-4 rounded-xl text-center border border-gray-850">
                    <p className="text-green-400/90 text-xs font-semibold mb-1">مكتملة</p>
                    <p className="text-2xl font-bold text-white">
                      {orders.filter(o => o.status === 'completed').length}
                    </p>
                  </div>
                  <div className="bg-gray-950 p-4 rounded-xl text-center border border-gray-850">
                    <p className="text-red-400/90 text-xs font-semibold mb-1">ملغية</p>
                    <p className="text-2xl font-bold text-white">
                      {orders.filter(o => o.status === 'cancelled').length}
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

                {/* ══════════════════════════════════════════════════════════════════
            TAB: PRODUCTS (Categories + Products)
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'products' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">إدارة العيادات والخدمات</h2>
              <button
                onClick={openAddCat}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition shadow-md backdrop-blur-sm"
              >
                <Plus className="w-4 h-4" />
                إضافة عيادة/قسم جديد
              </button>
            </div>

            {categories.length === 0 ? (
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-16 text-center">
                <Tag className="w-16 h-16 mx-auto mb-4 text-gray-700" />
                <p className="text-gray-400 text-lg mb-2">لا يوجد أي عيادة بعد</p>
                <p className="text-gray-600 text-sm mb-6">أضف عيادة (مثل: الأسنان، الجلدية...) ثم أضف الخدمات التابعة لها</p>
                <button onClick={openAddCat} className="bg-white/10 hover:bg-white/15 border border-white/20 text-white px-8 py-3 rounded-xl font-bold transition shadow-md backdrop-blur-sm">
                  إضافة أول عيادة
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {categories.map(cat => (
                  <div key={cat.id} className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">

                    {/* Category Header */}
                    <div className="flex items-center justify-between p-5">
                      <button
                        onClick={() => setExpandedCat(expandedCat === cat.id ? null : cat.id)}
                        className="flex items-center gap-3 flex-1"
                      >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-400/20 to-slate-600/20 border border-slate-500/30 flex items-center justify-center text-slate-350">
                          {cat.icon || <Tag className="w-5 h-5" />}
                        </div>
                        <div className="text-right">
                          <h3 className="font-bold text-xs">{cat.name}</h3>
                          <p className="text-gray-400 text-xs">{cat.products.length} خدمة/جلسة</p>
                        </div>
                        <div className="mr-2 text-gray-500">
                          {expandedCat === cat.id ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                        </div>
                      </button>

                      <div className="flex items-center gap-2 mr-4">
                        <button
                          onClick={() => openAddProd(cat.id)}
                          className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-3 py-2 rounded-xl text-sm transition backdrop-blur-sm"
                        >
                          <Plus className="w-4 h-4" />
                          خدمة/جلسة
                        </button>
                        <button onClick={() => openEditCat(cat)} className="bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 p-2 rounded-xl border border-blue-500/30 transition">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => deleteCat(cat.id)} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-xl border border-red-500/30 transition">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Products List (expanded) */}
                    {expandedCat === cat.id && (
                      <div className="border-t border-gray-800 p-4">
                        {cat.products.length === 0 ? (
                          <div className="text-center py-8">
                            <Package className="w-10 h-10 mx-auto mb-2 text-gray-700" />
                            <p className="text-gray-500 text-sm">لا توجد خدمات في هذه العيادة</p>
                            <button onClick={() => openAddProd(cat.id)} className="mt-3 text-white text-sm underline">
                              أضف أول خدمة
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {cat.products.map(prod => (
                              <div key={prod.id} className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700 group hover:border-white/30 transition">
                                {/* Image */}
                                <div className="relative h-40 overflow-hidden">
                                  {prod.image ? (
                                    <img src={prod.image} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                  ) : (
                                    <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                                      <Image className="w-10 h-10 text-gray-600" />
                                    </div>
                                  )}
                                  {prod.discountPercentage > 0 && (
                                    <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                      -{prod.discountPercentage}%
                                    </span>
                                  )}
                                </div>

                                {/* Info */}
                                <div className="p-4">
                                  <h4 className="font-bold mb-1 text-white">{prod.name}</h4>
                                  {prod.description && (
                                    <p className="text-gray-400 text-xs mb-2 line-clamp-1">{prod.description}</p>
                                  )}
                                  <div className="flex items-center gap-2 mb-3">
                                    <span className="text-white font-bold">{Number(prod.price).toLocaleString()} د.ع</span>
                                    {prod.originalPrice && prod.originalPrice !== prod.price && (
                                      <span className="text-gray-500 line-through text-base">{Number(prod.originalPrice).toLocaleString()}</span>
                                    )}
                                  </div>

                                  {/* Doctor Name & Working Details */}
                                  {prod.doctors && prod.doctors.length > 0 ? (
                                    <div className="space-y-1 text-right mb-3">
                                      <p className="text-gray-400 text-[10px] font-bold">🩺 الأطباء المتوفرون:</p>
                                      {prod.doctors.map((d, i) => (
                                        <div key={i} className="bg-gray-800/40 p-2 rounded-lg border border-gray-750 text-xs">
                                          <p className="font-bold text-white">د. {d.name || 'غير مسمى'}</p>
                                          <p className="text-gray-450 text-[10px] mt-0.5">
                                            📅 {(d.days || []).join('، ') || 'لم تحدد أيام'} | 🕒 {d.timeFrom} - {d.timeTo}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-gray-500 text-xs mb-3">⚠️ لم يتم ربط أطباء بهذه الجلسة</p>
                                  )}

                                  {/* Actions */}
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => openEditProd(cat.id, prod)}
                                      className="flex-1 flex items-center justify-center gap-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 py-2 rounded-xl text-sm border border-blue-500/30 transition"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                      تعديل
                                    </button>
                                    <button
                                      onClick={() => deleteProd(cat.id, prod.id)}
                                      className="flex-1 flex items-center justify-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-2 rounded-xl text-sm border border-red-500/30 transition"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      حذف
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB: GALLERY (صور المعرض)
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'gallery' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">إدارة صور المعرض</h2>
              <button
                onClick={openAddGallery}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition shadow-md backdrop-blur-sm"
              >
                <Plus className="w-4 h-4" />
                إضافة صورة للمعرض
              </button>
            </div>

            {gallery.length === 0 ? (
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-16 text-center">
                <Image className="w-16 h-16 mx-auto mb-4 text-gray-700" />
                <p className="text-gray-400 text-lg mb-2">لا توجد صور في المعرض بعد</p>
                <p className="text-gray-600 text-sm mb-6">أضف صور المعرض التي ستظهر في السلايدر العلوي للزبون</p>
                <button onClick={openAddGallery} className="bg-white/10 hover:bg-white/15 border border-white/20 text-white px-8 py-3 rounded-xl font-bold transition shadow-md backdrop-blur-sm">
                  إضافة أول صورة
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 animate-fade-in">
                {gallery.map(item => (
                  <div key={item.id} className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden flex flex-col justify-between hover:border-yellow-500/20 transition duration-300">
                    <div className="relative h-44 w-full bg-gray-850">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div className="mb-4">
                        <h3 className="font-bold text-lg text-white mb-1 truncate">{item.title || '(بدون عنوان)'}</h3>
                        <p className="text-gray-400 text-xs line-clamp-2 h-8">{item.subtitle || '(بدون وصف)'}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditGallery(item)}
                          className="flex-1 flex items-center justify-center gap-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 py-1.5 rounded-lg text-xs font-semibold border border-blue-500/20 transition"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          تعديل
                        </button>
                        <button
                          onClick={() => deleteGallery(item.id)}
                          className="flex-1 flex items-center justify-center gap-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-1.5 rounded-lg text-xs font-semibold border border-red-500/20 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB: ORDERS
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {selectedOrderDetails ? (
              /* ── Order Details Panel ── */
              <div className="space-y-6 animate-fade-in text-right">
                {/* Back button */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedOrderDetails(null)}
                    className="flex items-center gap-2 bg-gray-800 hover:bg-gray-705 border border-gray-700 text-white px-4 py-2.5 rounded-xl transition font-semibold text-sm cursor-pointer shadow-md hover:scale-102"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>الرجوع للطلبات</span>
                  </button>
                </div>

                {/* Details card */}
                <div className="bg-gray-900 rounded-3xl p-6 border border-gray-800 space-y-6">
                  {/* Order ID & Status */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-gold-400 to-gold-600 bg-clip-text text-transparent">
                        تفاصيل الطلب #{String(selectedOrderDetails.id).slice(-6)}
                      </h2>
                      <p className="text-gray-400 text-xs sm:text-sm mt-1">
                        تاريخ الطلب: {selectedOrderDetails.createdAt ? (typeof selectedOrderDetails.createdAt === 'object' ? 'جاري التحميل...' : new Date(selectedOrderDetails.createdAt).toLocaleString('ar')) : ''}
                      </p>
                      {selectedOrderDetails.status === 'completed' && selectedOrderDetails.sessionText && (
                        <div className="mt-2.5 p-3 bg-emerald-550/10 border border-emerald-500/20 rounded-2xl inline-block">
                          <p className="text-emerald-400 font-extrabold text-sm sm:text-base flex items-center gap-1.5">
                            <span>⏰ موعد الجلسة المعين:</span>
                            <span>{selectedOrderDetails.sessionText}</span>
                          </p>
                        </div>
                      )}
                    </div>
                    <div>
                      <span className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold border ${getStatusStyle(selectedOrderDetails.status)}`}>
                        {getStatusText(selectedOrderDetails.status)}
                      </span>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-850 p-4 rounded-2xl border border-gray-800">
                      <h4 className="text-sm font-bold text-gray-300 mb-2 border-b border-gray-700/50 pb-1.5">بيانات الزبون</h4>
                      <p className="text-white font-medium text-sm">الاسم: {selectedOrderDetails.customerName}</p>
                      <p className="text-gray-400 text-xs mt-1">البريد الإلكتروني: {selectedOrderDetails.customerEmail}</p>
                    </div>

                    <div className="bg-gray-850 p-4 rounded-2xl border border-gray-800">
                      <h4 className="text-sm font-bold text-gray-300 mb-2 border-b border-gray-700/50 pb-1.5">ملاحظات الطلب</h4>
                      <p className="text-white text-sm leading-relaxed whitespace-pre-line">
                        {selectedOrderDetails.notes || 'لا توجد ملاحظات خاصة بالطلب.'}
                      </p>
                    </div>
                  </div>

                  {/* Products List */}
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4">المنتجات المطلوبة ({selectedOrderDetails.items?.length || 0})</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(selectedOrderDetails.items || []).map((item, i) => {
                        const currentStock = flatProducts[item.id]?.quantity;
                        const hasStockDefined = currentStock !== undefined && currentStock !== null && String(currentStock).trim() !== '';
                        const isOutOfStock = hasStockDefined && Number(String(currentStock).trim()) <= 0;

                        return (
                          <Link
                            key={i}
                            to={`/product/${item.id}`}
                            target="_blank"
                            className="flex gap-4 bg-gray-850 hover:bg-gray-800/80 rounded-2xl p-4 border border-gray-800 hover:border-gray-700 transition group cursor-pointer"
                            title="انقر لفتح صفحة المنتج"
                          >
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-20 h-20 object-cover rounded-xl border border-transparent shadow-sm flex-shrink-0 group-hover:scale-105 transition-transform"
                              />
                            ) : (
                              <div className="w-20 h-20 rounded-xl bg-gray-900 border border-gray-750 flex items-center justify-center flex-shrink-0">
                                <Package className="w-8 h-8 text-gray-600" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                              <h4 className="font-bold text-sm sm:text-base text-white group-hover:text-gold-400 transition-colors truncate flex items-center gap-2 flex-wrap">
                                <span>{item.name}</span>
                                {selectedOrderDetails.status === 'pending' && isOutOfStock && (
                                  <span className="text-red-500 text-[10px] font-bold bg-red-500/10 border border-red-500/25 px-2 py-0.5 rounded-full">
                                    غير متوفر (نفذت الكمية)
                                  </span>
                                )}
                              </h4>
                              {item.doctorName && (
                                <p className="text-xs text-emerald-400 mt-1 font-semibold">
                                  🩺 الطبيب المحدد: {item.doctorName}
                                </p>
                              )}
                              {item.days && (
                                <p className="text-xs text-gray-400 mt-0.5">
                                  📅 الموعد: {item.days} {item.timeFrom && ` | 🕒 ${item.timeFrom} - ${item.timeTo}`}
                                </p>
                              )}
                              <p className="text-gold-400 text-sm font-extrabold mt-1.5">{Number(item.price).toLocaleString()} د.ع</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pricing Total & Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-gray-800">
                    <div>
                      <p className="text-gray-400 text-xs sm:text-sm font-semibold">المبلغ الإجمالي المستحق:</p>
                      <p className="text-white font-black text-2xl sm:text-3xl mt-1">{Number(selectedOrderDetails.total).toLocaleString()} د.ع</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {selectedOrderDetails.status === 'pending' && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openSessionModal(selectedOrderDetails);
                            }}
                            className="flex items-center justify-center gap-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 py-3 px-5 rounded-xl border border-green-500/25 transition text-sm font-bold cursor-pointer"
                          >
                            <Calendar className="w-4 h-4" /> تعيين وقت جلسة العميل
                          </button>
                          <button
                            onClick={async (e) => {
                              e.stopPropagation();
                              await updateOrderStatus(selectedOrderDetails.id, 'cancelled');
                              setSelectedOrderDetails(prev => ({ ...prev, status: 'cancelled' }));
                            }}
                            className="flex items-center justify-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-3 px-5 rounded-xl border border-red-500/25 transition text-sm font-bold cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" /> إلغاء الطلب
                          </button>
                        </>
                      )}
                      {selectedOrderDetails.status === 'completed' && (
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            await updateOrderStatus(selectedOrderDetails.id, 'pending');
                            setSelectedOrderDetails(prev => ({ ...prev, status: 'pending' }));
                          }}
                          className="flex items-center justify-center gap-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 py-3 px-5 rounded-xl border border-yellow-500/25 transition text-sm font-bold cursor-pointer"
                        >
                          <Clock className="w-4 h-4" /> تراجع عن الإكمال
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setChatOrderId(null);
                          setSelectedUserChat(selectedOrderDetails.customerEmail);
                          setShowChat(true);
                        }}
                        className="flex items-center justify-center gap-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 py-3 px-5 rounded-xl border border-blue-500/25 transition text-sm font-bold cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" /> مراسلة الزبون
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setChatOrderId(selectedOrderDetails.id);
                          setShowChat(true);
                        }}
                        className="flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/20 text-white py-3 px-5 rounded-xl transition text-sm font-bold backdrop-blur-sm cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4 text-slate-350" /> دردشة الطلب
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-gray-900 rounded-2xl p-16 text-center border border-gray-800">
                <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-gray-700" />
                <p className="text-gray-400">لا توجد طلبات حالياً</p>
              </div>
            ) : (
              orders.map(order => (
                <div
                  key={order.id}
                  onClick={() => setSelectedOrderDetails(order)}
                  className="bg-gray-900 hover:bg-gray-850/80 rounded-2xl p-6 border border-gray-800 transition cursor-pointer hover:border-gray-700 hover:shadow-xl"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg">طلب #{String(order.id).slice(-6)}</h3>
                      <p className="text-gray-400 text-sm">{order.customerName} · {order.customerEmail}</p>
                      <p className="text-yellow-400 text-xs mt-1">
                        {order.createdAt ? (typeof order.createdAt === 'object' ? 'جاري التحميل...' : new Date(order.createdAt).toLocaleString('ar')) : ''}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyle(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    {(order.items || []).map((item, i) => {
                      const currentStock = flatProducts[item.id]?.quantity;
                      const hasStockDefined = currentStock !== undefined && currentStock !== null && String(currentStock).trim() !== '';
                      const isOutOfStock = hasStockDefined && Number(String(currentStock).trim()) <= 0;

                      return (
                        <div key={i} className="flex items-center gap-3 bg-gray-800 p-3 rounded-xl">
                          {item.image && <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />}
                          <div className="flex-1">
                            <p className="font-medium text-sm flex items-center gap-2 flex-wrap">
                              <span>{item.name}</span>
                              {order.status === 'pending' && isOutOfStock && (
                                <span className="text-red-500 text-[10px] font-bold bg-red-500/10 border border-red-500/25 px-2 py-0.5 rounded-full">
                                  غير متوفر (نفذت الكمية)
                                </span>
                              )}
                            </p>

                            <div className="text-gray-400 text-xs mt-1 space-y-0.5">
                              {item.doctorName && <p className="font-semibold text-emerald-400">👨‍⚕️ د. {item.doctorName}</p>}
                              {item.days && <p>📅 الأيام: {item.days}</p>}
                              {item.timeFrom && <p>🕒 الساعات: {item.timeFrom} - {item.timeTo}</p>}
                              <p className="font-semibold text-gray-350 mt-1">
                                سعر الجلسة: <span className="font-extrabold text-white text-sm sm:text-base">{Number(item.price).toLocaleString()} د.ع</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {order.notes && (
                    <div className="bg-gray-800 p-3 rounded-xl mb-4">
                      <p className="text-gray-400 text-xs mb-1">ملاحظات:</p>
                      <p className="text-white text-sm">{order.notes}</p>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-gray-800 flex flex-col gap-3">
                    {order.status === 'completed' && order.sessionText ? (
                      <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl w-full text-right">
                        <p className="text-emerald-400 font-extrabold text-sm sm:text-base flex items-center gap-1.5 justify-center sm:justify-start">
                          <span>⏰ موعد الجلسة المثبت:</span>
                          <span>{order.sessionText}</span>
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 text-xs sm:text-sm font-semibold">إجمالي المبلغ:</span>
                        <p className="text-white font-extrabold text-lg sm:text-xl">{Number(order.total).toLocaleString()} د.ع</p>
                      </div>
                    )}
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full">
                      {order.status === 'pending' && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openSessionModal(order);
                            }}
                            className="flex items-center justify-center gap-1 bg-green-500/10 hover:bg-green-500/20 text-green-400 py-2 px-3 rounded-xl border border-green-500/25 transition text-xs font-bold w-full sm:w-auto cursor-pointer"
                          >
                            <Calendar className="w-3.5 h-3.5" /> تعيين موعد الجلسة
                          </button>
                          <button
                            onClick={async (e) => {
                              e.stopPropagation();
                              await updateOrderStatus(order.id, 'cancelled');
                            }}
                            className="flex items-center justify-center gap-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-2 px-3 rounded-xl border border-red-500/25 transition text-xs font-bold w-full sm:w-auto cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" /> إلغاء
                          </button>
                        </>
                      )}
                      {order.status === 'completed' && (
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            await updateOrderStatus(order.id, 'pending');
                          }}
                          className="flex items-center justify-center gap-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 py-2 px-3 rounded-xl border border-yellow-500/25 transition text-xs font-bold w-full sm:w-auto cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5" /> تراجع عن الإكمال
                        </button>
                      )}
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation();
                          setChatOrderId(null);
                          setSelectedUserChat(order.customerEmail); 
                          setShowChat(true); 
                        }} 
                        className="flex items-center justify-center gap-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 py-2 px-3 rounded-xl border border-blue-500/25 transition text-xs font-bold w-full sm:w-auto cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> مراسلة
                      </button>
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation();
                          setChatOrderId(order.id);
                          setShowChat(true); 
                        }} 
                        className="flex items-center justify-center gap-1 bg-white/10 hover:bg-white/15 border border-white/20 text-white py-2 px-3 rounded-xl transition text-xs font-bold w-full sm:w-auto backdrop-blur-sm cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-slate-300" /> دردشة الطلب
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteOrder(order.id);
                        }}
                        className="flex items-center justify-center gap-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-2 px-3 rounded-xl border border-red-500/25 transition text-xs font-bold w-full sm:w-auto cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> حذف الطلب
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB: USERS
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'users' && (
          <div className="space-y-3">
            {allUsers.length === 0 ? (
              <div className="bg-gray-900 rounded-2xl p-16 text-center border border-gray-800">
                <Users className="w-16 h-16 mx-auto mb-4 text-gray-700" />
                <p className="text-gray-400">لا يوجد زبائن حالياً</p>
              </div>
            ) : (
              allUsers.map(u => (
                <div key={u.email} className="bg-gray-900 rounded-2xl p-5 border border-gray-800 flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-400/20 to-slate-600/20 border border-slate-500/30 flex items-center justify-center text-slate-300">
                      <span className="font-bold text-lg">{(u.name || u.email)[0].toUpperCase()}</span>
                    </div>
                    <div>
                      <h3 className="font-bold">{u.name}</h3>
                      <p className="text-gray-400 text-sm">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mr-16">
                    <button
                      onClick={() => { 
                        setChatOrderId(null);
                        setSelectedUserChat(u.email); 
                        setShowChat(true); 
                      }}
                      className="flex items-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 px-4 py-2 rounded-xl border border-blue-500/30 transition text-sm cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>مراسلة</span>
                    </button>
                    <button
                      onClick={() => handleDeleteCustomer(u)}
                      className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-xl border border-red-500/30 transition text-sm cursor-pointer"
                      title="حذف الزبون من الداتا"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB: SETTINGS (الإعدادات)
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'settings' && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 max-w-xl mx-auto space-y-6 animate-fade-in text-right">
            <div className="flex items-center gap-3 border-b border-gray-800 pb-4">
              <Settings className="w-6 h-6 text-white" />
              <h2 className="text-xl font-bold">إعدادات المتجر</h2>
            </div>
            
            <div className="space-y-5">
              {/* رقم الواتساب */}
              <div>
                <label className="block text-gray-300 font-semibold mb-2 text-sm">رقم الواتساب للتواصل مع العملاء</label>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="مثال: +9647700000000"
                  className="w-full bg-gray-800 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-white/40 focus:ring-2 focus:ring-white/10 outline-none transition placeholder-gray-500 text-left"
                  dir="ltr"
                />
                <p className="text-gray-400 text-xs mt-2 leading-relaxed">
                  يرجى إدخال الرقم كاملاً مع رمز الدولة (مثال: <span dir="ltr">+9647700000000</span> للعراق). سيتم تحويل الزبائن مباشرة لمحادثتك عند الضغط على زر الواتساب العائم في أسفل الصفحة.
                </p>
              </div>

              {/* خيار عرض المنتجات غير المتوفرة */}
              <div className="border-t border-gray-700 pt-4">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showOutOfStock}
                    onChange={(e) => setShowOutOfStock(e.target.checked)}
                    className="w-5 h-5 rounded bg-gray-800 border-gray-750 text-emerald-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-gray-300 font-semibold text-sm block">عرض المنتجات التي نفذت كميتها (غير المتوفرة)</span>
                    <span className="text-gray-500 text-xs mt-1 block">إذا قمت بإلغاء التحديد، سيتم إخفاء المنتجات التي تحتوي على كمية 0 أو أقل تلقائياً من صفحة المعرض الرئيسية للزبائن.</span>
                  </div>
                </label>
              </div>

              {/* فاصل */}
              <div className="border-t border-gray-700 pt-4">
                <p className="text-gray-300 font-bold text-sm mb-4 flex items-center gap-2">
                  <span className="text-lg">🌐</span> روابط شبكات التواصل الاجتماعي
                </p>
                <p className="text-gray-500 text-xs mb-4">فقط الروابط التي تُدخلها ستظهر للزبائن كأيقونات أعلى صور العرض. اتركها فارغة لإخفائها.</p>

                <div className="space-y-3">
                  {/* واتساب */}
                  <div>
                    <label className="flex items-center gap-2 text-gray-300 text-xs font-semibold mb-1.5">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-500/20 border border-green-500/30">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-green-400"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                      </span>
                      واتساب
                    </label>
                    <input type="text" dir="ltr" value={socialsForm.whatsapp}
                      onChange={e => setSocialsForm(p => ({ ...p, whatsapp: e.target.value }))}
                      placeholder="مثال: +9647700000000"
                      className="w-full bg-gray-800 text-white px-4 py-2.5 rounded-xl border border-gray-700 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/10 outline-none transition placeholder-gray-600 text-sm"
                    />
                  </div>

                  {/* انستقرام */}
                  <div>
                    <label className="flex items-center gap-2 text-gray-300 text-xs font-semibold mb-1.5">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-pink-500/20 border border-pink-500/30">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-pink-400"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                      </span>
                      انستقرام
                    </label>
                    <input type="text" dir="ltr" value={socialsForm.instagram}
                      onChange={e => setSocialsForm(p => ({ ...p, instagram: e.target.value }))}
                      placeholder="مثال: https://instagram.com/username أو username"
                      className="w-full bg-gray-800 text-white px-4 py-2.5 rounded-xl border border-gray-700 focus:border-pink-500/50 focus:ring-2 focus:ring-pink-500/10 outline-none transition placeholder-gray-600 text-sm"
                    />
                  </div>

                  {/* تيكتوك */}
                  <div>
                    <label className="flex items-center gap-2 text-gray-300 text-xs font-semibold mb-1.5">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/30">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-cyan-400"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.31 6.31 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.75a4.85 4.85 0 01-1.01-.06z"/></svg>
                      </span>
                      تيكتوك
                    </label>
                    <input type="text" dir="ltr" value={socialsForm.tiktok}
                      onChange={e => setSocialsForm(p => ({ ...p, tiktok: e.target.value }))}
                      placeholder="مثال: https://tiktok.com/@username أو @username"
                      className="w-full bg-gray-800 text-white px-4 py-2.5 rounded-xl border border-gray-700 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/10 outline-none transition placeholder-gray-600 text-sm"
                    />
                  </div>

                  {/* تلغرام */}
                  <div>
                    <label className="flex items-center gap-2 text-gray-300 text-xs font-semibold mb-1.5">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-sky-500/20 border border-sky-500/30">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-sky-400"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
                      </span>
                      تلغرام
                    </label>
                    <input type="text" dir="ltr" value={socialsForm.telegram}
                      onChange={e => setSocialsForm(p => ({ ...p, telegram: e.target.value }))}
                      placeholder="مثال: https://t.me/username أو @username"
                      className="w-full bg-gray-800 text-white px-4 py-2.5 rounded-xl border border-gray-700 focus:border-sky-500/50 focus:ring-2 focus:ring-sky-500/10 outline-none transition placeholder-gray-600 text-sm"
                    />
                  </div>

                  {/* فيسبوك */}
                  <div>
                    <label className="flex items-center gap-2 text-gray-300 text-xs font-semibold mb-1.5">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-600/20 border border-blue-600/30">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-blue-400"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                      </span>
                      فيسبوك
                    </label>
                    <input type="text" dir="ltr" value={socialsForm.facebook}
                      onChange={e => setSocialsForm(p => ({ ...p, facebook: e.target.value }))}
                      placeholder="مثال: https://facebook.com/pagename أو pagename"
                      className="w-full bg-gray-800 text-white px-4 py-2.5 rounded-xl border border-gray-700 focus:border-blue-600/50 focus:ring-2 focus:ring-blue-600/10 outline-none transition placeholder-gray-600 text-sm"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={saveSettings}
                disabled={saveSettingsLoading}
                className="w-full bg-white/10 hover:bg-white/15 border border-white/20 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-5 h-5 text-slate-300" />
                <span>{saveSettingsLoading ? 'جاري الحفظ...' : 'حفظ الإعدادات'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: Add/Edit Category
      ══════════════════════════════════════════════════════════════════════ */}
      {showCatModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700 overflow-hidden">
            <div className="bg-gradient-to-r from-slate-600 to-slate-800 p-5 flex items-center justify-between border-b border-gray-750">
              <h3 className="text-xl font-bold text-white">{editingCat ? 'تعديل نوع الخدمة' : 'إضافة نوع خدمة جديد'}</h3>
              <button onClick={() => setShowCatModal(false)} className="text-white/80 hover:text-white p-1 rounded-full transition">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <Input
                label="اسم نوع الخدمة (مثال: إزالة شعر بالليزر، تجميل أسنان...)"
                type="text"
                value={catForm.name}
                onChange={e => setCatForm(p => ({ ...p, name: e.target.value }))}
                placeholder="اسم نوع الخدمة"
              />
              <Input
                label="رمز/إيموجي الخدمة (اختياري)"
                type="text"
                value={catForm.icon}
                onChange={e => setCatForm(p => ({ ...p, icon: e.target.value }))}
                placeholder="مثال: 🦷 أو 🩺 أو ✨"
              />
              <div className="flex gap-3 pt-2">
                <button
                  onClick={saveCat}
                  className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition backdrop-blur-sm"
                >
                  <Save className="w-5 h-5" />
                  {editingCat ? 'حفظ التعديلات' : 'إضافة نوع الخدمة'}
                </button>
                <button onClick={() => setShowCatModal(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-xl font-semibold transition">
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: Add/Edit Product
      ══════════════════════════════════════════════════════════════════════ */}
      {showProdModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl border border-gray-700 overflow-hidden max-h-[95vh] flex flex-col">
            <div className="bg-gradient-to-r from-slate-600 to-slate-800 p-5 flex items-center justify-between flex-shrink-0 border-b border-gray-750">
              <h3 className="text-xl font-bold text-white">{editingProd ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h3>
              <button onClick={() => setShowProdModal(false)} className="text-white/80 hover:text-white p-1 rounded-full transition">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <Input
                label="اسم المنتج"
                type="text"
                value={prodForm.name}
                onChange={e => setProdForm(p => ({ ...p, name: e.target.value }))}
                placeholder="اسم المنتج"
              />

              <div>
                <label className="block text-gray-300 font-semibold mb-2 text-sm">الوصف</label>
                <textarea
                  value={prodForm.description}
                  onChange={e => setProdForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="أدخل وصفاً للمنتج..."
                  rows={3}
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-white/40 focus:ring-2 focus:ring-white/10 outline-none transition placeholder-gray-500 resize-none text-sm"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2 text-sm">
                  صور المنتج (يمكنك إضافة عدة صور وتحديد الصورة الافتراضية للمعرض)
                </label>

                {/* 1. Grid of uploaded images */}
                {prodForm.images && prodForm.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-right" dir="rtl">
                    {prodForm.images.map((imgUrl, idx) => {
                      const isDefault = prodForm.image === imgUrl;
                      return (
                        <div
                          key={idx}
                          className={`relative group rounded-xl overflow-hidden border-2 h-28 bg-gray-950 transition duration-200 ${
                            isDefault ? 'border-yellow-500 shadow-lg shadow-yellow-500/10' : 'border-gray-700 hover:border-gray-650'
                          }`}
                        >
                          <img src={imgUrl} alt={`Product image ${idx + 1}`} className="w-full h-full object-cover" />

                          {isDefault && (
                            <span className="absolute top-1.5 right-1.5 bg-yellow-500 text-black text-[10px] font-black px-2 py-0.5 rounded shadow-md">
                              الافتراضية
                            </span>
                          )}

                          {/* Hover Actions */}
                          <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-center gap-1.5 p-2">
                            {!isDefault && (
                              <button
                                type="button"
                                onClick={() => setProdForm(p => ({ ...p, image: imgUrl }))}
                                className="bg-yellow-500 hover:bg-yellow-650 text-black font-black text-[10px] py-1 rounded transition-all cursor-pointer"
                              >
                                تعيين كافتراضية
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setProdForm(p => {
                                  const newImages = p.images.filter(img => img !== imgUrl);
                                  let newDefault = p.image;
                                  if (isDefault) {
                                    newDefault = newImages.length > 0 ? newImages[0] : '';
                                  }
                                  return { ...p, images: newImages, image: newDefault };
                                })
                              }
                              className="bg-red-500 hover:bg-red-600 text-white font-bold text-[10px] py-1 rounded transition-all flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>حذف</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 2. Upload input for adding a new image */}
                <div className="bg-gray-800/40 border border-gray-700 rounded-2xl p-4">
                  <span className="block text-gray-400 text-xs mb-2">رفع صورة إضافية:</span>
                  <ImageUpload
                    value={tempImgUrl}
                    onChange={setTempImgUrl}
                  />

                  {tempImgUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setProdForm(p => {
                          const exists = p.images?.includes(tempImgUrl);
                          const newImages = exists ? (p.images || []) : [...(p.images || []), tempImgUrl];
                          const newDefault = p.image || tempImgUrl;
                          return { ...p, images: newImages, image: newDefault };
                        });
                        setTempImgUrl('');
                      }}
                      className="mt-3 w-full bg-white/10 hover:bg-white/15 border border-white/20 text-white py-2.5 rounded-xl font-bold text-sm transition"
                    >
                      إضافة هذه الصورة للمنتج ➕
                    </button>
                  )}
                </div>
              </div>

              <Input
                label="السعر الأصلي (د.ع) *"
                type="number"
                value={prodForm.originalPrice}
                onChange={e => {
                  const orig = e.target.value;
                  const pct = Number(prodForm.discountPercentage) || 0;
                  const discounted = orig > 0 ? Math.round(Number(orig) * (1 - pct / 100)) : '';
                  setProdForm(p => ({
                    ...p,
                    originalPrice: orig,
                    price: prodForm.discountMode === 'manual' ? p.price : discounted
                  }));
                }}
                placeholder="السعر الأصلي للمنتج"
              />

              <div>
                <label className="block text-gray-300 font-semibold mb-2 text-sm">طريقة الخصم</label>
                <div className="flex gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setProdForm(p => ({ ...p, discountMode: 'percent' }))}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition ${
                      prodForm.discountMode === 'percent'
                        ? 'bg-white/10 text-white border-white/30 backdrop-blur-sm'
                        : 'bg-gray-700 text-gray-400 border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    خصم مئوي (%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setProdForm(p => ({ ...p, discountMode: 'manual' }))}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition ${
                      prodForm.discountMode === 'manual'
                        ? 'bg-white/10 text-white border-white/30 backdrop-blur-sm'
                        : 'bg-gray-700 text-gray-400 border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    سعر يدوي
                  </button>
                </div>

                {prodForm.discountMode === 'manual' ? (
                  <Input
                    label="سعر بعد الخصم (د.ع)"
                    type="number"
                    value={prodForm.price}
                    onChange={e => setProdForm(p => ({ ...p, price: e.target.value }))}
                    placeholder="0"
                  />
                ) : (
                  <Input
                    label="نسبة الخصم %"
                    type="number"
                    value={prodForm.discountPercentage}
                    onChange={e => {
                      const pct = Math.min(100, Math.max(0, Number(e.target.value)));
                      const orig = Number(prodForm.originalPrice) || 0;
                      const discounted = orig > 0 ? Math.round(orig * (1 - pct / 100)) : '';
                      setProdForm(p => ({
                        ...p,
                        discountPercentage: e.target.value,
                        price: discounted,
                      }));
                    }}
                    placeholder="0"
                    min="0"
                    max="100"
                  />
                )}

                {/* معاينة السعر */}
                {prodForm.originalPrice && prodForm.price && Number(prodForm.price) < Number(prodForm.originalPrice) && (
                  <div className="mt-3 bg-gray-950 rounded-xl p-3 flex items-center gap-3 border border-gray-800">
                    <span className="text-gray-500 line-through text-lg">
                      {Number(prodForm.originalPrice).toLocaleString()} د.ع
                    </span>
                    <span className="text-white font-bold text-lg">
                      {Number(prodForm.price).toLocaleString()} د.ع
                    </span>
                    {prodForm.discountMode !== 'manual' && prodForm.discountPercentage > 0 && (
                      <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                        -{prodForm.discountPercentage}%
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="text-gray-300 font-bold text-sm mb-3 flex items-center justify-between">
                  <span>🩺 أطباء هذه الجلسة/الخدمة</span>
                  <button
                    type="button"
                    onClick={() => {
                      const newDoc = {
                        id: Date.now().toString(),
                        name: '',
                        days: [],
                        timeFrom: '09:00',
                        timeTo: '17:00'
                      };
                      setProdForm(p => ({ ...p, doctors: [...(p.doctors || []), newDoc] }));
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition"
                  >
                    <span>➕ إضافة طبيب</span>
                  </button>
                </p>

                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {(!prodForm.doctors || prodForm.doctors.length === 0) ? (
                    <p className="text-gray-500 text-xs text-center py-4 bg-gray-900/30 rounded-xl border border-dashed border-gray-800">لا يوجد أطباء مضافين حالياً لهذه الجلسة.</p>
                  ) : (
                    prodForm.doctors.map((doc, idx) => (
                      <div key={doc.id || idx} className="bg-gray-900/50 p-3.5 rounded-2xl border border-gray-750 space-y-3 relative">
                        {/* زر حذف الطبيب */}
                        <button
                          type="button"
                          onClick={() => {
                            setProdForm(p => ({
                              ...p,
                              doctors: p.doctors.filter(d => d.id !== doc.id)
                            }));
                          }}
                          className="absolute left-3 top-3 text-red-400 hover:text-red-300 transition"
                          title="حذف الطبيب"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div className="pl-6">
                          <label className="block text-gray-400 text-[10px] font-bold mb-1">اسم الطبيب المختص</label>
                          <input
                            type="text"
                            value={doc.name || ''}
                            onChange={e => {
                              const updated = [...prodForm.doctors];
                              updated[idx].name = e.target.value;
                              setProdForm(p => ({ ...p, doctors: updated }));
                            }}
                            placeholder="مثال: د. ريم أحمد"
                            className="w-full bg-gray-800 text-white px-3 py-2 rounded-xl border border-gray-700 focus:border-white/40 focus:ring-1 focus:ring-white/10 outline-none transition text-xs"
                          />
                        </div>

                        {/* أيام التواجد - أزرار تفاعلية */}
                        <div>
                          <label className="block text-gray-400 text-[10px] font-bold mb-1">أيام تواجد الطبيب</label>
                          <div className="flex flex-wrap gap-1" dir="rtl">
                            {['السبت', 'الأحد', 'الأثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map(day => {
                              const isSelected = doc.days && doc.days.includes(day);
                              return (
                                <button
                                  type="button"
                                  key={day}
                                  onClick={() => {
                                    const updated = [...prodForm.doctors];
                                    const currentDays = updated[idx].days || [];
                                    if (currentDays.includes(day)) {
                                      updated[idx].days = currentDays.filter(d => d !== day);
                                    } else {
                                      updated[idx].days = [...currentDays, day];
                                    }
                                    setProdForm(p => ({ ...p, doctors: updated }));
                                  }}
                                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition border ${
                                    isSelected
                                      ? 'bg-emerald-600/30 text-emerald-400 border-emerald-500/40'
                                      : 'bg-gray-850 text-gray-400 border-gray-800 hover:border-gray-700'
                                  }`}
                                >
                                  {day}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* الساعات - قائمة منسدلة مخصصة صباحاً ومساءً */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* ساعة البدء */}
                          <div className="bg-gray-850 p-3 rounded-xl border border-gray-800 space-y-2">
                            <label className="block text-gray-400 text-[10px] font-bold">ساعة البدء (من)</label>
                            {(() => {
                              // تفكيك الوقت الحالي (HH:MM)
                              const timeVal = doc.timeFrom || '09:00';
                              const [rawHour, minVal] = timeVal.split(':');
                              const hourNum = parseInt(rawHour, 10);
                              const isPm = hourNum >= 12;
                              const displayHour = hourNum % 12 === 0 ? '12' : String(hourNum % 12).padStart(2, '0');
                              const periodVal = isPm ? 'مساءً' : 'صباحاً';

                              const updateTime = (h, m, p) => {
                                let targetHour = parseInt(h, 10);
                                if (p === 'مساءً' && targetHour < 12) targetHour += 12;
                                if (p === 'صباحاً' && targetHour === 12) targetHour = 0;
                                const formattedHour = String(targetHour).padStart(2, '0');
                                const updated = [...prodForm.doctors];
                                updated[idx].timeFrom = `${formattedHour}:${m}`;
                                setProdForm(pState => ({ ...pState, doctors: updated }));
                              };

                              return (
                                <div className="flex gap-1.5 text-black">
                                  {/* الساعة */}
                                  <select
                                    value={displayHour}
                                    onChange={e => updateTime(e.target.value, minVal, periodVal)}
                                    className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-lg py-1 px-1.5 text-xs font-bold text-center cursor-pointer outline-none focus:border-emerald-500"
                                  >
                                    {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(h => (
                                      <option key={h} value={h} className="bg-gray-800 text-white">{h}</option>
                                    ))}
                                  </select>
                                  {/* الدقيقة */}
                                  <select
                                    value={minVal}
                                    onChange={e => updateTime(displayHour, e.target.value, periodVal)}
                                    className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-lg py-1 px-1.5 text-xs font-bold text-center cursor-pointer outline-none focus:border-emerald-500"
                                  >
                                    {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => (
                                      <option key={m} value={m} className="bg-gray-800 text-white">{m}</option>
                                    ))}
                                  </select>
                                  {/* الفترة (صباحاً/مساءً) */}
                                  <select
                                    value={periodVal}
                                    onChange={e => updateTime(displayHour, minVal, e.target.value)}
                                    className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-lg py-1 px-1.5 text-xs font-bold text-center cursor-pointer outline-none focus:border-emerald-500"
                                  >
                                    <option value="صباحاً" className="bg-gray-800 text-white">صباحاً</option>
                                    <option value="مساءً" className="bg-gray-800 text-white">مساءً</option>
                                  </select>
                                </div>
                              );
                            })()}
                          </div>

                          {/* ساعة الانتهاء */}
                          <div className="bg-gray-850 p-3 rounded-xl border border-gray-800 space-y-2">
                            <label className="block text-gray-400 text-[10px] font-bold">ساعة الانتهاء (إلى)</label>
                            {(() => {
                              // تفكيك الوقت الحالي (HH:MM)
                              const timeVal = doc.timeTo || '17:00';
                              const [rawHour, minVal] = timeVal.split(':');
                              const hourNum = parseInt(rawHour, 10);
                              const isPm = hourNum >= 12;
                              const displayHour = hourNum % 12 === 0 ? '12' : String(hourNum % 12).padStart(2, '0');
                              const periodVal = isPm ? 'مساءً' : 'صباحاً';

                              const updateTime = (h, m, p) => {
                                let targetHour = parseInt(h, 10);
                                if (p === 'مساءً' && targetHour < 12) targetHour += 12;
                                if (p === 'صباحاً' && targetHour === 12) targetHour = 0;
                                const formattedHour = String(targetHour).padStart(2, '0');
                                const updated = [...prodForm.doctors];
                                updated[idx].timeTo = `${formattedHour}:${m}`;
                                setProdForm(pState => ({ ...pState, doctors: updated }));
                              };

                              return (
                                <div className="flex gap-1.5 text-black">
                                  {/* الساعة */}
                                  <select
                                    value={displayHour}
                                    onChange={e => updateTime(e.target.value, minVal, periodVal)}
                                    className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-lg py-1 px-1.5 text-xs font-bold text-center cursor-pointer outline-none focus:border-emerald-500"
                                  >
                                    {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(h => (
                                      <option key={h} value={h} className="bg-gray-800 text-white">{h}</option>
                                    ))}
                                  </select>
                                  {/* الدقيقة */}
                                  <select
                                    value={minVal}
                                    onChange={e => updateTime(displayHour, e.target.value, periodVal)}
                                    className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-lg py-1 px-1.5 text-xs font-bold text-center cursor-pointer outline-none focus:border-emerald-500"
                                  >
                                    {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => (
                                      <option key={m} value={m} className="bg-gray-800 text-white">{m}</option>
                                    ))}
                                  </select>
                                  {/* الفترة (صباحاً/مساءً) */}
                                  <select
                                    value={periodVal}
                                    onChange={e => updateTime(displayHour, minVal, e.target.value)}
                                    className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-lg py-1 px-1.5 text-xs font-bold text-center cursor-pointer outline-none focus:border-emerald-500"
                                  >
                                    <option value="صباحاً" className="bg-gray-800 text-white">صباحاً</option>
                                    <option value="مساءً" className="bg-gray-800 text-white">مساءً</option>
                                  </select>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={saveProd}
                  className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-lg backdrop-blur-sm"
                >
                  <Save className="w-5 h-5" />
                  {editingProd ? 'حفظ التعديلات' : 'إضافة الخدمة'}
                </button>
                <button onClick={() => setShowProdModal(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3.5 rounded-xl font-semibold transition">
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* ── Modal: Add/Edit Gallery Slide ── */}
      {showGalleryModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-gray-800 rounded-3xl shadow-2xl max-w-lg w-full border border-gray-700 overflow-hidden my-auto animate-fade-in">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-600 to-slate-800 p-4 text-white flex items-center justify-between border-b border-gray-700">
              <h3 className="font-bold text-lg">{editingGallery ? 'تعديل صورة المعرض' : 'إضافة صورة للمعرض'}</h3>
              <button onClick={() => setShowGalleryModal(false)} className="bg-white/20 hover:bg-white/30 p-1.5 rounded-full transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-gray-300 font-semibold mb-2 text-sm">العنوان الترويجي (مثال: مجموعة الخواتم الفاخرة)</label>
                <input
                  type="text"
                  value={galleryForm.title}
                  onChange={e => setGalleryForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="أدخل عنواناً للصورة..."
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-white/40 focus:ring-2 focus:ring-white/10 outline-none transition placeholder-gray-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2 text-sm">الوصف الفرعي (مثال: تألقي بأرقى التصاميم)</label>
                <input
                  type="text"
                  value={galleryForm.subtitle}
                  onChange={e => setGalleryForm(p => ({ ...p, subtitle: e.target.value }))}
                  placeholder="أدخل وصفاً فرعياً..."
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-white/40 focus:ring-2 focus:ring-white/10 outline-none transition placeholder-gray-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2 text-sm">الصورة *</label>
                <ImageUpload
                  value={galleryForm.image}
                  onChange={url => setGalleryForm(p => ({ ...p, image: url }))}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={saveGallery}
                  className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-lg text-sm backdrop-blur-sm"
                >
                  <Save className="w-5 h-5" />
                  {editingGallery ? 'حفظ التعديلات' : 'إضافة للمعرض'}
                </button>
                <button onClick={() => setShowGalleryModal(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3.5 rounded-xl font-semibold transition text-sm">
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ── Modal: Set/Assign Customer Session Time ── */}
      {showSessionModal && sessionOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" dir="rtl">
          <div className="bg-gray-800 rounded-3xl shadow-2xl max-w-lg w-full border border-gray-700 overflow-hidden my-auto animate-fade-in text-right">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-600 to-slate-800 p-4 text-white flex items-center justify-between border-b border-gray-700">
              <h3 className="font-bold text-lg">تعيين وقت جلسة العميل</h3>
              <button onClick={() => setShowSessionModal(false)} className="bg-white/20 hover:bg-white/30 p-1.5 rounded-full transition cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            {(() => {
              const item = sessionOrder.items && sessionOrder.items[0];
              const dtInfo = getDoctorTimes(item, sessionPeriod, sessionHour);
              
              let allowedDays = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
              if (item && item.days) {
                let parsedDays = [];
                if (Array.isArray(item.days)) {
                  parsedDays = item.days;
                } else if (typeof item.days === 'string') {
                  parsedDays = item.days.split(/،|,|\s+/).map(d => d.trim()).filter(Boolean);
                }
                const normalizeDay = d => d.replace('أ', 'ا').replace('إ', 'ا');
                if (parsedDays.length > 0) {
                  allowedDays = allowedDays.filter(d => 
                    parsedDays.some(pd => normalizeDay(pd) === normalizeDay(d))
                  );
                }
              }

              return (
                <div className="p-6 space-y-5">
                  <div className="bg-gray-900/50 p-4 rounded-2xl border border-gray-750">
                    <p className="text-sm font-semibold text-white">العميل: {sessionOrder.customerName}</p>
                    {item && (
                      <div className="text-xs text-gray-400 mt-1.5 space-y-1">
                        <p>🩺 الطبيب المعالج: د. {item.doctorName || 'المختص'}</p>
                        <p>📅 الأيام المتاحة للدكتور: {item.days || 'طيلة الأسبوع'}</p>
                        <p>🕒 الساعات المتاحة للدكتور: {item.timeFrom} - {item.timeTo}</p>
                      </div>
                    )}
                  </div>

                  {/* Day selection */}
                  <div className="space-y-2.5">
                    <label className="block text-gray-305 font-bold text-sm">اختر تاريخ الجلسة:</label>
                    <input
                      type="date"
                      value={sessionDate}
                      onChange={e => setSessionDate(e.target.value)}
                      className="w-full bg-gray-900 text-white border border-gray-750 rounded-xl py-2.5 px-3 text-sm font-bold text-center outline-none focus:border-emerald-500 cursor-pointer"
                    />
                    {sessionDate && (
                      <p className="text-xs text-emerald-400 font-semibold mt-1">
                        اليوم المحدد: {getArabicDayName(sessionDate)}
                      </p>
                    )}

                    <div>
                      <p className="text-xs text-gray-400 font-bold mb-1.5">التواريخ القريبة المتاحة للدكتور:</p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[140px] overflow-y-auto p-1 bg-gray-900/40 rounded-xl border border-gray-800">
                        {getNext14Days(item && item.days).map((itemDate) => {
                          const isSelected = sessionDate === itemDate.dateStr;
                          return (
                            <button
                              key={itemDate.dateStr}
                              type="button"
                              disabled={!itemDate.isAvailable}
                              onClick={() => setSessionDate(itemDate.dateStr)}
                              className={`p-2 rounded-lg border flex flex-col items-center justify-center transition duration-200 ${
                                !itemDate.isAvailable
                                  ? 'bg-gray-950/20 border-gray-850/40 text-gray-600 cursor-not-allowed opacity-35 line-through'
                                  : isSelected
                                  ? 'bg-emerald-600/30 text-emerald-400 border-emerald-500 shadow-md shadow-emerald-500/10 font-bold'
                                  : 'bg-gray-900/60 border-gray-800 text-gray-300 hover:border-gray-700 hover:text-white cursor-pointer'
                              }`}
                            >
                              <span className="text-[10px]">{itemDate.dayName}</span>
                              <span className="text-xs font-semibold mt-0.5">{itemDate.dateDisplay}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Time selection (hour, minute, period) */}
                  <div className="space-y-2">
                    <label className="block text-gray-300 font-bold text-sm">اختر وقت البدء:</label>
                    <div className="flex gap-2 text-black">
                      {/* Hour */}
                      <select
                        value={sessionHour}
                        onChange={e => {
                          const newHour = e.target.value;
                          setSessionHour(newHour);
                          const info = getDoctorTimes(item, sessionPeriod, newHour);
                          if (info.minutes.length > 0 && !info.minutes.includes(sessionMinute)) {
                            setSessionMinute(info.minutes[0]);
                          }
                        }}
                        className="flex-1 bg-gray-900 text-white border border-gray-750 rounded-xl py-2.5 px-3 text-sm font-bold text-center cursor-pointer outline-none focus:border-emerald-500"
                      >
                        {dtInfo.hours.map(h => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>

                      {/* Minute */}
                      <select
                        value={sessionMinute}
                        onChange={e => setSessionMinute(e.target.value)}
                        className="flex-1 bg-gray-900 text-white border border-gray-750 rounded-xl py-2.5 px-3 text-sm font-bold text-center cursor-pointer outline-none focus:border-emerald-500"
                      >
                        {dtInfo.minutes.map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>

                      {/* Period */}
                      <select
                        value={sessionPeriod}
                        onChange={e => {
                          const newPeriod = e.target.value;
                          setSessionPeriod(newPeriod);
                          const info = getDoctorTimes(item, newPeriod, '01');
                          if (info.hours.length > 0) {
                            const firstHour = info.hours[0];
                            setSessionHour(firstHour);
                            const subInfo = getDoctorTimes(item, newPeriod, firstHour);
                            if (subInfo.minutes.length > 0) {
                              setSessionMinute(subInfo.minutes[0]);
                            }
                          }
                        }}
                        className="flex-1 bg-gray-900 text-white border border-gray-750 rounded-xl py-2.5 px-3 text-sm font-bold text-center cursor-pointer outline-none focus:border-emerald-500"
                      >
                        {dtInfo.periods.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={saveSessionTime}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-550 border border-emerald-500 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-lg text-sm cursor-pointer"
                    >
                      <CheckCircle className="w-5 h-5" />
                      حفظ وتأكيد الجلسة
                    </button>
                    <button
                      onClick={() => setShowSessionModal(false)}
                      className="bg-gray-700 hover:bg-gray-650 text-white px-6 py-3.5 rounded-xl font-semibold transition text-sm cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
