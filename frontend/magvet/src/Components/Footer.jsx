import './Footer.css';
import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const Footer = () => {
  const { user, openAuthModal } = useContext(AuthContext);
  const { t } = useLanguage();
  const navigate = useNavigate();

  const goToHomeSection = (sectionId) => {
    navigate('/');
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Section 1 : À propos */}
        <div className="footer-section">
          <h2 className="footer-title">MagVet</h2>
          <p className="footer-description">
            {t('footerDescription')}
          </p>
          <p className="footer-copy">&copy; {new Date().getFullYear()} MagVet. {t('rights')}</p>
          <p className="footer-credit">
            {t('developedBy')}{' '}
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
          <h3 className="footer-subtitle">{t('navigation')}</h3>
          <ul className="footer-links">
            <li><Link to="/">{t('home')}</Link></li>
            <li><Link to="/products">{t('products')}</Link></li>
            <li><button type="button" className="footer-link-btn" onClick={() => goToHomeSection('services')}>{t('services')}</button></li>
            <li><Link to="/contacts">{t('contact')}</Link></li>
            {user?.role === 'user' && <li><Link to="/cart">{t('myCart')}</Link></li>}
            {user?.role === 'admin' && <li><Link to="/admin">{t('admin')}</Link></li>}
            {!user && (
              <li>
                <button type="button" className="footer-auth-btn" onClick={() => openAuthModal('login')}>
                  {t('auth')}
                </button>
              </li>
            )}
            {user && <li><Link to="/mes-commandes">{t('orders')}</Link></li>}
            <li><Link to="/conditions-dachat">{t('terms')}</Link></li>
          </ul>
        </div>

        {/* Section 3 : Contact & réseaux sociaux */}
        <div className="footer-section">
          <h3 className="footer-subtitle">{t('contact')}</h3>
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
