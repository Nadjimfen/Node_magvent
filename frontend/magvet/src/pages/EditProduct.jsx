// src/pages/EditProduct.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getApiUrl, UPLOADS_URL } from '../config/api';
import './EditProduct.css';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    size: '',
    category: '',
    gender: '',
    quantite: '',
    currency: 'EUR',
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCategories = () => axios.get(getApiUrl('categories'))
      .then((res) => setCategories(res.data))
      .catch((err) => console.error('Erreur chargement catégories :', err));

    loadCategories();
    window.addEventListener('categoriesChanged', loadCategories);

    return () => window.removeEventListener('categoriesChanged', loadCategories);
  }, []);

  useEffect(() => {
    axios.get(getApiUrl('products'))
      .then((res) => {
        const product = res.data.find(p => p._id === id);
        if (product) setFormData(product);
      })
      .catch((err) => console.error("Erreur de chargement :", err));
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
      ...(e.target.name === 'category' ? { size: '' } : {})
    });
  };

  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

const handleImageChange = (e) => {
  const selectedImages = Array.from(e.target.files);
  setImageFiles(selectedImages);
  setImagePreviews(selectedImages.map((file) => URL.createObjectURL(file)));
};

const handleSubmit = async (e) => {
  e.preventDefault();
  const formDataToSend = new FormData();
  formDataToSend.append("name", formData.name);
  formDataToSend.append("description", formData.description);
  formDataToSend.append("price", formData.price);
  formDataToSend.append("size", formData.size);
  formDataToSend.append("category", formData.category);
  formDataToSend.append("gender", formData.gender);
  formDataToSend.append("quantite", formData.quantite);
  formDataToSend.append("currency", formData.currency);

  imageFiles.forEach((imageFile) => {
    formDataToSend.append("images", imageFile);
  });

  try {
    
      
    await axios.put(getApiUrl(`products/${id}`), formDataToSend, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    alert("Produit mis à jour avec image !");
    navigate("/admin");
  } catch (err) {
    console.error("Erreur lors de la mise à jour :", err);
    alert("Erreur de mise à jour.");
  }
};


  return (
    <div className="edit-product">
      <h2>Modifier le produit</h2>
      <form onSubmit={handleSubmit} className="edit-form">
        <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Nom" required />
        <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" required />
        <input type="number" name="price" value={formData.price} onChange={handleChange} placeholder="Prix (€)" required />
        <select name="category" value={formData.category} onChange={handleChange} required>
          <option value="">Sélectionner une catégorie</option>
          {categories.map((category) => (
            <option key={category._id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
        <select name="size" value={formData.size} onChange={handleChange} required>
          <option value="">Sélectionner une taille</option>
          {(String(formData.category).toLowerCase().includes('chauss'))
            ? Array.from({ length: 12 }, (_, index) => String(35 + index)).map((shoeSize) => (
                <option key={shoeSize} value={shoeSize}>{shoeSize}</option>
              ))
            : ['XS', 'S', 'M', 'L', 'XL'].map((clothingSize) => (
                <option key={clothingSize} value={clothingSize}>{clothingSize}</option>
              ))}
        </select>
        <select name="currency" value={formData.currency || 'EUR'} onChange={handleChange} required>
          <option value="DZD">Dinar algérien (DZD)</option>
          <option value="EUR">Euro (EUR)</option>
          <option value="USD">Dollar américain (USD)</option>
        </select>
        <select name="gender" value={formData.gender} onChange={handleChange} required>
          <option value="">Sexe</option>
          <option value="Homme">Homme</option>
          <option value="Femme">Femme</option>
        </select>
        <input type="number" name="quantite" value={formData.quantite} onChange={handleChange} placeholder="Quantité" required />
        {(formData.images?.length > 0 || formData.imageUrl) && (
  <div>
    <p>Image actuelle :</p>
    <div className="current-image-grid">
      {(formData.images?.length ? formData.images : [formData.imageUrl]).map((imageName) => (
        <img
          key={imageName}
          src={`${UPLOADS_URL}/${imageName}`}
          alt="Aperçu"
          style={{ width: "120px", borderRadius: "8px", marginBottom: "1rem" }}
        />
      ))}
    </div>
  </div>
)}

        <label>Nouvelles images (optionnelles) :</label>
        <input type="file" accept="image/*" multiple onChange={handleImageChange} />

        {imagePreviews.length > 0 && (
          <div className="current-image-grid">
            {imagePreviews.map((preview, index) => (
              <img
                key={index}
                src={preview}
                alt={`Nouvel aperçu ${index + 1}`}
                style={{ width: "120px", borderRadius: "8px", marginBottom: "1rem" }}
              />
            ))}
          </div>
        )}


        <button type="submit">Enregistrer</button>
      </form>
    </div>
  );
};

export default EditProduct;
