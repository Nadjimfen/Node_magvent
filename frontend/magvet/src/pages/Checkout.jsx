import { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { getApiUrl, UPLOADS_URL } from '../config/api';
import { formatPrice } from '../utils/currency';
import CheckoutProgress from '../Components/CheckoutProgress';
import PrintInvoice from '../Components/PrintInvoice';
import { useLanguage } from '../contexts/LanguageContext';
import './Checkout.css';

const CHECKOUT_KEY = 'checkoutDraft';

const Checkout = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, openAuthModal } = useContext(AuthContext);
  const { cartItems } = useCart();
  const [step, setStep] = useState(1);
  const [commerce, setCommerce] = useState({
    delivery: { fee: 800, delay: '2 a 5 jours ouvrables' },
    termsVersion: '2026-12-25'
  });
  const [address, setAddress] = useState(() => {
    const saved = sessionStorage.getItem(CHECKOUT_KEY);
    if (saved) return JSON.parse(saved).address || {};
    return user?.adresse || {};
  });
  const [paymentMethod, setPaymentMethod] = useState(() => {
    const saved = sessionStorage.getItem(CHECKOUT_KEY);
    return saved ? JSON.parse(saved).paymentMethod || 'livraison' : 'livraison';
  });
  const [acceptedTerms, setAcceptedTerms] = useState(() => {
    const saved = sessionStorage.getItem(CHECKOUT_KEY);
    return saved ? JSON.parse(saved).acceptedTerms === true : false;
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    axios.get(getApiUrl('orders/seller/public'))
      .then((response) => setCommerce(response.data))
      .catch(() => setError('Impossible de charger les informations de livraison.'));
  }, []);

  useEffect(() => {
    sessionStorage.setItem(CHECKOUT_KEY, JSON.stringify({ address, paymentMethod, acceptedTerms }));
  }, [address, paymentMethod, acceptedTerms]);

  useEffect(() => {
    if (!user) {
      setStep(2);
      openAuthModal('login');
    } else if (step === 2) {
      setStep(3);
    }
  }, [user, openAuthModal, step]);

  const subtotal = useMemo(() => cartItems.reduce(
    (total, item) => total + Number(item.product?.price || 0) * Number(item.quantity || 1),
    0
  ), [cartItems]);
  const deliveryFee = Number(commerce.delivery?.fee || 0);
  const total = subtotal + deliveryFee;
  const invalidCurrency = cartItems.some((item) => item.product?.currency !== 'DZD');
  const missingAddress = ['rue', 'numero', 'ville', 'codePostal', 'pays'].some((field) => !address[field]?.trim());

  const goBack = () => setStep((current) => Math.max(1, current - 1));

  const submitOrder = async () => {
    if (!acceptedTerms) {
      setError('Vous devez lire et accepter les conditions d achat.');
      setStep(5);
      return;
    }
    if (invalidCurrency) {
      setError('Tous les produits doivent être vendus en dinars algériens.');
      setStep(1);
      return;
    }
    if (missingAddress) {
      setError('L adresse de livraison est incomplète.');
      setStep(3);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const idempotencyKey = sessionStorage.getItem('orderIdempotencyKey')
        || `${user._id}-${crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`}`;
      sessionStorage.setItem('orderIdempotencyKey', idempotencyKey);

      const response = await axios.post(getApiUrl('orders'), {
        idempotencyKey,
        paymentMethod,
        deliveryAddress: address,
        acceptedTerms: {
          accepted: true,
          version: commerce.termsVersion
        }
      });
      setConfirmedOrder(response.data);
      sessionStorage.removeItem(CHECKOUT_KEY);
      sessionStorage.removeItem('orderIdempotencyKey');
      setStep(6);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Erreur lors de la confirmation de la commande.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <main className="checkout-page checkout-confirmed">
        <CheckoutProgress step={6} />
        <section className="checkout-card checkout-success">
          <div className="checkout-success-icon" aria-hidden="true">✓</div>
          <h1>{t('orderConfirmed')}</h1>
          <p>{t('orderNumberLabel')}</p>
          <strong className="order-number">{confirmedOrder.orderNumber}</strong>
          <p>{t('invoiceNumber')} : {confirmedOrder.invoiceNumber}</p>
          <div className="checkout-actions">
            <button type="button" className="checkout-primary" onClick={() => window.print()}>
              {t('printInvoice')}
            </button>
            <Link className="checkout-secondary" to="/mes-commandes">{t('viewMyOrders')}</Link>
          </div>
          <PrintInvoice
            order={confirmedOrder}
            customerName={user?.username}
            seller={commerce.seller}
            printActive
          />
        </section>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <CheckoutProgress step={step} />

      {error && <p className="checkout-error" role="alert">{error}</p>}

      {step === 1 && (
        <section className="checkout-card">
          <h1>{t('myCartTitle')}</h1>
          {cartItems.length === 0 ? (
            <p>{t('emptyCart')}</p>
          ) : cartItems.map((item) => (
            <article className="checkout-cart-item" key={item._id}>
              <img
                src={`${UPLOADS_URL}/${item.product?.images?.[0] || item.product?.imageUrl}`}
                alt={item.product?.name}
              />
              <div>
                <h2>{item.product?.name}</h2>
                <p>{t('size')} : {item.product?.size || t('unspecified')} · {t('quantity')} : {item.quantity || 1}</p>
                <strong>{formatPrice(item.product?.price * (item.quantity || 1), item.product?.currency)}</strong>
              </div>
            </article>
          ))}
          <div className="checkout-totals">
            <span>{t('subtotal') || 'Sous-total'}</span><strong>{formatPrice(subtotal, 'DZD')}</strong>
          </div>
          {invalidCurrency && <p className="checkout-error">Tous les produits doivent être au prix en dinars algériens.</p>}
          <div className="checkout-actions">
            <button type="button" className="checkout-secondary" onClick={() => navigate('/cart')}>{t('editCart')}</button>
            <button type="button" className="checkout-primary" disabled={!cartItems.length || invalidCurrency} onClick={() => setStep(user ? 3 : 2)}>
              {t('continueText')}
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="checkout-card checkout-auth">
          <h1>{t('loginOrSignup')}</h1>
          <p>{t('loginSignupText')}</p>
          <button type="button" className="checkout-primary" onClick={() => openAuthModal('login')}>
            {t('auth')}
          </button>
        </section>
      )}

      {step === 3 && (
        <section className="checkout-card">
          <h1>{t('deliveryAddress')}</h1>
          <div className="checkout-address-grid">
            {[
              ['rue', t('street')],
              ['numero', t('number')],
              ['ville', t('city')],
              ['codePostal', t('postalCode')],
              ['pays', t('country')]
            ].map(([field, label]) => (
              <label key={field}>
                <span>{label}</span>
                <input
                  value={address[field] || ''}
                  onChange={(event) => setAddress((current) => ({ ...current, [field]: event.target.value }))}
                />
              </label>
            ))}
          </div>
          <div className="delivery-summary">
            <strong>{t('standardDelivery')}</strong>
            <span>{t('delay')} : {commerce.delivery?.delay}</span>
            <span>{t('fees')} : {formatPrice(deliveryFee, 'DZD')}</span>
          </div>
          <div className="checkout-actions">
            <button type="button" className="checkout-secondary" onClick={goBack}>{t('back')}</button>
            <button type="button" className="checkout-primary" disabled={missingAddress} onClick={() => setStep(4)}>{t('continueText')}</button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="checkout-card">
          <h1>{t('payment')}</h1>
          <div className="payment-options">
            {[
              ['livraison', t('paymentOnDelivery'), false],
              ['CIB', t('cibCard'), true],
              ['Edahabia', t('edahabiaCard'), true]
            ].map(([value, label, disabled]) => (
              <label
                key={value}
                className={`${paymentMethod === value ? 'selected' : ''} ${disabled ? 'payment-disabled' : ''}`}
                aria-disabled={disabled}
              >
                <input
                  type="radio"
                  name="payment"
                  value={value}
                  checked={paymentMethod === value}
                  onChange={() => setPaymentMethod(value)}
                  disabled={disabled}
                />
                <span>{label}</span>
                {disabled && <small>{t('soonAvailable')}</small>}
              </label>
            ))}
          </div>
          <aside className="payment-unavailable" role="status" aria-live="polite">
            <strong>{t('paymentNoticeTitle')}</strong>
            <p>
              {t('paymentNotice')}
            </p>
          </aside>
          <div className="checkout-actions">
            <button type="button" className="checkout-secondary" onClick={goBack}>{t('back')}</button>
            <button type="button" className="checkout-primary" onClick={() => setStep(5)}>{t('verifyOrder')}</button>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="checkout-card">
          <h1>{t('verify')}</h1>
          <div className="checkout-recap-grid">
            <div>
              <h2>{t('productsLabel')}</h2>
              {cartItems.map((item) => (
                <p key={item._id}>{item.quantity || 1} × {item.product?.name} — {formatPrice(item.product?.price * (item.quantity || 1), 'DZD')}</p>
              ))}
            </div>
            <div>
              <h2>{t('deliveryAddress')}</h2>
              <p>{address.numero} {address.rue}</p>
              <p>{address.ville}, {address.codePostal}, {address.pays}</p>
              <p>{commerce.delivery?.delay} · {formatPrice(deliveryFee, 'DZD')}</p>
            </div>
            <div>
              <h2>{t('payment')}</h2>
              <p>{paymentMethod}</p>
            </div>
          </div>
          <div className="checkout-totals">
            <span>{t('totalTtc')}</span><strong>{formatPrice(total, 'DZD')}</strong>
          </div>
          <label className="checkout-terms">
            <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} />
            <span>
              {t('acceptTerms')} <Link to="/conditions-dachat" target="_blank">{t('terms')}</Link>.
            </span>
          </label>
          <div className="checkout-actions">
            <button type="button" className="checkout-secondary" onClick={goBack}>{t('back')}</button>
            <button type="button" className="checkout-primary" disabled={!acceptedTerms || submitting} onClick={submitOrder}>
              {submitting ? t('confirming') : t('confirmOrder')}
            </button>
          </div>
        </section>
      )}
    </main>
  );
};

export default Checkout;
