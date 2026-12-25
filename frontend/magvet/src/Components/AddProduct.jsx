import { useEffect, useState } from 'react';
import axios from 'axios';
import { getApiUrl } from '../config/api';
import '../Components/AddProduct.css';

const AddProduct = () => {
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
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCategories = () => axios.get(getApiUrl('categories'))
      .then((res) => setCategories(res.data))
      .catch((err) => console.error('Erreur chargement catégories :', err));

    loadCategories();
    window.addEventListener('categoriesChanged', loadCategories);

    return () => window.removeEventListener('categoriesChanged', loadCategories);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'category' ? { size: '' } : {})
    }));
  };

  const handleImageChange = (e) => {
    const selectedImages = Array.from(e.target.files);
    setImages(selectedImages);
    setImagePreviews(selectedImages.map((file) => URL.createObjectURL(file)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    Object.keys(formData).forEach(key => {
      data.append(key, formData[key]);
    });
    images.forEach((image) => data.append('images', image));

    try {
      await axios.post(getApiUrl('products'), data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      alert('Produit ajouté avec succès !');
      setFormData({
        name: '',
        description: '',
        price: '',
        size: '',
        category: '',
        gender: '',
        quantite: '',
        currency: 'EUR',
      });
      setImages([]);
      setImagePreviews([]);
      e.target.reset();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'ajout du produit.");
    }
  };

  return (
    <div className="add-product-container">
      <h2 className="add-product-title">Ajouter un produit</h2>
      <form onSubmit={handleSubmit} className="add-product-form" encType="multipart/form-data">
        <input type="text" name="name" placeholder="Nom" value={formData.name} onChange={handleChange} required />
        
        <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} rows="3" required />
        
        <input type="number" name="price" placeholder="Prix (€)" value={formData.price} onChange={handleChange} required />
        
        <select name="currency" value={formData.currency} onChange={handleChange} required>
          <option value="DZD">Dinar algérien (DZD)</option>
          <option value="EUR">Euro (EUR)</option>
          <option value="USD">Dollar américain (USD)</option>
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

        <select name="category" value={formData.category} onChange={handleChange} required>
          <option value="">Sélectionner une catégorie</option>
          {categories.map((category) => (
            <option key={category._id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>

        <select name="gender" value={formData.gender} onChange={handleChange} required>
          <option value="">Genre</option>
          <option value="Homme">Homme</option>
          <option value="Femme">Femme</option>
        </select>

        <input type="file" accept="image/*" multiple onChange={handleImageChange} required />

        {imagePreviews.length > 0 && (
          <div className="image-preview-grid">
            {imagePreviews.map((preview, index) => (
              <img key={index} src={preview} alt={`Aperçu ${index + 1}`} />
            ))}
          </div>
        )}

        <input type="number" name="quantite" placeholder="Quantité en stock" value={formData.quantite} onChange={handleChange} required />

        <button type="submit" className="add-product-button">Ajouter</button>
      </form>
    </div>
  );
};

export default AddProduct;
