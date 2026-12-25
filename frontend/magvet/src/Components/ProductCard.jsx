import { useContext, useState } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios'; // 🔴 AJOUTE CECI EN HAUT
import { getApiUrl, UPLOADS_URL } from '../config/api'; // 🔴 AJOUTE CECI EN HAUT
import { formatPrice } from '../utils/currency';
import { useLanguage } from '../contexts/LanguageContext';

const ProductCard = ({ product, onButtonClick, buttonLabel = "Ajouter au panier" }) => {
  const { user } = useContext(AuthContext);
  const { t } = useLanguage();
  const productImages = product.images?.length
    ? product.images
    : (product.imageUrl ? [product.imageUrl] : []);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const handleClick = () => {
    if (!user) {
      if (onButtonClick) onButtonClick(product);
      toast.success(`${product.name} ${t('addedToCart') || 'ajouté au panier'} ✅`);
      return;
    }
    axios.post(getApiUrl("cartlogs"), {
      userId: user._id,
      productId: product._id,
      quantity: 1,
    });

    if (onButtonClick) {
      onButtonClick(product);
     }// else {
    //   addToCart(product);
    // }

    toast.success(`${product.name} ${t('addedToCart') || 'ajouté au panier'} ✅`);
  };

  const isOutOfStock = product.quantite <= 0;

  return (
    <div className="product-card">
      <img
        src={`${UPLOADS_URL}/${productImages[activeImageIndex] || product.imageUrl}`}
        alt={product.name}
        className="product-image"
      />
      {productImages.length > 1 && (
        <div className="product-image-thumbnails">
          {productImages.map((imageName, index) => (
            <button
              type="button"
              key={imageName}
              className={index === activeImageIndex ? 'active' : ''}
              onClick={() => setActiveImageIndex(index)}
              aria-label={`Afficher l'image ${index + 1}`}
            >
              <img
                src={`${UPLOADS_URL}/${imageName}`}
                alt=""
              />
            </button>
          ))}
        </div>
      )}
      <div className="product-details">
        <h2 className="product-name">{product.name}</h2>
        <p className="product-description">{product.description}</p>

        <div className="product-footer">
          <span className="product-price">{formatPrice(product.price, product.currency)}</span>
          <span className="product-meta">
            {product.size} | {product.category} | {product.gender}
          </span>
        </div>

        <p className={`product-stock ${isOutOfStock ? 'text-red-600' : 'text-green-600'}`}>
          {isOutOfStock
            ? t('outOfStock')
            : `${t('availableQty')} : ${product.quantite}`}
        </p>

        <button
          className="add-to-cart-btn"
          onClick={handleClick}
          disabled={isOutOfStock}
          style={{
            backgroundColor: isOutOfStock ? '#ccc' : '#007bff',
            color: '#fff',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            fontWeight: 'bold',
            marginTop: '1rem',
            cursor: isOutOfStock ? 'not-allowed' : 'pointer',
          }}
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
