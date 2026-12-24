import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaTrash, FaEdit } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import "./ProductManager.css";
import { formatPrice } from "../utils/currency";
import { getApiUrl, UPLOADS_URL } from "../config/api";

const ProductManager = () => {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  const [genderFilter, setGenderFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');



  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(getApiUrl("products"));
      setProducts(res.data);
    } catch (err) {
      console.error("Erreur lors du chargement des produits :", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce produit ?")) return;
    try {
      await axios.delete(getApiUrl(`products/${id}`));
      setProducts(products.filter((p) => p._id !== id));
    } catch (err) {
      console.error("Erreur lors de la suppression :", err);
    }
  };

  const handleEdit = (id) => {
    navigate(`/edit-product/${id}`);
  };

  const totalProduits = products.length;
  const totalQuantite = products.reduce((acc, p) => acc + Number(p.quantite || 0), 0);
  const totalHomme = products.filter(p => p.gender === "Homme").length;
  const totalFemme = products.filter(p => p.gender === "Femme").length;
  const totalRupture = products.filter(p => Number(p.quantite) === 0).length;

  const filteredProducts = products.filter(p => {
    const isInStock = Number(p.quantite) > 0;
    return (
      (!genderFilter || p.gender === genderFilter) &&
      (!categoryFilter || p.category === categoryFilter) &&
      (!stockFilter || String(isInStock) === stockFilter)
    );
  });

  const exportToCSV = () => {
    const headers = ["Nom", "Description", "Prix", "Catégorie", "Genre", "Taille", "Quantité"];
    const rows = products.map(p => [
      p.name, p.description, p.price, p.category, p.gender, p.size, p.quantite
    ]);

    let csvContent = "data:text/csv;charset=utf-8,"
      + [headers, ...rows].map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "produits.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const COLORS = ["#0088FE", "#FF8042"];
  const genreData = [
    { name: "Homme", value: totalHomme },
    { name: "Femme", value: totalFemme },
  ];

  return (
    <div className="product-manager">
      <h2>Gérer les Produits</h2>

      <div className="stats">
  <div className="stat-card">
    <p className="label">Total produits</p>
    <p className="value">{totalProduits}</p>
  </div>
  <div className="stat-card">
    <p className="label">Stock total</p>
    <p className="value">{totalQuantite}</p>
  </div>
  <div className="stat-card">
    <p className="label">Produits Homme</p>
    <p className="value">{totalHomme}</p>
  </div>
  <div className="stat-card">
    <p className="label">Produits Femme</p>
    <p className="value">{totalFemme}</p>
  </div>
  <div className="stat-card rupture">
    <p className="label">Ruptures</p>
    <p className="value">{totalRupture}</p>
  </div>
</div>


      <button onClick={exportToCSV} className="btn-export">
        📄 Exporter en CSV
      </button>

      <div className="filters">
        <select onChange={(e) => setGenderFilter(e.target.value)}>
          <option value="">Tous les genres</option>
          <option value="Homme">Homme</option>
          <option value="Femme">Femme</option>
        </select>

        <select onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">Toutes les catégories</option>
          <option value="T-shirt">T-shirt</option>
          <option value="Chaussures">Chaussures</option>
          <option value="Veste">Veste</option>
          <option value="Pantalon">Pantalon</option>
          <option value="Accessoire">Accessoire </option>
        </select>

        <select onChange={(e) => setStockFilter(e.target.value)}>
          <option value="">Stock indifférent</option>
          <option value="true">En stock</option>
          <option value="false">Rupture</option>
        </select>
      </div>

     

      <table className="product-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Nom</th>
            <th>Prix</th>
            <th>Catégorie</th>
            <th>Sexe</th>
            <th>Taille</th>
            <th>Image (nom)</th>
            <th>En stock</th>
            <th>Quantité</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredProducts.map((p) => (
            <tr key={p._id}>
              <td>
                <img
                  src={`${UPLOADS_URL}/${p.images?.[0] || p.imageUrl}`}
                  alt={p.name}
                  className="thumbnail"
                />
              </td>
              <td>{p.name}</td>
              <td>{formatPrice(p.price, p.currency)}</td>
              <td>{p.category}</td>
              <td>{p.gender}</td>
              <td>{p.size}</td>
              <td>{p.imageUrl}</td>
              <td style={{ color: p.quantite > 0 ? 'green' : 'red', fontWeight: 'bold' }}>
                {p.quantite > 0 ? "Oui" : "Rupture"}
              </td>
              <td>{p.quantite}</td>
              <td>
                <FaEdit className="action-icon edit" onClick={() => handleEdit(p._id)} />
                <FaTrash className="action-icon delete" onClick={() => handleDelete(p._id)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
 
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={genreData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label
          >
            {genreData.map((entry, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ProductManager;
