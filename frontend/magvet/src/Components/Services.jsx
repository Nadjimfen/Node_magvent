import React from "react";

const ServicesSection = () => {
    return (
        <section id="services" className="services-section">
        <h2>Nos Services</h2>
        <div className="services-grid">
          <div className="service-card">
            <h3>Livraison rapide</h3>
            <p>Expédition sous 24h partout en Algérie.</p>
          </div>
          <div className="service-card">
            <h3>Qualité garantie</h3>
            <p>Produits soigneusement sélectionnés pour leur qualité.</p>
          </div>
          <div className="service-card">
            <h3>Satisfait ou remboursé</h3>
            <p>Retour possible sous 7 jours.</p>
          </div>
        </div>
      </section>
    );
  };
  
  export default ServicesSection;
  