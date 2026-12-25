import { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  FaCalendarAlt,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaMapMarkerAlt,
  FaTimes,
  FaUser
} from 'react-icons/fa';
import { AuthContext } from '../contexts/AuthContext';
import { getApiUrl } from '../config/api';
import './AuthModal.css';
import { useLanguage } from '../contexts/LanguageContext';

const emptyRegister = {
  username: '',
  datenaissance: '',
  email: '',
  password: '',
  confirmation: '',
  adresse: {
    rue: '',
    numero: '',
    ville: '',
    codePostal: '',
    pays: ''
  }
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AuthModal = ({ forceOpen = false, initialTab = 'login', routeModal = false }) => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { login, authModal, closeAuthModal } = useContext(AuthContext);
  const [tab, setTab] = useState(initialTab);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [remember, setRemember] = useState(false);
  const [registerForm, setRegisterForm] = useState(emptyRegister);
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState({});
  const [status, setStatus] = useState('');
  const [serverError, setServerError] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const cardRef = useRef(null);

  const isOpen = forceOpen || authModal.open;
  const effectiveInitialTab = forceOpen ? initialTab : (authModal.tab || initialTab);

  useEffect(() => {
    if (!isOpen) return undefined;

    setTab(effectiveInitialTab);
    setStatus('');
    setServerError('');
    setTouched({});
    setForgotMode(false);
    setForgotEmail('');
    setForgotMessage('');
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeAuthModal();
        if (routeModal) navigate('/');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, effectiveInitialTab, routeModal, closeAuthModal, navigate]);

  useEffect(() => {
    if (isOpen && cardRef.current) {
      const firstInput = cardRef.current.querySelector('input');
      window.setTimeout(() => firstInput?.focus(), 250);
    }
  }, [isOpen, tab]);

  if (!isOpen) return null;

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setStatus('');
    setServerError('');
    setTouched({});
    setForgotMode(false);
    setForgotEmail('');
    setForgotMessage('');
  };

  const close = () => {
    closeAuthModal();
    if (routeModal) navigate('/');
  };

  const loginErrors = {
    email: !loginForm.email
      ? 'L’adresse e-mail est requise'
      : !emailPattern.test(loginForm.email)
        ? 'Saisissez une adresse e-mail valide'
        : '',
    password: loginForm.password ? '' : 'Le mot de passe est requis'
  };

  const registerErrors = {
    username: registerForm.username.trim().length < 2 ? 'Saisissez votre nom complet' : '',
    datenaissance: registerForm.datenaissance ? '' : 'La date de naissance est requise',
    email: !registerForm.email
      ? 'L’adresse e-mail est requise'
      : !emailPattern.test(registerForm.email)
        ? 'Saisissez une adresse e-mail valide'
        : '',
    password: registerForm.password.length < 8
      ? 'Minimum 8 caractères'
      : '',
    confirmation: registerForm.confirmation
      ? (registerForm.confirmation === registerForm.password ? '' : 'Les mots de passe ne correspondent pas')
      : 'Confirmez votre mot de passe',
    rue: registerForm.adresse.rue ? '' : 'La rue est requise',
    numero: registerForm.adresse.numero ? '' : 'Le numéro est requis',
    ville: registerForm.adresse.ville ? '' : 'La ville est requise',
    codePostal: registerForm.adresse.codePostal ? '' : 'Le code postal est requis',
    pays: registerForm.adresse.pays ? '' : 'Le pays est requis'
  };

  const passwordScore = () => {
    const value = registerForm.password;
    if (!value) return 0;
    let score = 0;
    if (value.length >= 8) score += 1;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
    if (/\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;
    return score;
  };

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginForm((current) => ({ ...current, [name]: value }));
  };

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    if (name in registerForm.adresse) {
      setRegisterForm((current) => ({
        ...current,
        adresse: { ...current.adresse, [name]: value }
      }));
    } else {
      setRegisterForm((current) => ({ ...current, [name]: value }));
    }
  };

  const markTouched = (name) => {
    setTouched((current) => ({ ...current, [name]: true }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setTouched({ email: true, password: true });
    if (loginErrors.email || loginErrors.password) {
      setStatus('error');
      return;
    }

    setStatus('loading');
    setServerError('');
    try {
      const response = await axios.post(getApiUrl('auth/login'), {
        email: loginForm.email.trim().toLowerCase(),
        password: loginForm.password
      });
      const userData = response.data.user;
      login(userData, remember);
      if (remember) {
        localStorage.setItem('token', response.data.token);
        sessionStorage.removeItem('token');
      } else {
        sessionStorage.setItem('token', response.data.token);
        localStorage.removeItem('token');
      }
      axios.defaults.headers.common.Authorization = `Bearer ${response.data.token}`;
      setStatus('success');
      window.setTimeout(() => {
        close();
        navigate(userData.role === 'admin' ? '/admin' : '/');
      }, 300);
    } catch (error) {
      setStatus('error');
      setServerError(error.response?.data?.message || 'Erreur de connexion');
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    const allRegisterFields = Object.keys(registerErrors);
    setTouched(Object.fromEntries(allRegisterFields.map((name) => [name, true])));
    if (Object.values(registerErrors).some(Boolean)) {
      setStatus('error');
      return;
    }

    setStatus('loading');
    setServerError('');
    try {
      const { confirmation, ...payload } = registerForm;
      void confirmation;
      await axios.post(getApiUrl('auth/register'), payload);
      setStatus('success');
      window.setTimeout(() => {
        setRegisterForm(emptyRegister);
        setStatus('');
        switchTab('login');
      }, 300);
    } catch (error) {
      setStatus('error');
      setServerError(error.response?.data?.error || error.response?.data?.message || 'Erreur inscription');
    }
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    if (!emailPattern.test(forgotEmail.trim())) {
      setStatus('error');
      setServerError(
        language === 'en'
          ? 'Enter a valid email address'
          : language === 'ar'
            ? 'أدخل بريداً إلكترونياً صالحاً'
            : 'Saisissez une adresse e-mail valide'
      );
      return;
    }

    setStatus('loading');
    setServerError('');
    setForgotMessage('');
    try {
      const response = await axios.post(getApiUrl('auth/forgot-password'), {
        email: forgotEmail.trim().toLowerCase()
      });
      setStatus('success');
      setForgotMessage(response.data.message);
    } catch (error) {
      setStatus('error');
      setServerError(error.response?.data?.message || 'Erreur lors de la demande');
    }
  };

  const togglePassword = (name) => {
    setShowPassword((current) => ({ ...current, [name]: !current[name] }));
  };

  const score = passwordScore();
  const scoreLabels = ['Très faible', 'Faible', 'Moyen', 'Bon', 'Fort'];

  return (
    <div className="auth-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <section
        ref={cardRef}
        className={`auth-card ${status === 'error' ? 'auth-card-error' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        <button type="button" className="auth-close" onClick={close} aria-label="Fermer">
          <FaTimes />
        </button>

        <div className="auth-tabs" role="tablist" aria-label="Authentification">
          <span className={`auth-tab-indicator ${tab === 'register' ? 'auth-tab-indicator-register' : ''}`} />
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            className={tab === 'login' ? 'active' : ''}
            onClick={() => switchTab('login')}
          >
            {language === 'en' ? 'Sign in' : language === 'ar' ? 'تسجيل الدخول' : 'Connexion'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            className={tab === 'register' ? 'active' : ''}
            onClick={() => switchTab('register')}
          >
            {language === 'en' ? 'Sign up' : language === 'ar' ? 'إنشاء حساب' : 'Inscription'}
          </button>
        </div>

        <h2 id="auth-title">{tab === 'login' ? t('welcome') : (language === 'en' ? 'Create your account' : language === 'ar' ? 'إنشاء حسابك' : 'Créer votre compte')}</h2>

        <div className="auth-form-stage">
          {forgotMode ? (
            <form className="auth-form auth-form-enter" onSubmit={handleForgotPassword} noValidate>
              <h3 className="auth-forgot-title">{t('forgotTitle')}</h3>
              <p className="auth-forgot-text">{t('forgotText')}</p>
              <div className="floating-field">
                <FaEnvelope className="field-icon" />
                <input
                  id="forgot-email"
                  type="email"
                  name="forgotEmail"
                  value={forgotEmail}
                  onChange={(event) => setForgotEmail(event.target.value)}
                  placeholder=" "
                />
                <label htmlFor="forgot-email">
                  {language === 'en' ? 'Email address' : language === 'ar' ? 'البريد الإلكتروني' : 'Adresse e-mail'}
                </label>
              </div>
              {forgotMessage && <p className="auth-forgot-success" role="status">{forgotMessage}</p>}
              {serverError && <p className="server-error" role="alert">{serverError}</p>}
              <button type="submit" className="auth-submit" disabled={status === 'loading'}>
                {status === 'loading' ? <span className="auth-spinner" /> : t('sendResetLink')}
              </button>
              <button
                type="button"
                className="auth-back-link"
                onClick={() => {
                  setForgotMode(false);
                  setForgotMessage('');
                  setServerError('');
                  setStatus('');
                }}
              >
                {t('backToLogin')}
              </button>
            </form>
          ) : tab === 'login' ? (
            <form className="auth-form auth-form-enter" onSubmit={handleLogin} noValidate>
              <div className="floating-field">
                <FaEnvelope className="field-icon" />
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  value={loginForm.email}
                  onChange={handleLoginChange}
                  onBlur={() => markTouched('email')}
                  placeholder=" "
                  aria-invalid={Boolean(touched.email && loginErrors.email)}
                  aria-describedby="login-email-error"
                />
                <label htmlFor="login-email">Adresse e-mail</label>
              </div>
              {touched.email && loginErrors.email && (
                <p className="field-error" id="login-email-error">{loginErrors.email}</p>
              )}

              <div className="floating-field">
                <FaLock className="field-icon" />
                <input
                  id="login-password"
                  type={showPassword.login ? 'text' : 'password'}
                  name="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  onBlur={() => markTouched('password')}
                  placeholder=" "
                  aria-invalid={Boolean(touched.password && loginErrors.password)}
                  aria-describedby="login-password-error"
                />
                <label htmlFor="login-password">Mot de passe</label>
                <button type="button" className="password-toggle" onClick={() => togglePassword('login')} aria-label={showPassword.login ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
                  {showPassword.login ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {touched.password && loginErrors.password && (
                <p className="field-error" id="login-password-error">{loginErrors.password}</p>
              )}

              <div className="auth-options">
                <label className="remember-option">
                  <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                  <span>Se souvenir de moi</span>
                </label>
                <button
                  type="button"
                  className="forgot-password"
                  onClick={() => {
                    setForgotMode(true);
                    setForgotEmail(loginForm.email);
                    setForgotMessage('');
                    setServerError('');
                    setStatus('');
                  }}
                >
                  {t('forgotPassword')}
                </button>
              </div>

              {serverError && <p className="server-error" role="alert">{serverError}</p>}
              <button type="submit" className="auth-submit" disabled={status === 'loading'}>
                {status === 'loading' ? <span className="auth-spinner" /> : status === 'success' ? 'Connexion réussie' : 'Se connecter'}
              </button>
            </form>
          ) : (
            <form className="auth-form auth-form-enter" onSubmit={handleRegister} noValidate>
              <div className="auth-fields-grid">
                <div>
                  <div className="floating-field">
                    <FaUser className="field-icon" />
                    <input id="register-username" type="text" name="username" value={registerForm.username} onChange={handleRegisterChange} onBlur={() => markTouched('username')} placeholder=" " />
                    <label htmlFor="register-username">Nom</label>
                  </div>
                  {touched.username && registerErrors.username && <p className="field-error">{registerErrors.username}</p>}
                </div>

                <div>
                  <div className="floating-field">
                    <FaCalendarAlt className="field-icon" />
                    <input id="register-birthdate" type="date" name="datenaissance" value={registerForm.datenaissance} onChange={handleRegisterChange} onBlur={() => markTouched('datenaissance')} />
                    <label className="date-label" htmlFor="register-birthdate">Date de naissance</label>
                  </div>
                  {touched.datenaissance && registerErrors.datenaissance && <p className="field-error">{registerErrors.datenaissance}</p>}
                </div>

                <div>
                  <div className="floating-field">
                    <FaEnvelope className="field-icon" />
                    <input id="register-email" type="email" name="email" value={registerForm.email} onChange={handleRegisterChange} onBlur={() => markTouched('email')} placeholder=" " />
                    <label htmlFor="register-email">Adresse e-mail</label>
                  </div>
                  {touched.email && registerErrors.email && <p className="field-error">{registerErrors.email}</p>}
                </div>

                <div>
                  <div className="floating-field">
                    <FaLock className="field-icon" />
                    <input id="register-password" type={showPassword.register ? 'text' : 'password'} name="password" value={registerForm.password} onChange={handleRegisterChange} onBlur={() => markTouched('password')} placeholder=" " />
                    <label htmlFor="register-password">Mot de passe</label>
                    <button type="button" className="password-toggle" onClick={() => togglePassword('register')} aria-label={showPassword.register ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
                      {showPassword.register ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {touched.password && registerErrors.password && <p className="field-error">{registerErrors.password}</p>}
                  {registerForm.password && (
                    <div className="password-strength" aria-label={`Force du mot de passe : ${scoreLabels[score]}`}>
                      <div className="password-strength-bars">
                        {[1, 2, 3, 4].map((level) => <span key={level} className={score >= level ? `score-${score}` : ''} />)}
                      </div>
                      <span>{scoreLabels[score]}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="floating-field">
                    <FaLock className="field-icon" />
                    <input id="register-confirmation" type={showPassword.confirmation ? 'text' : 'password'} name="confirmation" value={registerForm.confirmation} onChange={handleRegisterChange} onBlur={() => markTouched('confirmation')} placeholder=" " />
                    <label htmlFor="register-confirmation">Confirmation</label>
                    <button type="button" className="password-toggle" onClick={() => togglePassword('confirmation')} aria-label={showPassword.confirmation ? 'Masquer la confirmation' : 'Afficher la confirmation'}>
                      {showPassword.confirmation ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {touched.confirmation && registerErrors.confirmation && <p className="field-error">{registerErrors.confirmation}</p>}
                </div>

                {[
                  ['rue', 'Rue', 'text'],
                  ['numero', 'Numéro', 'text'],
                  ['ville', 'Ville', 'text'],
                  ['codePostal', 'Code postal', 'text'],
                  ['pays', 'Pays', 'text']
                ].map(([name, label]) => (
                  <div key={name}>
                    <div className="floating-field">
                      <FaMapMarkerAlt className="field-icon" />
                      <input id={`register-${name}`} type="text" name={name} value={registerForm.adresse[name]} onChange={handleRegisterChange} onBlur={() => markTouched(name)} placeholder=" " />
                      <label htmlFor={`register-${name}`}>{label}</label>
                    </div>
                    {touched[name] && registerErrors[name] && <p className="field-error">{registerErrors[name]}</p>}
                  </div>
                ))}
              </div>

              {serverError && <p className="server-error" role="alert">{serverError}</p>}
              <button type="submit" className="auth-submit" disabled={status === 'loading'}>
                {status === 'loading' ? <span className="auth-spinner" /> : status === 'success' ? 'Compte créé' : 'S’inscrire'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

export default AuthModal;
