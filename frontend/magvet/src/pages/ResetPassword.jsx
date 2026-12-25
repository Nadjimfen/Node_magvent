import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { FaEye, FaEyeSlash, FaLock } from 'react-icons/fa';
import { getApiUrl } from '../config/api';
import { useLanguage } from '../contexts/LanguageContext';
import '../Components/AuthModal.css';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');

  const submitReset = async (event) => {
    event.preventDefault();
    if (password.length < 8) {
      setStatus('error');
      setMessage(
        language === 'en'
          ? 'Password must contain at least 8 characters'
          : language === 'ar'
            ? 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل'
            : 'Le mot de passe doit contenir au moins 8 caractères'
      );
      return;
    }
    if (password !== confirmation) {
      setStatus('error');
      setMessage(
        language === 'en'
          ? 'Passwords do not match'
          : language === 'ar'
            ? 'كلمتا المرور غير متطابقتين'
            : 'Les mots de passe ne correspondent pas'
      );
      return;
    }

    setStatus('loading');
    setMessage('');
    try {
      const response = await axios.post(getApiUrl('auth/reset-password'), {
        token,
        password
      });
      setStatus('success');
      setMessage(response.data.message);
      window.setTimeout(() => navigate('/'), 1400);
    } catch (error) {
      setStatus('error');
      setMessage(error.response?.data?.message || 'Erreur lors de la réinitialisation');
    }
  };

  return (
    <main className="auth-modal-backdrop">
      <section className="auth-card" role="dialog" aria-modal="true" aria-labelledby="reset-title">
        <h2 id="reset-title">{t('resetPassword')}</h2>
        <form className="auth-form" onSubmit={submitReset}>
          <div className="floating-field">
            <FaLock className="field-icon" />
            <input
              id="reset-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder=" "
              autoComplete="new-password"
            />
            <label htmlFor="reset-password">{t('newPassword')}</label>
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          <div className="floating-field">
            <FaLock className="field-icon" />
            <input
              id="reset-confirmation"
              type={showPassword ? 'text' : 'password'}
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              placeholder=" "
              autoComplete="new-password"
            />
            <label htmlFor="reset-confirmation">{t('confirmNewPassword')}</label>
          </div>
          {message && (
            <p className={status === 'success' ? 'auth-forgot-success' : 'server-error'} role={status === 'success' ? 'status' : 'alert'}>
              {message}
            </p>
          )}
          <button type="submit" className="auth-submit" disabled={status === 'loading' || status === 'success'}>
            {status === 'loading' ? <span className="auth-spinner" /> : t('resetPasswordButton')}
          </button>
        </form>
      </section>
    </main>
  );
};

export default ResetPassword;
