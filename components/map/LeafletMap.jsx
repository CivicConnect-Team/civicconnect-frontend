"use client";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";
import { issueTypeLabels, statusLabels } from "@/types/issue";
import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";

// Component to recenter map when location changes
function RecenterMap({ location }) {
    const map = useMap();
    useEffect(() => {
        if (location) {
            map.flyTo(location, 15);
        }
    }, [location, map]);
    return null;
}

const LeafletMap = ({ issues, userLocation, onIssueSelect, selectedIssue }) => {
    const router = useRouter();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return <div className="h-full w-full flex items-center justify-center bg-gray-100">Loading Map...</div>;

    // Default center (New Delhi) if user location is not available yet
    const center = userLocation || [28.6139, 77.2090];

    return (
        <MapContainer
            center={center}
            zoom={13}
            style={{ height: "100%", width: "100%" }}
            className="z-0"
        >
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {/* Recenter map when user location is found */}
            {userLocation && <RecenterMap location={userLocation} />}

            {/* User Location Marker */}
            {userLocation && (
                <Marker position={userLocation}>
                    <Popup>
                        <div className="text-center font-bold">You are here</div>
                    </Popup>
                </Marker>
            )}

            {/* Issue Markers */}
            {issues.map((issue) => {
                // Ensure legacy coordinate arrays (lng, lat) are flipped to (lat, lng) for Leaflet if needed
                // Backend Issue model says: Double[] location.
                // Depending on how backend stores it (likely [lng, lat] for GeoJSON/MongoDB), Leaflet needs [lat, lng].
                // Let's check typical usage. If it's MongoDB GeoJson, it's [lng, lat].
                // Leaflet takes [lat, lng].

                // Safety check
                if (!issue.location) return null;

                let lat, lng;

                // Handle different location formats
                if (Array.isArray(issue.location)) {
                    // Start with assumption: MongoDB [lng, lat]
                    lng = issue.location[0];
                    lat = issue.location[1];
                } else if (typeof issue.location === 'object') {
                    // Maybe { lat: ..., lng: ... } 
                    lat = issue.location.lat;
                    lng = issue.location.lng;
                }

                if (!lat || !lng) return null;

                const position = [lat, lng];

                return (
                    <Marker
                        key={issue.id}
                        position={position}
                        eventHandlers={{
                            click: () => {
                                if (onIssueSelect) onIssueSelect(issue);
                            },
                        }}
                    >
                        <Popup>
                            <div className="min-w-[200px] p-2">
                                <div className="flex gap-2 mb-2">
                                    {issue.imageUrls && issue.imageUrls[0] ? (
                                        <img
                                            src={issue.imageUrls[0]}
                                            alt={issue.title}
                                            className="w-12 h-12 rounded object-cover"
                                        />
                                    ) : (
                                        <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-xs">
                                            No Img
                                        </div>
                                    )}
                                    <div>
                                        <h4 className="font-semibold text-sm m-0 line-clamp-1">{issueTypeLabels[issue.category] || issue.category}</h4>
                                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] bg-gray-100 text-gray-800 border`}>
                                            {statusLabels[issue.status] || issue.status}
                                        </span>
                                    </div>
                                </div>

                                <p className="text-xs text-gray-500 m-0 mb-1 truncate">
                                    📍 {issue.address || "No address"}
                                </p>

                                <p className="text-[10px] text-gray-400 m-0 mb-2">
                                    ⏱️ {issue.createdAt ? formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true }) : 'Just now'}
                                </p>

                                <button
                                    className="w-full py-1.5 bg-blue-900 text-white rounded text-xs font-medium hover:bg-blue-800 transition-colors"
                                    onClick={() => router.push(`/issue/${issue.id}`)}
                                >
                                    View Details
                                </button>
                            </div>
                        </Popup>
                    </Marker>
                );
            })}
        </MapContainer>
    );
};

export default LeafletMap;
