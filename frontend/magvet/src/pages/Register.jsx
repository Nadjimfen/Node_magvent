import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { getApiUrl } from '../config/api';
import './Auth.css';

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    datenaissance: '',
    email: '',
    password: '',
    adresse: {
      rue: '',
      numero: '',
      ville: '',
      codePostal: '',
      pays: ''
    }
  });

  const handleChange = e => {
    const { name, value } = e.target;

    // Si le champ est dans l'adresse
    if (name in form.adresse) {
      setForm({
        ...form,
        adresse: {
          ...form.adresse,
          [name]: value
        }
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await axios.post(getApiUrl('auth/register'), form);
      alert('Inscription réussie');
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur inscription');
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-container">
      <h2>Inscription</h2>
      <input
        type="text"
        name="username"
        placeholder="Nom d'utilisateur"
        onChange={handleChange}
        required
      />
      <input
        type="date"
        name="datenaissance"
        placeholder="Date de naissance"
        onChange={handleChange}
        required
      />
      <input
        type="email"
        name="email"
        placeholder="Email"
        onChange={handleChange}
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Mot de passe"
        onChange={handleChange}
        required
      />

      <h3 style={{ marginTop: '1rem' }}>Adresse</h3>
      <input
        type="text"
        name="rue"
        placeholder="Rue"
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="numero"
        placeholder="Numéro"
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="ville"
        placeholder="Ville"
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="codePostal"
        placeholder="Code postal"
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="pays"
        placeholder="Pays"
        onChange={handleChange}
        required
      />

      <button type="submit">S'inscrire</button>
    </form>
  );
};

export default Register;
 