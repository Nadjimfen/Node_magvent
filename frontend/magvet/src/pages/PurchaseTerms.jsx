import { useEffect, useState } from 'react';
import axios from 'axios';
import { getApiUrl } from '../config/api';
import './PurchaseTerms.css';
import { useLanguage } from '../contexts/LanguageContext';

const PurchaseTerms = () => {
  const { t } = useLanguage();
  const [sellerInfo, setSellerInfo] = useState(null);

  useEffect(() => {
    axios.get(getApiUrl('orders/seller/public'))
      .then((response) => setSellerInfo(response.data))
      .catch(() => setSellerInfo(null));
  }, []);

  const seller = sellerInfo?.seller || {
    name: 'MyChop',
    address: '',
    tradeRegister: '',
    contact: 'contact@magvet.com'
  };

  return (
    <main className="terms-page">
      <article className="terms-card">
        <h1>{t('terms')}</h1>
        <p className="terms-version">Version applicable : {sellerInfo?.termsVersion || '2026-12-25-v2'}</p>

        <section>
          <h2>1. Vendeur</h2>
          <p>Nom : {seller.name}</p>
          {seller.address && <p>Adresse : {seller.address}</p>}
          {seller.tradeRegister && <p>Registre de commerce : {seller.tradeRegister}</p>}
          {seller.contact && <p>Contact : {seller.contact}</p>}
        </section>

        <section>
          <h2>2. Compte client</h2>
          <p>Le compte permet de conserver les adresses, consulter les commandes, suivre les livraisons et demander une assistance.</p>
        </section>

        <section>
          <h2>3. Prix, commande et paiement</h2>
          <p>Les prix sont indiqués en dinars algériens, toutes taxes comprises. Le total final vérifié par le serveur inclut les frais de livraison applicables.</p>
          <p><strong>{t('payment')} :</strong> {t('paymentOnDelivery')}</p>
          <p>Le paiement en ligne par carte CIB ou Edahabia est indiqué comme « bientôt disponible » et n’est pas activé. Aucun montant n’est débité par cette application tant que le paiement en ligne n’a pas été raccordé à un prestataire agréé.</p>
          <p>Aucune donnée bancaire ou information de carte n’est demandée, enregistrée ou conservée par MyChop.</p>
        </section>

        <section>
          <h2>4. Livraison</h2>
          <p>Le délai, les frais et l’adresse sont affichés avant confirmation. Tout retard fait l’objet d’une réponse de la boutique et de la solution applicable.</p>
        </section>

        <section>
          <h2>5. Annulation</h2>
          <p>L’annulation est gratuite tant que la commande n’a pas été expédiée.</p>
        </section>

        <section>
          <h2>6. Retours et réclamations</h2>
          <p>En cas de retard de livraison, de produit non conforme ou défectueux, une demande peut être formulée sous 4 jours ouvrables après réception.</p>
          <p>Selon le cas, les solutions peuvent être une nouvelle livraison, une réparation, un échange ou l’annulation avec remboursement.</p>
          <p>Le remboursement est effectué sous 15 jours après réception du produit retourné.</p>
        </section>

        <section>
          <h2>7. Données personnelles</h2>
          <p>Les données sont utilisées uniquement pour le compte, la livraison, le paiement autorisé, la gestion des commandes et les réclamations, conformément à la loi algérienne 18-07.</p>
          <p>Les données de carte bancaire ne sont jamais stockées par l’application.</p>
        </section>

        <section>
          <h2>8. Litiges</h2>
          <p>Tout litige relève du droit algérien applicable et des juridictions compétentes en Algérie.</p>
        </section>
      </article>
    </main>
  );
};

export default PurchaseTerms;
