import React from "react";
import { useLanguage } from '../contexts/LanguageContext';

const ServicesSection = () => {
    const { t } = useLanguage();
    return (
        <section id="services" className="services-section">
        <h2>{t('services')}</h2>
        <div className="services-grid">
          <div className="service-card">
            <h3>{t('fastDelivery')}</h3>
            <p>{t('fastDeliveryText')}</p>
          </div>
          <div className="service-card">
            <h3>{t('quality')}</h3>
            <p>{t('qualityText')}</p>
          </div>
          <div className="service-card">
            <h3>{t('satisfied')}</h3>
            <p>{t('satisfiedText')}</p>
          </div>
        </div>
      </section>
    );
  };
  
  export default ServicesSection;
  