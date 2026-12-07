'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { issueTypeLabels, statusLabels } from '@/types/issue';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';

const priorityColors = {
  low: '#6b7280',
  medium: '#1e3a5f',
  high: '#f59e0b',
  critical: '#ef4444',
};

const issueEmojis = {
  pothole: '🕳️',
  water_leakage: '💧',
  garbage: '🗑️',
  streetlight: '💡',
  sewage: '🚰',
  other: '📋',
};

const MapboxMap = ({
  issues,
  accessToken,
  onIssueSelect,
  selectedIssue,
}) => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const markersRef = useRef([]);
  const popupRef = useRef(null);

  const router = useRouter();
  const [userLocation, setUserLocation] = useState(null);

  /* Get user's location */
  useEffect(() => {
    if (!navigator.geolocation) {
      setUserLocation([77.2090, 28.6139]);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation([
          position.coords.longitude,
          position.coords.latitude,
        ]);
      },
      () => {
        setUserLocation([77.2090, 28.6139]); // New Delhi fallback
      }
    );
  }, []);

  /* Initialize map */
  useEffect(() => {
    if (!mapContainer.current || !accessToken || !userLocation) return;

    mapboxgl.accessToken = accessToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: userLocation,
      zoom: 14,
    });

    map.current.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: true,
      }),
      'top-right'
    );

    new mapboxgl.Marker({ color: '#1e3a5f' })
      .setLngLat(userLocation)
      .addTo(map.current);

    const geolocateControl = new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showUserHeading: true,
    });

    map.current.addControl(geolocateControl, 'top-right');

    return () => {
      map.current?.remove();
    };
  }, [accessToken, userLocation]);

  /* Add issue markers */
  useEffect(() => {
    if (!map.current) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    issues.forEach((issue) => {
      const el = document.createElement('div');
      el.style.cssText = `
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background-color: ${priorityColors[issue.priority]};
        border: 3px solid white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        transition: transform 0.2s ease;
        ${issue.priority === 'critical' ? 'animation: pulse 2s infinite;' : ''}
      `;
      el.innerHTML = issueEmojis[issue.type] || '📋';

      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.2)';
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)';
      });

      const popupContent = document.createElement('div');
      popupContent.innerHTML = `
        <div style="padding: 8px; min-width: 200px;">
          <div style="display: flex; gap: 8px;">
            <img src="${issue.images[0]}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover;" />
            <div>
              <h4 style="margin:0;font-weight:600;font-size:14px;">
                ${issueTypeLabels[issue.type]}
              </h4>
              <span style="
                display:inline-block;
                padding:2px 8px;
                border-radius:12px;
                font-size:10px;
                font-weight:500;
                margin-top:4px;
              ">
                ${statusLabels[issue.status]}
              </span>
            </div>
          </div>

          <p style="margin:8px 0 4px;font-size:11px;color:#6b7280;">
            📍 ${issue.location.address}
          </p>

          <p style="margin:0 0 8px;font-size:10px;color:#9ca3af;">
            ⏱️ ${formatDistanceToNow(issue.createdAt, { addSuffix: true })}
          </p>

          <button
            id="view-details-${issue.id}"
            style="
              width:100%;
              padding:8px;
              background:#1e3a5f;
              color:white;
              border:none;
              border-radius:8px;
              font-size:12px;
              font-weight:500;
              cursor:pointer;
            "
          >
            View Details
          </button>
        </div>
      `;

      const popup = new mapboxgl.Popup({ offset: 25 })
        .setDOMContent(popupContent);

      popup.on('open', () => {
        const btn = document.getElementById(
          `view-details-${issue.id}`
        );
        if (btn) {
          btn.onclick = () => {
            router.push(`/issue/${issue.id}`);
          };
        }
        onIssueSelect?.(issue);
      });

      popup.on('close', () => {
        onIssueSelect?.(null);
      });

      const marker = new mapboxgl.Marker(el)
        .setLngLat([issue.location.lng, issue.location.lat])
        .setPopup(popup)
        .addTo(map.current);

      markersRef.current.push(marker);
    });
  }, [issues, router, onIssueSelect]);

  /* Center on selected issue */
  useEffect(() => {
    if (selectedIssue && map.current) {
      map.current.flyTo({
        center: [
          selectedIssue.location.lng,
          selectedIssue.location.lat,
        ],
        zoom: 16,
        duration: 1000,
      });
    }
  }, [selectedIssue]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="absolute inset-0" />
      <style>{`
        @keyframes pulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.7); }
          50% { box-shadow: 0 0 0 10px rgba(239,68,68,0); }
        }
        .mapboxgl-popup-content {
          border-radius: 12px;
          padding: 0;
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        }
        .mapboxgl-popup-close-button {
          font-size: 18px;
          padding: 4px 8px;
        }
      `}</style>
    </div>
  );
};

export default MapboxMap;
