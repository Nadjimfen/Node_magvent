import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { FaBars, FaTimes, FaUserCircle, FaMoon, FaSun, FaGlobe } from "react-icons/fa";
import { useCart } from '../contexts/CartContext.js';
import axios from 'axios';
import { getApiUrl } from '../config/api';
import './Header.css'; 

const Header = () => {
  const { user, logout, openAuthModal } = useContext(AuthContext);
  const navigate = useNavigate();
  const { cartItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [language, setLanguage] = useState(() => localStorage.getItem("language") || "fr");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCategories = () => axios.get(getApiUrl('categories'))
      .then((res) => setCategories(res.data))
      .catch((err) => console.error('Erreur chargement catégories :', err));

    loadCategories();
    window.addEventListener('categoriesChanged', loadCategories);

    return () => window.removeEventListener('categoriesChanged', loadCategories);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    localStorage.setItem("language", language);
  }, [language]);

  const labels = {
    fr: {
      products: "Produits", contact: "Contact", services: "Nos Services",
      category: "Categorie", cart: "Panier", add: "Ajouter", admin: "Espace Admin",
      logout: "Deconnexion", auth: "Se connecter / S'inscrire", orders: "Mes commandes"
    },
    en: {
      products: "Products", contact: "Contact", services: "Our Services",
      category: "Category", cart: "Cart", add: "Add", admin: "Admin Area",
      logout: "Logout", auth: "Sign in / Sign up", orders: "My orders"
    },
    ar: {
      products: "المنتجات", contact: "اتصل بنا", services: "خدماتنا",
      category: "الفئة", cart: "السلة", add: "إضافة", admin: "مساحة المدير",
      logout: "تسجيل الخروج", auth: "تسجيل الدخول / إنشاء حساب", orders: "طلباتي"
    }
  }[language];

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const handleCategoryChange = (e) => {
    const selectedCategory = e.target.value;
    if (selectedCategory) {
      navigate(`/products?category=${selectedCategory}`);
    }
  };

  return (
    <header className="header">
      <div className="logo">
        <Link to="/">MyChop</Link>
      </div>

      <button
        type="button"
        className="hamburger-btn"
        aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </button>

      <nav className={`nav ${menuOpen ? "nav-open" : ""}`}>
        <Link to="/products" onClick={() => setMenuOpen(false)}>{labels.products}</Link>
        <Link to="/contacts" onClick={() => setMenuOpen(false)}>{labels.contact}</Link>
        <Link to="/service" onClick={() => setMenuOpen(false)}>{labels.services}</Link>

        <select onChange={handleCategoryChange} className="category-select">
          <option value="">{labels.category}</option>
          {categories.map((category) => (
            <option key={category._id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>

        {user?.role === "user" && (
          <Link to="/cart" className="cart-link" onClick={() => setMenuOpen(false)}>
          🛒 {labels.cart}
          {cartItems.length > 0 && (
            <span className="cart-badge-inline">{cartItems.length}</span>
          )}
        </Link>
        
        )}

        {user?.role === "admin" && (
          <>
            <Link to="/add-product" onClick={() => setMenuOpen(false)}>{labels.add}</Link>
            <Link to="/admin" className="admin-link" onClick={() => setMenuOpen(false)}>{labels.admin}</Link>
          </>
        )}

        {user ? (
          <div className="user-info">
            <FaUserCircle className="user-icon" />
            <span className="username">{user.username}</span>
            {user.role !== 'admin' && (
              <Link to="/mes-commandes" onClick={() => setMenuOpen(false)}>{labels.orders}</Link>
            )}
            <button onClick={handleLogout} className="logout-btn">{labels.logout}</button>
          </div>
        ) : (
          <button
            type="button"
            className="auth-header-btn"
            onClick={() => {
              setMenuOpen(false);
              openAuthModal('login');
            }}
          >
            {labels.auth}
          </button>
        )}

        <div className="header-tools">
          <label className="language-control" aria-label="Choisir la langue">
            <FaGlobe />
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="language-select"
              aria-label="Langue"
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
              <option value="ar">AR</option>
            </select>
          </label>

          <button
            type="button"
            className="theme-btn"
            onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Activer le mode clair" : "Activer le mode sombre"}
          >
            {theme === "dark" ? <FaSun /> : <FaMoon />}
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Header;
