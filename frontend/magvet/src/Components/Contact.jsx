import React from "react";
import { getApiUrl } from '../config/api';

import {  useRef, useState} from 'react';
import emailjs from '@emailjs/browser';
const Contact = () => {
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

  const handleContactSubmit = (e) => {
    e.preventDefault();
    fetch(getApiUrl('contact'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactData),
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('Message envoyé avec succès !');
          setContactData({ name: '', email: '', message: '' });
        } else {
          alert('Erreur lors de l’envoi.');
        }
      })
      .catch(error => {
        console.error('Erreur :', error);
        alert('Erreur réseau.');
      });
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
        alert('Message envoyé avec succès !');
        formRef.current.reset();
      },
      (error) => {
        console.error(error.text);
        alert("Erreur lors de l'envoi.");
      }
    );
  };

    return (
        <section id="contact" className="contact-section">
        <h2>Contactez-nous</h2>
        <form ref={formRef} onSubmit={sendEmail} className="contact-form">
          <input
            type="text"
            name="name"
            placeholder="Votre nom"
            required
            value={contactData.nom}
            onChange={handleContactChange}
          />
          <input
            type="email"
            name="email"
            placeholder="Votre email"
            required
            value={contactData.email}
            onChange={handleContactChange}
          />
          <textarea
            name="message"
            placeholder="Votre message"
            rows="5"
            required
            value={contactData.message}
            onChange={handleContactChange}
          />
          <button type="submit">Envoyer</button>
        </form>
      </section>
    );
  };
  
  export default Contact;
  