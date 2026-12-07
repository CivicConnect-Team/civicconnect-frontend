"use client";

import { useState, useEffect } from "react";

const STORAGE_KEY = "mapbox_access_token";

export const useMapboxToken = () => {
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem(STORAGE_KEY);
    if (storedToken) {
      setToken(storedToken);
    }
    setIsLoading(false);
  }, []);

  const saveToken = (newToken) => {
    localStorage.setItem(STORAGE_KEY, newToken);
    setToken(newToken);
  };

  const clearToken = () => {
    localStorage.removeItem(STORAGE_KEY);
    setToken("");
  };

  return {
    token,
    isLoading,
    saveToken,
    clearToken,
    hasToken: !!token,
  };
};
