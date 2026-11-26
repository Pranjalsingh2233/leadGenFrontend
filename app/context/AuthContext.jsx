"use client";
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import apiClient from "../../services/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // null = loading/checking, false = logged out, object = logged in user
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize from localStorage and verify with backend
  useEffect(() => {
    let savedToken = null;
    let savedUser = null;

    try {
      savedToken = localStorage.getItem("token");
      if (savedToken === "undefined" || savedToken === "null" || !savedToken) {
        savedToken = null;
        localStorage.removeItem("token");
      }
      const userRaw = localStorage.getItem("user");
      if (userRaw && userRaw !== "undefined" && userRaw !== "null") {
        savedUser = JSON.parse(userRaw);
      }
    } catch (e) {
      console.error("Error reading from storage:", e);
    }

    if (savedToken && savedUser) {
      setUser(savedUser);
      setToken(savedToken);
    }

    // Verify session with backend (Authorization header is automatically passed by apiClient interceptor)
    apiClient.post("/user/")
      .then(res => {
        if (res.data.success && res.data.user) {
          const verifiedUser = typeof res.data.user === "object"
            ? res.data.user
            : { username: res.data.user };
          setUser(verifiedUser);
          try {
            localStorage.setItem("user", JSON.stringify(verifiedUser));
          } catch (e) {}
        } else if (!savedToken) {
          setUser(false);
          setToken(null);
        }
      })
      .catch(() => {
        if (!savedToken) {
          setUser(false);
          setToken(null);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback((userData, authToken) => {
    const formattedUser = typeof userData === "object" && userData !== null
      ? userData
      : { username: userData };

    setUser(formattedUser);
    setToken(authToken);

    try {
      if (authToken) {
        localStorage.setItem("token", authToken);
      }
      localStorage.setItem("user", JSON.stringify(formattedUser));
    } catch (e) {
      console.error("Error saving to storage:", e);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/user/logout");
    } catch (e) {
      console.error("Logout request error:", e);
    } finally {
      setUser(false);
      setToken(null);
      try {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } catch (e) {
        console.error("Error removing from storage:", e);
      }
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
