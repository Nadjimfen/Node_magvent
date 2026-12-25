
import { useCart } from '../contexts/CartContext.js';
import './Cart.css';
import { formatPrice } from '../utils/currency';
import { UPLOADS_URL } from '../config/api';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const { cartItems, removeFromCart, user } = useCart();
  const navigate = useNavigate();

  const totalQuantity = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const totalsByCurrency = cartItems.reduce((totals, item) => {
    const currency = item.product.currency || 'EUR';
    totals[currency] = (totals[currency] || 0)
      + Number(item.product.price || 0) * (item.quantity || 1);
    return totals;
  }, {});

  const handlePrint = () => {
    window.print();
  };

  

  return (
    <div className="cart-page">
      <h2>🛒 Mon Panier</h2>

      {cartItems.length === 0 ? (
        <p>Votre panier est vide.</p>
      ) : (
        <>
          <div className="products-grid">
            {cartItems.map((item) => (
              <div key={item._id} className="cart-card">
                <img
                  src={`${UPLOADS_URL}/${item.product.images?.[0] || item.product.imageUrl}`}
                  alt={item.product.name}
                  className="cart-product-image"
                />
                <div>
                  <h3>{item.product.name}</h3>
                  <p>{item.product.description}</p>
                  <p>Prix : {formatPrice(item.product.price, item.product.currency)}</p>
                  <p>Taille : {item.product.size || 'Non spécifiée'}</p>
                  <p>Quantité : {item.quantity || 1}</p>
                  <button className="btn" onClick={() => removeFromCart(item.product._id)}>
                    🗑️ Retirer
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Zone Ticket */}
          <div className="ticket">
            <div className="ticket-store">
              <strong>MYCHOP</strong>
              <span>Magasin de vêtements</span>
            </div>
            <h3>🧾 Ticket de Commande</h3>
            <p>Nom : {user?.username}</p>
            {user?.adresse ? (
  <div>
    {user.adresse.numero} {user.adresse.rue},<br />
    {user.adresse.ville}, {user.adresse.codePostal}, {user.adresse.pays}
  </div>
) : (
  <p><em>Adresse non disponible</em></p>
)}    
            <ul>
              {cartItems.map((item) => (
                <li key={item._id}>
                  {item.product.name} - Taille : {item.product.size || 'N/A'} - {item.quantity || 1} × {formatPrice(item.product.price, item.product.currency)} ={" "}
                  {formatPrice(item.product.price * (item.quantity || 1), item.product.currency)}
                </li>
              ))}
            </ul>
            <p><strong>Total Produits :</strong> {totalQuantity}</p>
            {Object.entries(totalsByCurrency).map(([currency, total]) => (
              <p key={currency}>
                <strong>Total Prix ({currency}) :</strong> {formatPrice(total, currency)}
              </p>
            ))}
            <button className="btn print-btn" onClick={handlePrint}>
              🖨️ Imprimer le ticket
            </button>
            <button className="btn checkout-btn" onClick={() => navigate('/checkout')}>
              Continuer la commande
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
