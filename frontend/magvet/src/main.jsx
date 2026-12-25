
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './pages/AuthContext.jsx';
import { CartProvider } from './contexts/CartContext.jsx'; 
import Footer from './Components/Footer.jsx'
import axios from 'axios';

const token = localStorage.getItem('token') || sessionStorage.getItem('token');
if (token) {
  axios.defaults.headers.common.Authorization = `Bearer ${token}`;
}

const savedRoute = sessionStorage.getItem('lastRoute') || '/';
window.history.replaceState({}, '', '/');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MemoryRouter initialEntries={[savedRoute]}>
    <AuthProvider> {/* ✅ DOIT être tout en haut */}
      <CartProvider>
      <App />
      <Footer/>
       
      </CartProvider>
    </AuthProvider>
    </MemoryRouter>
  </React.StrictMode>
);
