


import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "./AuthContext";
import { getApiUrl } from "../config/api";
import { CartContext } from "./CartContext.js";

const GUEST_CART_KEY = 'guestCart';

const readGuestCart = () => {
  try {
    const stored = localStorage.getItem(GUEST_CART_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => readGuestCart());
  const { user } = useContext(AuthContext);

  // 🛒 Charger le panier à l'initialisation
  useEffect(() => {
    if (user?._id) {
      const guestItems = readGuestCart();
      axios
        .post(getApiUrl('cart/merge'), { items: guestItems })
        .then((res) => {
          localStorage.removeItem(GUEST_CART_KEY);
          setCartItems(res.data.products || []);
        })
        .catch((err) => {
          console.error("❌ Erreur chargement panier :", err);
          axios.get(getApiUrl(`cart/${user._id}`))
            .then((response) => setCartItems(response.data.products || []))
            .catch(() => setCartItems([]));
        });
    } else {
      setCartItems(readGuestCart());
    }
  }, [user]);

  // ➕ Ajouter au panier
  const addToCart = async (product) => {
    if (!user?._id) {
      setCartItems((current) => {
        const existing = current.find((item) => (item.product?._id || item.productId) === product._id);
        const next = existing
          ? current.map((item) => ((item.product?._id || item.productId) === product._id
              ? { ...item, quantity: (item.quantity || 1) + 1 }
              : item))
          : [...current, { _id: `guest-${product._id}`, product, productId: product._id, quantity: 1 }];
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
        return next;
      });
      return;
    }

    try {
      const res = await axios.post(getApiUrl('cart'), {
        product,
        quantity: 1
      });

      setCartItems(res.data.products || []);
    } catch (err) {
      console.error("❌ Erreur ajout panier :", err);
    }
  };

  // ➖ Supprimer du panier
  const removeFromCart = async (productId) => {
    if (!user?._id) {
      setCartItems((current) => {
        const next = current.filter((item) => (item.product?._id || item.productId) !== productId);
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
        return next;
      });
      return;
    }

    try {
      const res = await axios.delete(
        getApiUrl(`cart/${user._id}/${productId}`)
      );

      setCartItems(res.data.products || []);
    } catch (err) {
      console.error("❌ Erreur suppression panier :", err);
    }
  };

  return (
    
      <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, user }}>
        {children}
      </CartContext.Provider>
    
    
  );
};
