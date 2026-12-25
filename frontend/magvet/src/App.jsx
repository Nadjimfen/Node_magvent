import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './pages/Home';
import ProductList from './pages/ProductList';
import AddProduct from './Components/AddProduct';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/Login';
import Register from './pages/Register';
import Header from './Components/Header';
import Admin from './pages/Admin';
import UserManager from './Components/UserManager';
import ProductManager from './Components/ProductManager';
import Cart from './pages/Cart';
import Services from "./Components/Services";
import Contact from "./Components/Contact";
import Product from './Components/ProductDisplay';
import EditProduct from './pages/EditProduct';
import CategoryManager from './Components/CategoryManager';
import ProtectedRoute from './Components/ProtectedRoute';
import AdminCarts from './Components/AdminCarts';
import AuthModal from './Components/AuthModal';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import PurchaseTerms from './pages/PurchaseTerms';
import AdminOrders from './pages/AdminOrders';


<Routes>
  {/* Autres routes */}
  <Route path="/edit-product/:id" element={<EditProduct />} />
</Routes>


function App() {
  const location = useLocation();

  useEffect(() => {
    document.title = 'MyChop';
    const currentRoute = `${location.pathname}${location.search}${location.hash}`;
    sessionStorage.setItem('lastRoute', currentRoute);

    if (location.hash) {
      window.setTimeout(() => {
        document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header global */}
      <Header />
      <AuthModal />

      {/* Routes principales */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/service" element={<Services />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/add-product" element={<ProtectedRoute role="admin"><AddProduct /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<ProtectedRoute role="admin"><Admin /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute role="admin"><ProductManager /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute role="admin"><UserManager /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute role="admin"><CategoryManager /></ProtectedRoute>} />
        <Route path="/admin/carts" element={<ProtectedRoute role="admin"><AdminCarts /></ProtectedRoute>} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/mes-commandes" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
        <Route path="/conditions-dachat" element={<PurchaseTerms />} />
        <Route path="/contacts" element={<Contact />} />
        <Route path="/admin/orders" element={<ProtectedRoute role="admin"><AdminOrders /></ProtectedRoute>} />
        <Route path="/edit-product/:id" element={<ProtectedRoute role="admin"><EditProduct /></ProtectedRoute>} />
      </Routes>

      {/* ✅ DOIT être en dehors de <Routes> */}
      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
}

export default App;
