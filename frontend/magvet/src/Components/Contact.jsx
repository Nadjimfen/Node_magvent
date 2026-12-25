import {  useRef, useState} from 'react';
import emailjs from '@emailjs/browser';
import { useLanguage } from '../contexts/LanguageContext';
const Contact = () => {
    const { t } = useLanguage();
    const formRef = useRef();
    const [contactData, setContactData] = useState({
        name: '',
        email: '',
        message: '',
      });
  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactData(prev => ({ ...prev, [name]: value }));
  };

  // 📧 EmailJS
  const sendEmail = (e) => {
    e.preventDefault();
    emailjs.sendForm(
      'service_c4f5t8b',
      'template_1wcrdmc',
      formRef.current,
      'pGDJ1V5zuo-oRgc9n'
    ).then(
      () => {
        alert(t('messageSent'));
        formRef.current.reset();
      },
      (error) => {
        console.error(error.text);
        alert(t('sendError'));
      }
    );
  };

    return (
        <section id="contact" className="contact-section">
        <h2>{t('contactUs')}</h2>
        <form ref={formRef} onSubmit={sendEmail} className="contact-form">
          <input
            type="text"
            name="name"
            placeholder={t('yourName')}
            required
            value={contactData.nom}
            onChange={handleContactChange}
          />
          <input
            type="email"
            name="email"
            placeholder={t('yourEmail')}
            required
            value={contactData.email}
            onChange={handleContactChange}
          />
          <textarea
            name="message"
            placeholder={t('yourMessage')}
            rows="5"
            required
            value={contactData.message}
            onChange={handleContactChange}
          />
          <button type="submit">{t('send')}</button>
        </form>
      </section>
    );
  };
  
  export default Contact;
  