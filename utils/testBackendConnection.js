/**
 * Utility to test backend connection
 * Can be called from browser console: testBackendConnection()
 */
export async function testBackendConnection() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8083";
  const testUrl = `${baseUrl}/nagrik360/sent/otp`;

  console.log("🔍 Testing backend connection...");
  console.log("📍 Backend URL:", baseUrl);
  console.log("📍 Test endpoint:", testUrl);

  try {
    const response = await fetch(testUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: "test@example.com" }),
    });

    console.log("✅ Backend is reachable!");
    console.log("📊 Response status:", response.status);
    console.log("📊 Response headers:", Object.fromEntries(response.headers.entries()));

    const text = await response.text();
    console.log("📄 Response body:", text);

    return {
      success: true,
      status: response.status,
      message: "Backend is reachable",
    };
  } catch (error) {
    console.error("❌ Backend connection failed!");
    console.error("❌ Error:", error);
    console.error("❌ Error type:", error.constructor.name);
    console.error("❌ Error message:", error.message);

    return {
      success: false,
      error: error.message,
      message: "Backend is not reachable. Please ensure it's running on http://localhost:8083",
    };
  }
}

// Make it available globally in development
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  window.testBackendConnection = testBackendConnection;
  console.log("💡 Tip: Run testBackendConnection() in console to test backend connection");
}
