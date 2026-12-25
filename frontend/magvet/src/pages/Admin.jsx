// src/pages/Admin.jsx

import React, { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import { FaBoxOpen, FaUsers, FaTags, FaShoppingCart, FaClipboardList } from "react-icons/fa";
import "./Admin.css"; // Assure-toi de créer ce fichier CSS

const Admin = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user || user.role !== "admin") {
    return <Navigate to="/" />;
  }

  return (
    <div className="admin-page">
      <h1>Espace Admin</h1>
      <p>Bienvenue {user.username}, vous êtes dans l’espace d’administration.</p>

      <div className="admin-cards">
        <div className="admin-card" onClick={() => navigate("/admin/products")}>
          <FaBoxOpen size={32} />
          <p>Gérer les produits</p>
        </div>
        <div className="admin-card" onClick={() => navigate("/admin/users")}>
          <FaUsers size={32} />
          <p>Gérer les utilisateurs</p>
        </div>
        <div className="admin-card" onClick={() => navigate("/admin/categories")}>
          <FaTags size={32} />
          <p>Gérer les catégories</p>
        </div>
        <div className="admin-card" onClick={() => navigate("/admin/carts")}>
          <FaShoppingCart size={32} />
          <p>Voir les paniers</p>
        </div>
        <div className="admin-card" onClick={() => navigate("/admin/orders")}>
          <FaClipboardList size={32} />
          <p>Gérer les commandes</p>
        </div>
      </div>
    </div>
  );
};

export default Admin;
