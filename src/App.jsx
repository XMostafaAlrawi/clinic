import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import Products from './pages/Products';
import Cart from './pages/Cart';
import ProductDetails from './pages/ProductDetails';
import ProductManagement from './pages/ProductManagement';
import ChatModal from './components/ChatModal';
import WhatsAppButton from './components/WhatsAppButton';
import CartDrawer from './components/CartDrawer';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Products />} />
          <Route path="/login" element={<Login />} />
          <Route path="/control-mr7" element={<AdminDashboard />} />
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/product-management" element={<ProductManagement />} />
        </Routes>
        <ChatModal />
        <WhatsAppButton />
        <CartDrawer />
      </Router>
    </AuthProvider>
  );
}

export default App;
