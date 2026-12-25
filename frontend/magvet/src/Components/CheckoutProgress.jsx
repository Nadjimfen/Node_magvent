const CheckoutProgress = ({ step }) => {
  const steps = ['Panier', 'Connexion', 'Livraison', 'Paiement', 'Vérification', 'Confirmation'];

  return (
    <nav className="checkout-progress" aria-label="Progression de la commande">
      {steps.map((label, index) => {
        const position = index + 1;
        return (
          <div key={label} className={`checkout-progress-step ${position <= step ? 'active' : ''}`}>
            <span className="checkout-progress-number">{position}</span>
            <span className="checkout-progress-label">{label}</span>
          </div>
        );
      })}
    </nav>
  );
};

export default CheckoutProgress;
