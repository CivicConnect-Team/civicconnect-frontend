"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { API } from "../../config/api";

const Signup = () => {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [mobileNumber, setMobileNumber] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [error, setError] = useState("");

    // Timer states
    const [timer, setTimer] = useState(30);
    const [isTimerActive, setIsTimerActive] = useState(false);

    // Timer effect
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

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError("");

        // Validate required fields before sending OTP
        if (!email.trim()) {
            setError("Email is required");
            return;
        }
        if (!password.trim()) {
            setError("Password is required");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        if (!fullName.trim()) {
            setError("Full name is required");
            return;
        }
        if (!mobileNumber.trim()) {
            setError("Mobile number is required");
            return;
        }

        try {
            setSendingOtp(true);
            setError("");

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

            if (!res.ok) {
                throw new Error(data.message || "Failed to send OTP");
            }

            setOtpSent(true);
            setTimer(30);
            setIsTimerActive(true);
        } catch (err) {
            console.error("❌ OTP Error:", err);

            // Provide user-friendly error messages
            let errorMessage = err.message || "Failed to send OTP";

            if (err instanceof TypeError && err.message.includes("Failed to fetch")) {
                errorMessage = "Unable to connect to server. Please ensure the backend is running on http://localhost:8083";
            } else if (err.message.includes("NetworkError") || err.message.includes("Network request failed")) {
                errorMessage = "Network error. Please check your internet connection and ensure the backend server is running.";
            }

            setError(errorMessage);
        } finally {
            setSendingOtp(false);
        }
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // Validate all fields
        if (!email.trim()) {
            setError("Email is required");
            setLoading(false);
            return;
        }
        if (!password.trim()) {
            setError("Password is required");
            setLoading(false);
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            setLoading(false);
            return;
        }
        if (!fullName.trim()) {
            setError("Full name is required");
            setLoading(false);
            return;
        }
        if (!mobileNumber.trim()) {
            setError("Mobile number is required");
            setLoading(false);
            return;
        }
        if (!otp.trim()) {
            setError("OTP is required");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(API.auth.signup, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email.trim(),
                    password: password.trim(),
                    confirmPassword: confirmPassword.trim(),
                    fullName: fullName.trim(),
                    mobileNumber: mobileNumber.trim(),
                    otp: otp.trim(),
                }),
            });

            const text = await response.text();
            let data;

            try {
                data = JSON.parse(text);
            } catch {
                data = { message: text };
            }

            if (!response.ok) {
                throw new Error(data.message || 'Signup failed');
            }

            // Store auth token if provided (supports different field names)
            const token = data.jwt || data.token || data.accessToken || data.data?.jwt || data.data?.token;
            if (token) {
                localStorage.setItem('authToken', token);
            }

            router.push('/home');
        } catch (err) {
            console.error("❌ Signup Error:", err);

            // Provide user-friendly error messages
            let errorMessage = err.message || 'Error signing up';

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

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
            <div className="w-full max-w-sm bg-card rounded-2xl p-6 shadow-lg">

                {/* Logo */}
                <div className="flex justify-center mb-6">
                    <div className="w-30 h-30 rounded-full bg-primary flex items-center justify-center">
                        <Image
                            src="/image.png"
                            alt="Nagrik360 Logo"
                            width={110}
                            height={110}
                        />
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-xl font-semibold text-center mb-1">
                    Create Account
                </h1>
                <p className="text-sm text-muted-foreground text-center mb-6">
                    Sign up to get started
                </p>

                {/* Form */}
                <form className="space-y-3" onSubmit={otpSent ? handleSignup : handleSendOtp}>
                    {/* Full Name */}
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Full Name
                        </label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full h-11 px-3 rounded-lg border border-border
                         focus:outline-none focus:ring-2 focus:ring-primary"
                            required
                            disabled={otpSent}
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full h-11 px-3 rounded-lg border border-border
                         focus:outline-none focus:ring-2 focus:ring-primary"
                            required
                            disabled={otpSent}
                        />
                    </div>

                    {/* Mobile Number */}
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Mobile Number
                        </label>
                        <input
                            type="tel"
                            placeholder="+91 1234567890"
                            value={mobileNumber}
                            onChange={(e) => setMobileNumber(e.target.value)}
                            className="w-full h-11 px-3 rounded-lg border border-border
                         focus:outline-none focus:ring-2 focus:ring-primary"
                            required
                            disabled={otpSent}
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full h-11 px-3 pr-10 rounded-lg border border-border
                           focus:outline-none focus:ring-2 focus:ring-primary"
                                required
                                disabled={otpSent}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 top-1/2 -translate-y-1/2
                           text-muted-foreground hover:text-primary"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? (
                                    <EyeOff className="w-5 h-5" />
                                ) : (
                                    <Eye className="w-5 h-5" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Confirm Password
                        </label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full h-11 px-3 pr-10 rounded-lg border border-border
                           focus:outline-none focus:ring-2 focus:ring-primary"
                                required
                                disabled={otpSent}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword((prev) => !prev)}
                                className="absolute right-3 top-1/2 -translate-y-1/2
                           text-muted-foreground hover:text-primary"
                                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                            >
                                {showConfirmPassword ? (
                                    <EyeOff className="w-5 h-5" />
                                ) : (
                                    <Eye className="w-5 h-5" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* OTP Field (shown after OTP is sent) */}
                    {otpSent && (
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Enter OTP
                            </label>
                            <input
                                type="text"
                                placeholder="Enter 6-digit OTP"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                className="w-full h-11 px-3 rounded-lg border border-border
                         focus:outline-none focus:ring-2 focus:ring-primary"
                                required
                                maxLength={6}
                            />
                            {isTimerActive && (
                                <p className="text-xs text-muted-foreground mt-1">
                                    Resend OTP in {timer}s
                                </p>
                            )}
                            {!isTimerActive && (
                                <button
                                    type="button"
                                    onClick={handleSendOtp}
                                    disabled={sendingOtp}
                                    className="text-xs text-primary hover:underline mt-1"
                                >
                                    {sendingOtp ? "Sending..." : "Resend OTP"}
                                </button>
                            )}
                        </div>
                    )}

                    {/* Error Message */}
                    {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full h-11 rounded-lg bg-primary text-white font-medium hover:opacity-90 transition disabled:opacity-50"
                        disabled={loading || sendingOtp}
                    >
                        {loading
                            ? "Signing up..."
                            : sendingOtp
                                ? "Sending OTP..."
                                : otpSent
                                    ? "Sign Up"
                                    : "Send OTP"}
                    </button>
                </form>

                {/* Footer */}
                <p className="text-xs text-muted-foreground text-center mt-6">
                    Already have an account?{" "}
                    <button
                        onClick={() => router.push("/login")}
                        className="text-primary font-medium hover:underline"
                    >
                        Login
                    </button>
                </p>
            </div>
        </div>
    );
};

export default Signup;
