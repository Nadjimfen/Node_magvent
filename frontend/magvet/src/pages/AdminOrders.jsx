import { useEffect, useState } from 'react';
import axios from 'axios';
import { getApiUrl } from '../config/api';
import { formatPrice } from '../utils/currency';
import './MyOrders.css';

const statuses = ['en_attente', 'confirmee', 'expediee', 'livree', 'annulee', 'retour_demande', 'retour_recu', 'remboursee'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const loadOrders = () => {
    axios.get(getApiUrl('orders/admin/all'))
      .then((response) => setOrders(response.data))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Impossible de charger les commandes'));
  };

  useEffect(loadOrders, []);

  const changeStatus = async (orderId, status) => {
    try {
      await axios.patch(getApiUrl(`orders/${orderId}/status`), { status });
      loadOrders();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Impossible de changer le statut');
    }
  };

  return (
    <main className="orders-page">
      <h1>Commandes</h1>
      {error && <p className="orders-error" role="alert">{error}</p>}
      {orders.map((order) => (
        <article className="order-card" key={order._id}>
          <header className="order-card-header">
            <div>
              <strong>{order.orderNumber}</strong>
              <span>{order.user?.username} — {order.user?.email}</span>
            </div>
            <strong>{formatPrice(order.total, 'DZD')}</strong>
          </header>
          <label>
            Statut
            <select value={order.status} onChange={(event) => changeStatus(order._id, event.target.value)}>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
        </article>
      ))}
    </main>
  );
};

export default AdminOrders;
