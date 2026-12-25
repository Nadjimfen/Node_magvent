import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "../contexts/AuthContext";
import axios from "axios";

// Provider du contexte pour englober l'application
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    const sessionUser = sessionStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : sessionUser ? JSON.parse(sessionUser) : null;
  });
  const [authModal, setAuthModal] = useState({ open: false, tab: 'login' });

  // Chargement initial de l'utilisateur depuis le localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const sessionUser = sessionStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else if (sessionUser) {
      setUser(JSON.parse(sessionUser));
    }
  }, []);

  // Connexion : sauvegarde les infos utilisateur
  const login = (userData, remember = false) => {
    const userWithId = {
      ...userData,
      _id: userData._id || userData.id,
      role: userData.role === 'admin' ? 'admin' : 'user'
    };

    setUser(userWithId);
    if (remember) {
      localStorage.setItem("user", JSON.stringify(userWithId));
      sessionStorage.removeItem("user");
    } else {
      sessionStorage.setItem("user", JSON.stringify(userWithId));
      localStorage.removeItem("user");
    }
  };

  // Déconnexion
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
    delete axios.defaults.headers.common.Authorization;
  };

  const openAuthModal = useCallback((tab = 'login') => {
    setAuthModal({ open: true, tab });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal({ open: false, tab: 'login' });
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, authModal, openAuthModal, closeAuthModal }}>
      {children}
    </AuthContext.Provider>
  );
};
