import { useEffect, useState, useRef, useContext } from 'react';
import { getProducts } from '../services/productService';
import emailjs from '@emailjs/browser';
import ProductCard from '../Components/ProductCard';
import { AuthContext } from '../contexts/AuthContext';
import { getApiUrl } from '../config/api';
import { useLanguage } from '../contexts/LanguageContext';
import './Home.css';

const Home = () => {
  const { t } = useLanguage();

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState('');
  const formRef = useRef();
  const { user } = useContext(AuthContext);
  
  const [contactData, setContactData] = useState({
    nom: '',
    email: '',
    message: '',
  });

  // 🔁 Charger les produits au démarrage
  useEffect(() => {
    setLoadingProducts(true);
    setProductError('');
    getProducts()
      .then(res => setProducts(res.data))
      .catch((err) => {
        console.error(err);
        setProductError('Impossible de charger les produits.');
      })
      .finally(() => setLoadingProducts(false));
  }, []);

  // ✅ Ajouter au panier (avec envoi vers backend + contexte)
  
  const handleAddToCart = async (product) => {
    if (!user || !user._id) {
      alert("Utilisateur non connecté !");
      return;
    }
  
    try {
      const res = await fetch(getApiUrl('cart'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user._id,
          product,
        }),
      });
  
      const data = await res.json();
  
      if (data.success) {
        alert(`${product.name} ajouté au panier !`);
        
        
      } else {
        alert('Erreur lors de l’ajout au panier.');
      }
    } catch (error) {
      console.error("Erreur ajout panier:", error);
      alert("Erreur serveur ou réseau.");
    }
  };
  

  // 💬 Contact
  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactData(prev => ({ ...prev, [name]: value }));
  };

  // 📧 EmailJS
  const sendEmail = (e) => {
    e.preventDefault();
    emailjs.sendForm(
      'service_c4f5t8b',
      'template_1wcrdmc',
      formRef.current,
      'pGDJ1V5zuo-oRgc9n'
    ).then(
      () => {
        alert('Message envoyé avec succès !');
        formRef.current.reset();
      },
      (error) => {
        console.error(error.text);
        alert("Erreur lors de l'envoi.");
      }
    );
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <section id="hero" className="hero-section">
        <h1>{t('welcome')}</h1>
        <p>{t('heroText')}</p>
        <button
          type="button"
          className="btn-hero"
          onClick={() => document.getElementById('produits')?.scrollIntoView({ behavior: 'smooth' })}
        >
          {t('viewProducts')}
        </button>
      </section>

      {/* Services */}
      <section id="services" className="services-section">
        <h2>{t('services')}</h2>
        <div className="services-grid">
          <div className="service-card">
            <h3>{t('fastDelivery')}</h3>
            <p>{t('fastDeliveryText')}</p>
          </div>
          <div className="service-card">
            <h3>{t('quality')}</h3>
            <p>{t('qualityText')}</p>
          </div>
          <div className="service-card">
            <h3>{t('satisfied')}</h3>
            <p>{t('satisfiedText')}</p>
          </div>
        </div>
      </section>

      {/* Produits */}
      <section id="produits" className="products-section">
        <h2>{t('products')}</h2>
        <div className="products-grid">
          {loadingProducts ? (
            <p>{t('loadingProducts')}</p>
          ) : productError ? (
            <p>{productError || t('loadError')}</p>
          ) : products.length > 0 ? (
            products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onButtonClick={() => handleAddToCart(product)}
                buttonLabel="Ajouter au panier"
              />
              
            ))
          ) : (
            <p>{t('noProducts')}</p>
          )}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="contact-section">
        <h2>{t('contactUs')}</h2>
        <form ref={formRef} onSubmit={sendEmail} className="contact-form">
          <input
            type="text"
            name="user_name"
            placeholder={t('yourName')}
            required
            value={contactData.nom}
            onChange={handleContactChange}
          />
          <input
            type="email"
            name="user_email"
            placeholder={t('yourEmail')}
            required
            value={contactData.email}
            onChange={handleContactChange}
          />
          <textarea
            name="message"
            placeholder={t('yourMessage')}
            rows="5"
            required
            value={contactData.message}
            onChange={handleContactChange}
          />
          <button type="submit">{t('send')}</button>
        </form>
      </section>

      {/* Footer */}
      {/* <footer className="footer">
        <p>&copy; {new Date().getFullYear()} MagVet. Tous droits réservés.</p>
      </footer> */}
    </div>
  );
};

export default Home;
