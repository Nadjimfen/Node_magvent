import { useEffect, useState } from 'react';
import axios from 'axios';
import { getApiUrl } from '../config/api';
import ProductCard from '../Components/ProductCard';
import './ProductDisplay.css';

const ProductDisplay = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios.get(getApiUrl('products'))
      .then(res => setProducts(res.data))
      .catch(err => console.error("Erreur chargement produits :", err));
  }, []);

  // Regrouper par genre, puis par catégorie
  const groupedProducts = products.reduce((acc, product) => {
    const { gender, category } = product;

    if (!acc[gender]) acc[gender] = {};
    if (!acc[gender][category]) acc[gender][category] = [];

    acc[gender][category].push(product);

    return acc;
  }, {});

  return (
    <div className="p-4">
      {Object.keys(groupedProducts).map(gender => (
        <div key={gender} className="mb-8">
          <h2 className="text-2xl font-bold text-blue-700 mb-4">{gender}</h2>

          {Object.keys(groupedProducts[gender]).map(category => (
            <div key={category} className="mb-6">
              <h3 className="text-xl font-semibold text-gray-700 mb-2">{category}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {groupedProducts[gender][category].map(product => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default ProductDisplay;
