import { useEffect, useState } from 'react';
import axios from 'axios';
import { formatPrice } from '../utils/currency';
import { getApiUrl } from '../config/api';
import './MyOrders.css';

const statusLabels = {
  en_attente: 'En attente',
  confirmee: 'Confirmée',
  expediee: 'Expédiée',
  livree: 'Livrée',
  annulee: 'Annulée',
  retour_demande: 'Retour demandé',
  retour_recu: 'Retour reçu',
  remboursee: 'Remboursée'
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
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

  if (loading) return <main className="orders-page"><p>Chargement des commandes…</p></main>;

  return (
    <main className="orders-page">
      <h1>Mes commandes</h1>
      {error && <p className="orders-error" role="alert">{error}</p>}
      {orders.length === 0 ? (
        <p>Vous n’avez pas encore de commande.</p>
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
              <h2>Produits</h2>
              {order.items.map((item) => (
                <p key={`${item.product}-${item.name}`}>{item.quantity} × {item.name} — {formatPrice(item.lineTotal, 'DZD')}</p>
              ))}
            </div>
            <div>
              <h2>Livraison</h2>
              <p>{order.deliveryAddress.numero} {order.deliveryAddress.rue}</p>
              <p>{order.deliveryAddress.ville}, {order.deliveryAddress.codePostal}</p>
              <p>{order.delivery.delay}</p>
            </div>
            <div>
              <h2>Paiement et total</h2>
              <p>{order.payment.method}</p>
              <strong>{formatPrice(order.total, 'DZD')}</strong>
            </div>
          </div>

          <div className="order-actions">
            {['en_attente', 'confirmee'].includes(order.status) && (
              <button type="button" className="order-danger" onClick={() => cancelOrder(order._id)}>Annuler gratuitement</button>
            )}
            {order.status === 'livree' && (
              <button type="button" className="order-secondary" onClick={() => setReturnOrderId(order._id)}>Demander un retour</button>
            )}
            <button type="button" className="order-secondary" onClick={() => window.print()}>Facture</button>
          </div>

          {returnOrderId === order._id && (
            <form className="return-form" onSubmit={submitReturn}>
              <h2>Demande de retour</h2>
              <label>
                Motif
                <select value={returnForm.reason} onChange={(event) => setReturnForm((current) => ({ ...current, reason: event.target.value }))}>
                  <option value="retard_livraison">Retard de livraison</option>
                  <option value="produit_non_conforme">Produit non conforme</option>
                  <option value="produit_defectueux">Produit défectueux</option>
                  <option value="autre">Autre</option>
                </select>
              </label>
              <label>
                Solution demandée
                <select value={returnForm.requestedSolution} onChange={(event) => setReturnForm((current) => ({ ...current, requestedSolution: event.target.value }))}>
                  <option value="nouvelle_livraison">Nouvelle livraison</option>
                  <option value="reparation">Réparation</option>
                  <option value="echange">Échange</option>
                  <option value="annulation_remboursement">Annulation avec remboursement</option>
                </select>
              </label>
              <label>
                Description
                <textarea rows="4" value={returnForm.description} onChange={(event) => setReturnForm((current) => ({ ...current, description: event.target.value }))} />
              </label>
              <div className="order-actions">
                <button type="button" className="order-secondary" onClick={() => setReturnOrderId('')}>Fermer</button>
                <button type="submit" className="order-primary">Envoyer la demande</button>
              </div>
            </form>
          )}
        </article>
      ))}
    </main>
  );
};

export default MyOrders;
