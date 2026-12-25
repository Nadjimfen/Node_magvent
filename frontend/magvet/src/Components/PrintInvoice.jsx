import { formatPrice } from '../utils/currency';
import './PrintInvoice.css';

const PrintInvoice = ({ order, customerName, seller, printActive = false }) => {
  const address = order.deliveryAddress || {};
  const items = order.items || [];

  return (
    <article className={`print-invoice ${printActive ? 'print-invoice-active' : ''}`}>
      <header className="print-invoice-header">
        <div>
          <strong className="print-invoice-brand">MYCHOP</strong>
          {seller?.name && <p>{seller.name}</p>}
          {seller?.address && <p>{seller.address}</p>}
          {seller?.tradeRegister && <p>RC : {seller.tradeRegister}</p>}
          {seller?.contact && <p>{seller.contact}</p>}
        </div>
        <div className="print-invoice-title">
          <h2>FACTURE</h2>
          <p><strong>N° {order.invoiceNumber}</strong></p>
          <p>Commande : {order.orderNumber}</p>
          <p>Date : {new Date(order.createdAt).toLocaleDateString('fr-DZ')}</p>
        </div>
      </header>

      <section className="print-invoice-client">
        <h3>Facturé à</h3>
        <p>{customerName || 'Client'}</p>
        <p>{address.numero} {address.rue}</p>
        <p>{address.ville}, {address.codePostal}</p>
        <p>{address.pays}</p>
      </section>

      <table className="print-invoice-table">
        <thead>
          <tr>
            <th>Désignation</th>
            <th>Taille</th>
            <th>Quantité</th>
            <th>Prix unitaire TTC</th>
            <th>Total TTC</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={`${item.product}-${item.name}`}>
              <td>{item.name}</td>
              <td>{item.size || '-'}</td>
              <td>{item.quantity}</td>
              <td>{formatPrice(item.unitPrice, 'DZD')}</td>
              <td>{formatPrice(item.lineTotal, 'DZD')}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="print-invoice-totals">
        <div>
          <p><span>Sous-total</span><strong>{formatPrice(order.subtotal, 'DZD')}</strong></p>
          <p><span>Livraison</span><strong>{formatPrice(order.deliveryFee, 'DZD')}</strong></p>
          <p className="print-invoice-grand-total">
            <span>Total TTC</span><strong>{formatPrice(order.total, 'DZD')}</strong>
          </p>
        </div>
      </section>

      <footer className="print-invoice-footer">
        <p><strong>Paiement :</strong> {order.payment?.method}</p>
        <p><strong>Statut :</strong> {order.status}</p>
        <p><strong>Livraison :</strong> {order.delivery?.delay}</p>
        <p>Conditions d’achat acceptées : version {order.terms?.version} du {new Date(order.terms?.acceptedAt).toLocaleDateString('fr-DZ')}</p>
      </footer>
    </article>
  );
};

export default PrintInvoice;
