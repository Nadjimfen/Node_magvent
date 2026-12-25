import './Footer.css';
import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

const Footer = () => {
  const { user, openAuthModal } = useContext(AuthContext);
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Section 1 : À propos */}
        <div className="footer-section">
          <h2 className="footer-title">MagVet</h2>
          <p className="footer-description">
            Vêtements tendance pour hommes et femmes. Livraison rapide et qualité garantie.
          </p>
          <p className="footer-copy">&copy; {new Date().getFullYear()} MagVet. Tous droits réservés.</p>
          <p className="footer-credit">
            Développé par{' '}
            <a
              href="https://nadjimportfolioreact.vercel.app"
              target="_blank"
              rel="noreferrer"
            >
              Fennouch Nadjim — Développeur web
            </a>
          </p>
        </div>

        {/* Section 2 : Liens utiles */}
        <div className="footer-section">
          <h3 className="footer-subtitle">Navigation</h3>
          <ul className="footer-links">
            <li><Link to="/">Accueil</Link></li>
            <li><Link to="/products">Produits</Link></li>
            <li><Link to="/contacts">Contact</Link></li>
            {!user && (
              <li>
                <button type="button" className="footer-auth-btn" onClick={() => openAuthModal('login')}>
                  Se connecter / S’inscrire
                </button>
              </li>
            )}
            {user && <li><Link to="/mes-commandes">Mes commandes</Link></li>}
            <li><Link to="/conditions-dachat">Conditions d’achat</Link></li>
          </ul>
        </div>

        {/* Section 3 : Contact & réseaux sociaux */}
        <div className="footer-section">
          <h3 className="footer-subtitle">Contact</h3>
          <p><i className="fas fa-envelope"></i> contact@magvet.com</p>
          <p><i className="fas fa-phone-alt"></i> +213 540138503</p>
          <div className="footer-socials">
            <a href="https://facebook.com" target="_blank" rel="noreferrer">
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer">
              <i className="fab fa-twitter"></i>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
