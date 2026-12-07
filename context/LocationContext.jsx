"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
    const [userLocation, setUserLocation] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    const getLocation = () => {
        setLoading(true);
        setError(null);

        if (!navigator.geolocation) {
            const err = "Geolocation is not supported by your browser";
            setError(err);
            setLoading(false);
            // toast.error(err);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setUserLocation([latitude, longitude]);
                setLoading(false);
                // Optional: Save to local storage if needed
                localStorage.setItem("userLocation", JSON.stringify([latitude, longitude]));
            },
            (err) => {
                console.error("Geolocation error:", err);
                let errorMessage = "Failed to retrieve location.";

                switch (err.code) {
                    case err.PERMISSION_DENIED:
                        errorMessage = "User denied the request for Geolocation.";
                        break;
                    case err.POSITION_UNAVAILABLE:
                        errorMessage = "Location information is unavailable.";
                        break;
                    case err.TIMEOUT:
                        errorMessage = "The request to get user location timed out.";
                        break;
                    case err.UNKNOWN_ERROR:
                        errorMessage = "An unknown error occurred.";
                        break;
                }

                setError(errorMessage);
                setLoading(false);
                // toast.error(errorMessage); // Silenced to prevent errors during login/startup

                // Fallback to New Delhi if location fails - to prevent app crash
                // setUserLocation([28.6139, 77.2090]); 
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    useEffect(() => {
        // Try to get from local storage first for speed
        const savedLocation = localStorage.getItem("userLocation");
        if (savedLocation) {
            try {
                setUserLocation(JSON.parse(savedLocation));
                setLoading(false);
            } catch (e) {
                console.error("Error parsing saved location", e);
            }
        }

        // Then try to get fresh location
        getLocation();
    }, []);

    return (
        <LocationContext.Provider value={{ userLocation, error, loading, retryLocation: getLocation }}>
            {children}
        </LocationContext.Provider>
    );
};

export const useLocation = () => {
    const context = useContext(LocationContext);
    if (!context) {
        throw new Error("useLocation must be used within a LocationProvider");
    }
    return context;
};
