import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { formatPrice } from '../utils/currency';
import { getApiUrl } from '../config/api';
import { AuthContext } from '../contexts/AuthContext';
import PrintInvoice from '../Components/PrintInvoice';
import { useLanguage } from '../contexts/LanguageContext';
import './MyOrders.css';

const MyOrders = () => {
  const { user } = useContext(AuthContext);
  const { t } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [seller, setSeller] = useState(null);
  const [printOrderId, setPrintOrderId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [returnOrderId, setReturnOrderId] = useState('');
  const [returnForm, setReturnForm] = useState({
    reason: 'produit_defectueux',
    requestedSolution: 'echange',
    description: ''
  });

  const loadOrders = () => {
    setLoading(true);
    axios.get(getApiUrl('orders/mine'))
      .then((response) => setOrders(response.data))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Impossible de charger les commandes'))
      .finally(() => setLoading(false));
  };

  useEffect(loadOrders, []);
  useEffect(() => {
    axios.get(getApiUrl('orders/seller/public'))
      .then((response) => setSeller(response.data.seller))
      .catch(() => setSeller(null));
  }, []);

  const statusLabels = {
    en_attente: t('pending'),
    confirmee: t('confirmed'),
    expediee: t('shipped'),
    livree: t('delivered'),
    annulee: t('cancelled'),
    retour_demande: t('returnRequested'),
    retour_recu: t('returnReceived'),
    remboursee: t('refunded')
  };

  const printInvoice = (orderId) => {
    setPrintOrderId(orderId);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => window.print());
    });
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Annuler gratuitement cette commande ?')) return;
    try {
      await axios.post(getApiUrl(`orders/${orderId}/cancel`));
      loadOrders();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Impossible d’annuler la commande');
    }
  };

  const submitReturn = async (event) => {
    event.preventDefault();
    try {
      await axios.post(getApiUrl(`orders/${returnOrderId}/return-request`), returnForm);
      setReturnOrderId('');
      loadOrders();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Impossible de demander le retour');
    }
  };

  if (loading) return <main className="orders-page"><p>{t('loadingOrders')}</p></main>;

  return (
    <main className="orders-page">
      <h1>{t('orders')}</h1>
      {error && <p className="orders-error" role="alert">{error}</p>}
      {orders.length === 0 ? (
        <p>{t('noOrders')}</p>
      ) : orders.map((order) => (
        <article className="order-card" key={order._id}>
          <header className="order-card-header">
            <div>
              <strong>{order.orderNumber}</strong>
              <span>{new Date(order.createdAt).toLocaleDateString('fr-DZ')}</span>
            </div>
            <span className={`order-status status-${order.status}`}>{statusLabels[order.status]}</span>
          </header>

          <div className="order-card-grid">
            <div>
              <h2>{t('productsLabel')}</h2>
              {order.items.map((item) => (
                <p key={`${item.product}-${item.name}`}>{item.quantity} × {item.name} — {formatPrice(item.lineTotal, 'DZD')}</p>
              ))}
            </div>
            <div>
              <h2>{t('deliveryAddress')}</h2>
              <p>{order.deliveryAddress.numero} {order.deliveryAddress.rue}</p>
              <p>{order.deliveryAddress.ville}, {order.deliveryAddress.codePostal}</p>
              <p>{order.delivery.delay}</p>
            </div>
            <div>
              <h2>{t('payment')} / {t('totalPrice')}</h2>
              <p>{order.payment.method}</p>
              <strong>{formatPrice(order.total, 'DZD')}</strong>
            </div>
          </div>

          <div className="order-actions">
            {['en_attente', 'confirmee'].includes(order.status) && (
              <button type="button" className="order-danger" onClick={() => cancelOrder(order._id)}>{t('cancel')}</button>
            )}
            {order.status === 'livree' && (
              <button type="button" className="order-secondary" onClick={() => setReturnOrderId(order._id)}>{t('requestReturn')}</button>
            )}
            <button type="button" className="order-secondary" onClick={() => printInvoice(order._id)}>{t('invoice')}</button>
          </div>

          {returnOrderId === order._id && (
            <form className="return-form" onSubmit={submitReturn}>
              <h2>{t('returnRequest')}</h2>
              <label>
                {t('reason')}
                <select value={returnForm.reason} onChange={(event) => setReturnForm((current) => ({ ...current, reason: event.target.value }))}>
                  <option value="retard_livraison">Retard de livraison</option>
                  <option value="produit_non_conforme">Produit non conforme</option>
                  <option value="produit_defectueux">Produit défectueux</option>
                  <option value="autre">Autre</option>
                </select>
              </label>
              <label>
                {t('requestedSolution')}
                <select value={returnForm.requestedSolution} onChange={(event) => setReturnForm((current) => ({ ...current, requestedSolution: event.target.value }))}>
                  <option value="nouvelle_livraison">Nouvelle livraison</option>
                  <option value="reparation">Réparation</option>
                  <option value="echange">Échange</option>
                  <option value="annulation_remboursement">Annulation avec remboursement</option>
                </select>
              </label>
              <label>
                {t('description')}
                <textarea rows="4" value={returnForm.description} onChange={(event) => setReturnForm((current) => ({ ...current, description: event.target.value }))} />
              </label>
              <div className="order-actions">
                <button type="button" className="order-secondary" onClick={() => setReturnOrderId('')}>{t('close')}</button>
                <button type="submit" className="order-primary">{t('sendRequest')}</button>
              </div>
            </form>
          )}
          <PrintInvoice
            order={order}
            customerName={order.user?.username || user?.username}
            seller={seller}
            printActive={printOrderId === order._id}
          />
        </article>
      ))}
    </main>
  );
};

export default MyOrders;
