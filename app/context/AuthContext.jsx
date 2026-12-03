"use client";
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import apiClient from "../../services/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = checking, false = logged out, object = logged in user
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Listen for 401 events emitted by apiClient
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(false);
      setToken(null);
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // Verify session with backend on mount (only mark logged-in once verified or if server is unreachable with a token)
  useEffect(() => {
    let savedToken = null;
    let savedUser = null;

    try {
      const rawToken = localStorage.getItem("token");
      savedToken = rawToken ? rawToken.trim().replace(/^"|"$/g, "") : null;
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

    apiClient.post("/user/")
      .then((res) => {
        if (res.data?.success && res.data?.user) {
          const verifiedUser = typeof res.data.user === "object"
            ? res.data.user
            : { username: res.data.user };
          setUser(verifiedUser);
          if (savedToken) setToken(savedToken);
          try {
            localStorage.setItem("user", JSON.stringify(verifiedUser));
          } catch (e) {}
        } else {
          setUser(false);
          setToken(null);
          try {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
          } catch (e) {}
        }
      })
      .catch((err) => {
        const status = err?.status;
        // If backend explicitly rejected the token/session (401/404), clear stale storage
        if (status === 401 || status === 404 || !savedToken || !savedUser) {
          setUser(false);
          setToken(null);
          try {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
          } catch (e) {}
        } else {
          // Network/5xx fallback: preserve cached session temporarily
          setUser(savedUser);
          setToken(savedToken);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback((userData, authToken) => {
    const formattedUser = typeof userData === "object" && userData !== null
      ? userData
      : { username: userData };

    const cleanToken = authToken ? String(authToken).trim().replace(/^"|"$/g, "") : null;

    setUser(formattedUser);
    setToken(cleanToken);

    try {
      if (cleanToken) {
        localStorage.setItem("token", cleanToken);
      }
      localStorage.setItem("user", JSON.stringify(formattedUser));
    } catch (e) {
      console.error("Error saving to storage:", e);
    }
  }, []);

  const updateUser = useCallback((partialData) => {
    setUser((prev) => {
      if (!prev || prev === false) return prev;
      const updated = typeof prev === "object"
        ? { ...prev, ...partialData }
        : { username: prev, ...partialData };
      try {
        localStorage.setItem("user", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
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
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
