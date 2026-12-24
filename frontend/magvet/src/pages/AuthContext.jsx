import { useEffect, useState } from "react";
import { AuthContext } from "../contexts/AuthContext";
import axios from "axios";

// Provider du contexte pour englober l'application
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  // Chargement initial de l'utilisateur depuis le localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Connexion : sauvegarde les infos utilisateur
  const login = (userData) => {
    const userWithId = {
      ...userData,
      _id: userData._id || userData.id,
      role: userData.role === 'admin' ? 'admin' : 'user'
    };

    setUser(userWithId);
    localStorage.setItem("user", JSON.stringify(userWithId));
  };

  // Déconnexion
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    delete axios.defaults.headers.common.Authorization;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
