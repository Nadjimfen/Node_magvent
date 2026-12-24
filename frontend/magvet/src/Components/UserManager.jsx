// src/pages/UserManager.jsx

import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { FaTrash } from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";
import "./UserManager.css";
import { formatPrice } from "../utils/currency";

const UserManager = () => {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
//////////////
useEffect(() => {
  axios.get("http://localhost:5000/api/cartlogs")
    .then(res => {
      console.log("📦 logs récupérés :", res.data);
      setLogs(res.data);
    })
    .catch(err => console.error("Erreur chargement logs", err));
}, []);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/auth/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Erreur lors du chargement des utilisateurs :", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/auth/users/${id}`);
      setUsers(users.filter((u) => u._id !== id));
    } catch (err) {
      console.error("Erreur lors de la suppression :", err);
    }
  };
  const handleDeleteLog = async (id) => {
    if (!window.confirm("Supprimer ce log ?")) return;
    console.log("🧾 Suppression du log avec ID :", id); // debug ici
    try {
      await axios.delete(`http://localhost:5000/api/cartlogs/${id}`);
      setLogs((prev) => prev.filter((log) => log._id !== id));
    } catch (err) {
      console.error("Erreur lors de la suppression du log :", err);
    }
  };
  

  if (!user || user.role !== "admin") {
    return <p>Accès refusé. Réservé aux administrateurs.</p>;
  }

  return (
    <div className="user-manager">
      <h2>Liste des utilisateurs</h2>
      <table className="user-table">
        <thead>
          <tr>
            <th>Nom d'utilisateur</th>
            <th>Email</th>
            <th>datenaissance</th>
            <th>Rôle</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{u.datenaissance}</td>
              <td>{u.role}</td>
              <td>
                <FaTrash
                  className="action-icon delete"
                  onClick={() => handleDelete(u._id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Historique des ajouts au panier</h3>
      <table className="log-table">
  <thead>
    <tr>
      <th>Utilisateur</th>
      <th>Email</th>
      <th>Produit</th>
      <th>Prix</th>
      <th>Quantité</th>
      <th>Date</th>
      <th>Adresse</th>
      <th>Action</th>
      
    </tr>
  </thead>
  <tbody>
    {logs.length === 0 ? (
      <tr>
        <td colSpan="7" style={{ textAlign: 'center' }}>Aucune donnée</td>
      </tr>
    ) : (
      logs.map(log => (
        <tr key={log._id}>
          <td>{log.user?.username || 'Invité'}</td>
          <td>{log.user?.email || '-'}</td>
          <td>{log.product?.name}</td>
          <td>{formatPrice(log.product?.price, log.product?.currency)}</td>
          <td>{log.quantity}</td>
          
          <td>{new Date(log.date).toLocaleString()}</td>
          <td>
  {log.user?.adresse
    ? `${log.user.adresse.rue} ${log.user.adresse.numero}, ${log.user.adresse.ville} ${log.user.adresse.codePostal}, ${log.user.adresse.pays}`
    : '-'}
</td>
          <td>
            <FaTrash
              className="action-icon delete"
              onClick={() => handleDeleteLog(log._id)}
            />
          </td>
        </tr>
      ))
    )}
  </tbody>
</table>

    </div>
  );
};

export default UserManager;
