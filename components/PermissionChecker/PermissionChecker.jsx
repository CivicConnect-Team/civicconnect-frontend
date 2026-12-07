// components/PermissionChecker.jsx
'use client';

import { useEffect, useState } from 'react';

export default function PermissionChecker() {
  const [showModal, setShowModal] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState({
    notification: 'checking',
    location: 'checking'
  });

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    // Check Notification Permission
    if ('Notification' in window) {
      const notificationStatus = Notification.permission;
      setPermissionStatus(prev => ({
        ...prev,
        notification: notificationStatus
      }));

      // Check Location Permission
      if ('permissions' in navigator) {
        try {
          const locationStatus = await navigator.permissions.query({ name: 'geolocation' });
          setPermissionStatus(prev => ({
            ...prev,
            location: locationStatus.state
          }));

          // Show modal if any permission is not granted
          if (notificationStatus !== 'granted' || locationStatus.state !== 'granted') {
            setShowModal(true);
          }
        } catch (error) {
          // Fallback: just check if geolocation is available
          checkLocationFallback(notificationStatus);
        }
      } else {
        checkLocationFallback(notificationStatus);
      }
    } else {
      setShowModal(true);
    }
  };

  const checkLocationFallback = (notificationStatus) => {
    if ('geolocation' in navigator) {
      // If we can't check permission status, show modal if notification is not granted
      if (notificationStatus !== 'granted') {
        setShowModal(true);
      }
    }
  };

  const requestPermissions = async () => {
    try {
      // Request Notification Permission
      if ('Notification' in window && Notification.permission !== 'granted') {
        const notificationPermission = await Notification.requestPermission();
        setPermissionStatus(prev => ({
          ...prev,
          notification: notificationPermission
        }));
      }

      // Request Location Permission
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            console.log('Location access granted:', position.coords.latitude, position.coords.longitude);
            setPermissionStatus(prev => ({
              ...prev,
              location: 'granted'
            }));
            setShowModal(false);
          },
          (error) => {
            console.warn('Location access denied:', error.message);
            setPermissionStatus(prev => ({
              ...prev,
              location: 'denied'
            }));
            setShowModal(false);
          },
          {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
          }
        );
      } else {
        setShowModal(false);
      }
    } catch (error) {
      console.error('Permission request error:', error);
      setShowModal(false);
    }
  };

  const handleAllowPermissions = () => {
    requestPermissions();
  };

  const handleDismiss = () => {
    setShowModal(false);
  };

  if (!showModal) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 animate-fade-in">
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800">Enable Permissions</h2>
        </div>

        <p className="text-gray-600 mb-4">
          To provide you with the best experience, we need access to:
        </p>

        <div className="space-y-3 mb-6">
          {/* <div className="flex items-start">
            <svg className="w-5 h-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <div>
              <p className="font-medium text-gray-800">Notifications</p>
              <p className="text-sm text-gray-500">Get important updates and alerts</p>
            </div>
          </div> */}

          <div className="flex items-start">
            <svg className="w-5 h-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <div>
              <p className="font-medium text-gray-800">Location</p>
              <p className="text-sm text-gray-500">Show nearby content and services</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleDismiss}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Not Now
          </button>
          <button
            onClick={handleAllowPermissions}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Allow
          </button>
        </div>

        <p className="text-xs text-gray-500 mt-4 text-center">
          You can change these permissions anytime in your browser settings
        </p>
      </div>
    </div>
  );
}