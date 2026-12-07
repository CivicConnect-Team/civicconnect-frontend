"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { API, getAuthToken } from "@/config/api";

export default function Login() {
  const router = useRouter();

  // Form States
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Timer States
  const [timer, setTimer] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);

  // Timer Effect
  useEffect(() => {
    let interval;

    if (isTimerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev === 1) {
            setIsTimerActive(false);
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive, timer]);

  /* ================= SEND OTP ================= */
  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Log the API URL for debugging
      const apiUrl = API.auth.sentOTP;
      console.log("📡 Sending OTP request to:", apiUrl);
      console.log("📧 Email:", email);

      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const text = await res.text();
      let data;

      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }

      if (!res.ok) {
        throw new Error(data.message || "Failed to send OTP");
      }

      setOtpSent(true);
      setTimer(30);
      setIsTimerActive(true);
    } catch (err) {
      console.error("❌ OTP Error:", err);
      console.error("❌ Error details:", {
        name: err.name,
        message: err.message,
        stack: err.stack,
        apiUrl: API.auth.sentOTP
      });

      // Provide user-friendly error messages
      let errorMessage = err.message;

      if (err instanceof TypeError && err.message.includes("Failed to fetch")) {
        errorMessage = `Unable to connect to server at ${API.auth.sentOTP}. Please ensure:
1. Backend is running on http://localhost:8083
2. No firewall is blocking the connection
3. Backend is accessible from your browser`;
      } else if (err.message.includes("NetworkError") || err.message.includes("Network request failed")) {
        errorMessage = "Network error. Please check your internet connection and ensure the backend server is running.";
      } else if (err.message.includes("CORS")) {
        errorMessage = "CORS error: Backend may not be configured to allow requests from this origin.";
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };


  /* ================= RESEND OTP ================= */
  const handleResendOtp = async (e) => {
    if (e) e.preventDefault();

    try {
      setError("");
      setLoading(true);
      console.log("🔄 Resending OTP to:", email);

      const res = await fetch(API.auth.sentOTP, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const text = await res.text();
      let data;

      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }

      console.log("📧 Resend OTP Response:", data);

      if (!res.ok) {
        throw new Error(data.message || "Failed to resend OTP");
      }

      console.log("✅ OTP resent successfully");
      setTimer(30);
      setIsTimerActive(true);
    } catch (err) {
      console.error("❌ Resend OTP Error:", err);

      // Provide user-friendly error messages
      let errorMessage = err.message;

      if (err instanceof TypeError && err.message.includes("Failed to fetch")) {
        errorMessage = "Unable to connect to server. Please ensure the backend is running on http://localhost:8083";
      } else if (err.message.includes("NetworkError") || err.message.includes("Network request failed")) {
        errorMessage = "Network error. Please check your internet connection and ensure the backend server is running.";
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOGIN ================= */
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!otp.trim()) {
      setError("OTP is required");
      return;
    }

    try {
      setLoading(true);
      setError("");
      console.log("🔐 Logging in with Email:", email, "OTP:", otp);

      const res = await fetch(API.auth.login, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });

      const text = await res.text();
      let data;

      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }

      console.log("📝 Login Response Data:", data);

      if (!res.ok) {
        throw new Error(data.message || "Login failed");
      }

      console.log("✅ Login successful!");
      console.log("📋 User Data:", data);

      // ✅ Save token safely (supports different field names)
      const token = data.jwt || data.token || data.accessToken || data.data?.jwt || data.data?.token;
      if (token) {
        localStorage.setItem("authToken", token);
        console.log("🔑 Token saved to localStorage");
      } else {
        console.warn("⚠️ No token received in login response");
      }

      router.push("/home");
    } catch (err) {
      console.error("❌ Login Error:", err);

      // Provide user-friendly error messages
      let errorMessage = err.message;

      if (err instanceof TypeError && err.message.includes("Failed to fetch")) {
        errorMessage = "Unable to connect to server. Please ensure the backend is running on http://localhost:8083";
      } else if (err.message.includes("NetworkError") || err.message.includes("Network request failed")) {
        errorMessage = "Network error. Please check your internet connection and ensure the backend server is running.";
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail("");
    setOtp("");
    setOtpSent(false);
    setError("");
    setIsTimerActive(false);
    setTimer(30);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-lg">

        {/* Logo */}
        <div className="flex justify-center mb-5">
          <Image src="/image.png" alt="Logo" width={110} height={110} />
        </div>

        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">
          Login
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Enter your email to receive an OTP
        </p>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700">❌ {error}</p>
          </div>
        )}
        <form className="space-y-4">
          {/* Email Field */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              disabled={otpSent}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${otpSent
                ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                : "bg-white"
                }`}
              placeholder="your@email.com"
              required
            />
          </div>

          {/* OTP Section */}
          {otpSent && (
            <div className="space-y-4">
              {/* Success Message */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  ✅ OTP sent to <strong>{email}</strong>
                </p>
              </div>

              {/* OTP Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Enter OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  maxLength={6}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  className="w-full px-4 py-3 border-2 border-blue-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-3xl tracking-widest font-bold"
                  placeholder="000000"
                  required
                  inputMode="numeric"
                />
                <p className="text-xs text-gray-500 text-center mt-2">
                  Enter the 6-digit code sent to your email
                </p>
              </div>

              {/* Resend OTP Section */}
              <div className="flex items-center justify-between text-sm">
                {isTimerActive ? (
                  <span className="text-gray-600">
                    ⏱️ Resend OTP in <strong>{timer}s</strong>
                  </span>
                ) : (
                  <span className="text-gray-600">
                    Didn't receive OTP?{" "}
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={loading}
                      className="text-blue-600 font-semibold hover:text-blue-800 hover:underline disabled:opacity-50"
                    >
                      Resend
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 pt-4">
            {otpSent ? (
              <>
                <button
                  type="submit"
                  onClick={handleLogin}
                  disabled={loading || !otp}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg
                        className="animate-spin h-5 w-5"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Logging in...
                    </span>
                  ) : (
                    "Login"
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition"
                >
                  Change Email
                </button>
              </>
            ) : (
              <button
                type="submit"
                onClick={handleSendOtp}
                disabled={loading || !email}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Sending OTP...
                  </span>
                ) : (
                  "Send OTP"
                )}
              </button>
            )}
          </div>
        </form>

        <p className="text-xs text-center text-gray-500 mt-6">
          Don’t have an account?{" "}
          <button
            onClick={() => router.push("/signup")}
            className="text-blue-600 font-medium hover:underline"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}
