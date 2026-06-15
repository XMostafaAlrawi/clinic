import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Edit2, ArrowLeft, Save, X, Package } from 'lucide-react';
import { database, ref, push, onValue, set, update, remove } from '../firebase';

export default function ProductManagement() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'خاتم',
    price: '',
    originalPrice: '',
    discountPercentage: 0,
    image: '',
    description: '',
    sizes: '',
    sizeUnit: 'مقاس'
  });

  useEffect(() => {
    if (!database) return;

    const productsRef = ref(database, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const productsList = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value
        }));
        setProducts(productsList);
      } else {
        setProducts([]);
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const productData = {
        name: (formData.name || '').trim(),
        category: formData.category,
        price: Number(formData.price),
        originalPrice: Number(formData.originalPrice) || Number(formData.price),
        discountPercentage: Number(formData.discountPercentage) || 0,
        image: formData.image,
        description: formData.description,
        sizes: formData.sizes.split(',').map(s => s.trim()),
        sizeUnit: formData.sizeUnit
      };

      if (editingProduct) {
        const productRef = ref(database, `products/${editingProduct.id}`);
        await update(productRef, productData);
      } else {
        const productsRef = ref(database, 'products');
        await push(productsRef, productData);
      }

      handleCloseModal();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('حدث خطأ أثناء حفظ المنتج');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice,
      discountPercentage: product.discountPercentage,
      image: product.image,
      description: product.description,
      sizes: product.sizes.join(', '),
      sizeUnit: product.sizeUnit
    });
    setShowModal(true);
  };

  const handleDelete = async (productId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      try {
        const productRef = ref(database, `products/${productId}`);
        await remove(productRef);
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('حدث خطأ أثناء حذف المنتج');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      category: 'خاتم',
      price: '',
      originalPrice: '',
      discountPercentage: 0,
      image: '',
      description: '',
      sizes: '',
      sizeUnit: 'مقاس'
    });
  };

  const calculateDiscountedPrice = (price, discountPercentage) => {
    if (!discountPercentage || discountPercentage === 0) return price;
    return price - (price * discountPercentage / 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 p-4 pb-24 text-white">
      {/* Header */}
      <div className="bg-gray-800 rounded-2xl shadow-xl p-6 mb-6 border border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/control-mr7')}
              className="bg-gray-700 p-2 rounded-xl hover:bg-gray-600 transition"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gold-400 to-gold-600 bg-clip-text text-transparent">
                إدارة المنتجات
              </h1>
              <p className="text-gray-400 text-sm">إضافة وتعديل وحذف المنتجات</p>
            </div>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-600 text-white px-4 py-2 rounded-xl font-semibold hover:from-gold-500 hover:to-gold-700 transition"
          >
            <Plus className="w-5 h-5" />
            إضافة منتج
          </button>
        </div>
      </div>

      {/* Products List */}
      <div className="space-y-4">
        {products.length === 0 ? (
          <div className="bg-gray-800 rounded-2xl p-8 text-center border border-gray-700">
            <Package className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400">لا توجد منتجات بعد</p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 bg-gradient-to-r from-gold-400 to-gold-600 text-white px-6 py-2 rounded-xl font-semibold"
            >
              إضافة منتج جديد
            </button>
          </div>
        ) : (
          products.map((product) => (
            <div key={product.id} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
              <div className="flex gap-4">
                <img
                  src={product.image}
                  alt={product.name || 'صورة المنتج'}
                  className="w-24 h-24 object-cover rounded-xl"
                />
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{product.name}</h3>
                  <p className="text-gray-400 text-sm">{product.category}</p>
                  <div className="flex items-center gap-3 mt-2">
                    {product.discountPercentage > 0 ? (
                      <>
                        <p className="text-white font-bold">
                          {calculateDiscountedPrice(product.price, product.discountPercentage).toLocaleString()} د.ع
                        </p>
                        <p className="text-gray-500 line-through text-lg">
                          {product.price.toLocaleString()} د.ع
                        </p>
                        <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded-full text-xs font-semibold">
                          -{product.discountPercentage}%
                        </span>
                      </>
                    ) : (
                      <p className="text-white font-bold">{product.price.toLocaleString()} د.ع</p>
                    )}
                  </div>
                  <p className="text-gray-400 text-xs mt-1">{product.description}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleEdit(product)}
                    className="bg-blue-500/20 text-blue-400 p-2 rounded-lg hover:bg-blue-500/30 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="bg-red-500/20 text-red-400 p-2 rounded-lg hover:bg-red-500/30 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-700">
            <div className="bg-gradient-to-r from-gold-400 to-gold-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
              <h3 className="text-xl font-bold">
                {editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-300 font-semibold mb-2">اسم المنتج</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2">الفئة</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition"
                >
                  <option value="خاتم">خاتم</option>
                  <option value="سوار">سوار</option>
                  <option value="تراجي">تراجي</option>
                  <option value="قلادة">قلادة</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">السعر (د.ع)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">السعر الأصلي (د.ع)</label>
                  <input
                    type="number"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                    className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2">نسبة الخصم (%)</label>
                <input
                  type="number"
                  name="discountPercentage"
                  value={formData.discountPercentage}
                  onChange={handleInputChange}
                  min="0"
                  max="100"
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2">رابط الصورة</label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2">الوصف</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition resize-none h-24"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">المقاسات (مفصولة بفاصلة)</label>
                  <input
                    type="text"
                    name="sizes"
                    value={formData.sizes}
                    onChange={handleInputChange}
                    placeholder="مثال: 16, 17, 18"
                    className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">وحدة القياس</label>
                  <select
                    name="sizeUnit"
                    value={formData.sizeUnit}
                    onChange={handleInputChange}
                    className="w-full bg-gray-700 text-white px-4 py-3 rounded-xl border border-gray-600 focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition"
                  >
                    <option value="مقاس">مقاس</option>
                    <option value="سم">سم</option>
                    <option value="جرام">جرام</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-gold-400 to-gold-600 text-white py-3 rounded-xl font-bold hover:from-gold-500 hover:to-gold-700 transition flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  {editingProduct ? 'حفظ التعديلات' : 'إضافة المنتج'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="bg-gray-700 text-white py-3 rounded-xl font-semibold hover:bg-gray-600 transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
