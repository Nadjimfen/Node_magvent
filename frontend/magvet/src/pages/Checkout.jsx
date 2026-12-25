import { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { getApiUrl, UPLOADS_URL } from '../config/api';
import { formatPrice } from '../utils/currency';
import CheckoutProgress from '../Components/CheckoutProgress';
import './Checkout.css';

const CHECKOUT_KEY = 'checkoutDraft';

const Checkout = () => {
  const navigate = useNavigate();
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
          <h1>Commande confirmée</h1>
          <p>Votre numéro de commande est</p>
          <strong className="order-number">{confirmedOrder.orderNumber}</strong>
          <p>Numéro de facture : {confirmedOrder.invoiceNumber}</p>
          <div className="checkout-actions">
            <button type="button" className="checkout-primary" onClick={() => window.print()}>
              Imprimer la facture
            </button>
            <Link className="checkout-secondary" to="/mes-commandes">Voir mes commandes</Link>
          </div>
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
          <h1>Votre panier</h1>
          {cartItems.length === 0 ? (
            <p>Votre panier est vide.</p>
          ) : cartItems.map((item) => (
            <article className="checkout-cart-item" key={item._id}>
              <img
                src={`${UPLOADS_URL}/${item.product?.images?.[0] || item.product?.imageUrl}`}
                alt={item.product?.name}
              />
              <div>
                <h2>{item.product?.name}</h2>
                <p>Taille : {item.product?.size || 'Non spécifiée'} · Quantité : {item.quantity || 1}</p>
                <strong>{formatPrice(item.product?.price * (item.quantity || 1), item.product?.currency)}</strong>
              </div>
            </article>
          ))}
          <div className="checkout-totals">
            <span>Sous-total</span><strong>{formatPrice(subtotal, 'DZD')}</strong>
          </div>
          {invalidCurrency && <p className="checkout-error">Tous les produits doivent être au prix en dinars algériens.</p>}
          <div className="checkout-actions">
            <button type="button" className="checkout-secondary" onClick={() => navigate('/cart')}>Modifier le panier</button>
            <button type="button" className="checkout-primary" disabled={!cartItems.length || invalidCurrency} onClick={() => setStep(user ? 3 : 2)}>
              Continuer
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="checkout-card checkout-auth">
          <h1>Connexion ou inscription</h1>
          <p>Connectez-vous ou créez votre compte pour continuer. Votre panier est conservé.</p>
          <button type="button" className="checkout-primary" onClick={() => openAuthModal('login')}>
            Se connecter / S’inscrire
          </button>
        </section>
      )}

      {step === 3 && (
        <section className="checkout-card">
          <h1>Adresse et livraison</h1>
          <div className="checkout-address-grid">
            {[
              ['rue', 'Rue'],
              ['numero', 'Numéro'],
              ['ville', 'Ville'],
              ['codePostal', 'Code postal'],
              ['pays', 'Pays']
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
            <strong>Livraison standard</strong>
            <span>Délai : {commerce.delivery?.delay}</span>
            <span>Frais : {formatPrice(deliveryFee, 'DZD')}</span>
          </div>
          <div className="checkout-actions">
            <button type="button" className="checkout-secondary" onClick={goBack}>Retour</button>
            <button type="button" className="checkout-primary" disabled={missingAddress} onClick={() => setStep(4)}>Continuer</button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="checkout-card">
          <h1>Paiement</h1>
          <div className="payment-options">
            {[
              ['livraison', 'Paiement à la livraison'],
              ['CIB', 'Carte CIB'],
              ['Edahabia', 'Carte Edahabia']
            ].map(([value, label]) => (
              <label key={value} className={paymentMethod === value ? 'selected' : ''}>
                <input type="radio" name="payment" value={value} checked={paymentMethod === value} onChange={() => setPaymentMethod(value)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          {paymentMethod !== 'livraison' && (
            <p className="checkout-warning">
              Paiement en ligne non configuré. Cette option nécessite un prestataire CIB/Edahabia avec validation serveur et webhook.
            </p>
          )}
          <div className="checkout-actions">
            <button type="button" className="checkout-secondary" onClick={goBack}>Retour</button>
            <button type="button" className="checkout-primary" onClick={() => setStep(5)}>Vérifier la commande</button>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="checkout-card">
          <h1>Vérification</h1>
          <div className="checkout-recap-grid">
            <div>
              <h2>Produits</h2>
              {cartItems.map((item) => (
                <p key={item._id}>{item.quantity || 1} × {item.product?.name} — {formatPrice(item.product?.price * (item.quantity || 1), 'DZD')}</p>
              ))}
            </div>
            <div>
              <h2>Livraison</h2>
              <p>{address.numero} {address.rue}</p>
              <p>{address.ville}, {address.codePostal}, {address.pays}</p>
              <p>{commerce.delivery?.delay} · {formatPrice(deliveryFee, 'DZD')}</p>
            </div>
            <div>
              <h2>Paiement</h2>
              <p>{paymentMethod}</p>
            </div>
          </div>
          <div className="checkout-totals">
            <span>Total TTC</span><strong>{formatPrice(total, 'DZD')}</strong>
          </div>
          <label className="checkout-terms">
            <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} />
            <span>
              J’ai lu et j’accepte les <Link to="/conditions-dachat" target="_blank">conditions d’achat</Link>.
            </span>
          </label>
          <div className="checkout-actions">
            <button type="button" className="checkout-secondary" onClick={goBack}>Retour</button>
            <button type="button" className="checkout-primary" disabled={!acceptedTerms || submitting} onClick={submitOrder}>
              {submitting ? 'Confirmation…' : 'Confirmer la commande'}
            </button>
          </div>
        </section>
      )}
    </main>
  );
};

export default Checkout;
