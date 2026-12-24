import { useEffect, useState } from 'react';
import axios from 'axios';
import { FaPrint, FaShoppingCart } from 'react-icons/fa';
import { formatPrice } from '../utils/currency';
import './AdminCarts.css';
import { getApiUrl, UPLOADS_URL } from '../config/api';

const AdminCarts = () => {
  const [carts, setCarts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios    .get(getApiUrl('cart/admin/all'))
      .then((res) => setCarts(res.data))
      .catch((error) => {
        console.error('Erreur chargement paniers admin :', error);
        setCarts([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const getTotalQuantity = (items) =>
    items.reduce((total, item) => total + (item.quantity || 1), 0);

  const getTotalsByCurrency = (items) =>
    items.reduce((totals, item) => {
      const currency = item.product?.currency || 'EUR';
      totals[currency] = (totals[currency] || 0)
        + Number(item.product?.price || 0) * (item.quantity || 1);
      return totals;
    }, {});

  const printTicket = (cartId) => {
    const previousTitle = document.title;
    const ticket = document.getElementById(`ticket-${cartId}`);
    if (!ticket) return;

    document.title = 'Ticket MyChop';
    ticket.classList.add('print-target');
    window.print();
    ticket.classList.remove('print-target');
    document.title = previousTitle;
  };

  if (loading) return <p className="admin-carts-status">Chargement des paniers...</p>;

  return (
    <div className="admin-carts">
      <h2><FaShoppingCart /> Paniers des utilisateurs</h2>

      {carts.length === 0 ? (
        <p className="admin-carts-status">Aucun panier disponible.</p>
      ) : (
        <div className="admin-carts-grid">
          {carts.map((cart, index) => {
            const cartId = cart.user?._id || `guest-${index}`;
            const totalsByCurrency = getTotalsByCurrency(cart.items);

            return (
              <article className="admin-cart-card" key={cartId}>
                <div className="admin-cart-header">
                  <div>
                    <h3>{cart.user?.username || 'Utilisateur inconnu'}</h3>
                    <p>{cart.user?.email || '-'}</p>
                  </div>
                  <button
                    type="button"
                    className="print-user-cart"
                    onClick={() => printTicket(cartId)}
                  >
                    <FaPrint /> Imprimer
                  </button>
                </div>

                <div className="admin-cart-products">
                  {cart.items.map((item) => (
                    <div className="admin-cart-item" key={item._id}>
                      <img
                        src={`${UPLOADS_URL}/${item.product?.images?.[0] || item.product?.imageUrl}`}
                        alt={item.product?.name || 'Produit'}
                      />
                      <div>
                        <strong>{item.product?.name}</strong>
                        <span>Taille : {item.product?.size || 'N/A'}</span>
                        <span>Quantité : {item.quantity || 1}</span>
                        <span>
                          Prix : {formatPrice(item.product?.price, item.product?.currency)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="admin-cart-ticket" id={`ticket-${cartId}`}>
                  <div className="ticket-store">
                    <strong>MYCHOP</strong>
                    <span>Magasin de vêtements</span>
                  </div>
                  <h3>Ticket de commande</h3>
                  <p>Client : {cart.user?.username || 'Utilisateur inconnu'}</p>
                  <p>Email : {cart.user?.email || '-'}</p>
                  {cart.user?.adresse && (
                    <p>
                      Adresse : {cart.user.adresse.numero} {cart.user.adresse.rue}, {cart.user.adresse.ville} {cart.user.adresse.codePostal}, {cart.user.adresse.pays}
                    </p>
                  )}
                  <ul>
                    {cart.items.map((item) => (
                      <li key={item._id}>
                        {item.product?.name} - Taille : {item.product?.size || 'N/A'} - {item.quantity || 1} × {formatPrice(item.product?.price, item.product?.currency)} = {formatPrice(Number(item.product?.price || 0) * (item.quantity || 1), item.product?.currency)}
                      </li>
                    ))}
                  </ul>
                  <p><strong>Total produits :</strong> {getTotalQuantity(cart.items)}</p>
                  {Object.entries(totalsByCurrency).map(([currency, total]) => (
                    <p key={currency}>
                      <strong>Total ({currency}) :</strong> {formatPrice(total, currency)}
                    </p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminCarts;
