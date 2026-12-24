import { useEffect, useState, useRef, useContext } from 'react';
import { getProducts } from '../services/productService';
import emailjs from '@emailjs/browser';
import ProductCard from '../Components/ProductCard';
import { AuthContext } from '../contexts/AuthContext';
import { getApiUrl } from '../config/api';
import './Home.css';

const Home = () => {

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
        <h1>Bienvenue chez Mychop</h1>
        <p>Vêtements tendances pour homme et femme</p>
        <button
          type="button"
          className="btn-hero"
          onClick={() => document.getElementById('produits')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Voir nos produits
        </button>
      </section>

      {/* Services */}
      <section id="services" className="services-section">
        <h2>Nos Services</h2>
        <div className="services-grid">
          <div className="service-card">
            <h3>Livraison rapide</h3>
            <p>Expédition sous 24h partout en Algérie.</p>
          </div>
          <div className="service-card">
            <h3>Qualité garantie</h3>
            <p>Produits soigneusement sélectionnés pour leur qualité.</p>
          </div>
          <div className="service-card">
            <h3>Satisfait ou remboursé</h3>
            <p>Retour possible sous 7 jours.</p>
          </div>
        </div>
      </section>

      {/* Produits */}
      <section id="produits" className="products-section">
        <h2>Nos Produits</h2>
        <div className="products-grid">
          {loadingProducts ? (
            <p>Chargement des produits...</p>
          ) : productError ? (
            <p>{productError}</p>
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
            <p>Aucun produit disponible pour le moment.</p>
          )}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="contact-section">
        <h2>Contactez-nous</h2>
        <form ref={formRef} onSubmit={sendEmail} className="contact-form">
          <input
            type="text"
            name="user_name"
            placeholder="Votre nom"
            required
            value={contactData.nom}
            onChange={handleContactChange}
          />
          <input
            type="email"
            name="user_email"
            placeholder="Votre email"
            required
            value={contactData.email}
            onChange={handleContactChange}
          />
          <textarea
            name="message"
            placeholder="Votre message"
            rows="5"
            required
            value={contactData.message}
            onChange={handleContactChange}
          />
          <button type="submit">Envoyer</button>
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
