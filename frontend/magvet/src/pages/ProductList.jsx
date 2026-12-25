import { useEffect, useState,useContext  } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import ProductCard from '../Components/ProductCard';
import './ProductList.css';
import { useCart } from '../contexts/CartContext.js';
import { AuthContext } from '../contexts/AuthContext';
import { getApiUrl } from '../config/api';
import { useLanguage } from '../contexts/LanguageContext';


const ProductList = () => {
  const { t } = useLanguage();
  const [products, setProducts] = useState([]);
  const { addToCart } = useCart();
  const location = useLocation(); // ✅ Pour lire les query params
  const { user } = useContext(AuthContext); // ✅ AJOUT ICI

  useEffect(() => {
    axios.get(getApiUrl('products'))
      .then((res) => {
        const allProducts = res.data;

        const params = new URLSearchParams(location.search);
        const selectedCategory = params.get("category");
        const selectedGender = params.get("gender");

        let filtered = allProducts;

        if (selectedCategory) {
          filtered = filtered.filter(p => p.category === selectedCategory);
        }

        if (selectedGender) {
          filtered = filtered.filter(p => p.gender === selectedGender);
        }

        setProducts(filtered);
      })
      .catch((err) => console.error(err));
  }, [location.search]); // ✅ Refait l’appel si query change

  // const handleAddToCart = (product) => {
  //   addToCart(product);
  // };
  const handleAddToCart = async (product) => {
    try {
      addToCart(product);

      await axios.post(getApiUrl('cartlogs'), {
        userId: user?._id || null,
        productId: product._id,
        quantity: 1
      });

      console.log("✅ Log ajouté !");
    } catch (err) {
      console.error("❌ Erreur lors de l’ajout au log :", err.response?.data || err);
    }
  };

  return (
    <div className="product-list-container">
      <h1 className="product-list-title">{t('products')}</h1>
      {products.length === 0 ? (
        <p>{t('noResults')}</p>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              buttonLabel={t('addToCart')}
              onButtonClick={handleAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductList;
