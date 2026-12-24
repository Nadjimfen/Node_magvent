import { useState, useContext } from 'react';
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { getApiUrl } from '../config/api';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [form, setForm] = useState({ email: '', password: '' });

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();

    try {
      const res = await axios.post(getApiUrl('auth/login'), {
        email: form.email.trim().toLowerCase(),
        password: form.password
      });
      const userData = res.data.user;

      login(userData);
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common.Authorization = `Bearer ${res.data.token}`;

      alert(userData.role === 'admin' ? 'Connexion Admin réussie' : 'Connexion réussie');
      navigate(userData.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur de connexion');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-container">
      <h2>Connexion</h2>
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Mot de passe"
        value={form.password}
        onChange={handleChange}
        required
      />
      <button type="submit">Se connecter</button>
    </form>
  );
};

export default Login;
