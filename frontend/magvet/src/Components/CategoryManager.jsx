import { useEffect, useState } from 'react';
import axios from 'axios';
import { FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa';
import './CategoryManager.css';
import { getApiUrl } from '../config/api';

const CategoryManager = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  const loadCategories = async () => {
    try {
      const res = await axios.get(getApiUrl('categories'));
      setCategories(res.data);
    } catch (error) {
      console.error('Erreur chargement catégories :', error);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAdd = async (event) => {
    event.preventDefault();
    try {
      await axios.post(getApiUrl('categories'), { name });
      window.dispatchEvent(new Event('categoriesChanged'));
      setName('');
      await loadCategories();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors de l'ajout");
    }
  };

  const handleUpdate = async (id) => {
    try {
      await axios.put(getApiUrl(`categories/${id}`), { name: editingName });
      window.dispatchEvent(new Event('categoriesChanged'));
      setEditingId(null);
      setEditingName('');
      await loadCategories();
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors de la modification');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette catégorie ?')) return;

    try {
      await axios.delete(getApiUrl(`categories/${id}`));
      window.dispatchEvent(new Event('categoriesChanged'));
      await loadCategories();
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="category-manager">
      <h2>Gérer les catégories</h2>

      <form className="category-form" onSubmit={handleAdd}>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nom de la catégorie"
          required
        />
        <button type="submit">Ajouter</button>
      </form>

      <table className="category-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Date de création</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.length === 0 ? (
            <tr>
              <td colSpan="3">Aucune catégorie</td>
            </tr>
          ) : categories.map((category) => (
            <tr key={category._id}>
              <td>
                {editingId === category._id ? (
                  <input
                    className="category-edit-input"
                    value={editingName}
                    onChange={(event) => setEditingName(event.target.value)}
                  />
                ) : category.name}
              </td>
              <td>{new Date(category.createdAt).toLocaleDateString()}</td>
              <td>
                {editingId === category._id ? (
                  <div className="category-actions">
                    <button
                      type="button"
                      className="category-action save"
                      onClick={() => handleUpdate(category._id)}
                      aria-label="Enregistrer"
                    >
                      <FaSave />
                    </button>
                    <button
                      type="button"
                      className="category-action cancel"
                      onClick={() => {
                        setEditingId(null);
                        setEditingName('');
                      }}
                      aria-label="Annuler"
                    >
                      <FaTimes />
                    </button>
                  </div>
                ) : (
                  <div className="category-actions">
                    <button
                      type="button"
                      className="category-action edit"
                      onClick={() => {
                        setEditingId(category._id);
                        setEditingName(category.name);
                      }}
                      aria-label="Modifier"
                    >
                      <FaEdit />
                    </button>
                    <button
                      type="button"
                      className="category-action delete"
                      onClick={() => handleDelete(category._id)}
                      aria-label="Supprimer"
                    >
                      <FaTrash />
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CategoryManager;
