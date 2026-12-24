


import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "./AuthContext";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const { user } = useContext(AuthContext);

  // 🛒 Charger le panier à l'initialisation
  useEffect(() => {
    if (user?._id) {
      axios
        .get(`http://localhost:5000/api/cart/${user._id}`)
        .then((res) => setCartItems(res.data.products || []))
        .catch((err) => {
          console.error("❌ Erreur chargement panier :", err);
          setCartItems([]); // panier vide si erreur
        });
    }
  }, [user]);

  // ➕ Ajouter au panier
  const addToCart = async (product) => {
    try {
      const res = await axios.post("http://localhost:5000/api/cart", {
        userId: user._id,
        product,
      });

      setCartItems(res.data.products || []);
    } catch (err) {
      console.error("❌ Erreur ajout panier :", err);
    }
  };

  // ➖ Supprimer du panier
  const removeFromCart = async (productId) => {
    try {
      const res = await axios.delete(
        `http://localhost:5000/api/cart/${user._id}/${productId}`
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

export const useCart = () => useContext(CartContext);
