

const getBaseUrl = () => {
  if (typeof window !== "undefined") {
    return (
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      "http://localhost:8083"
    );
  }

  return process.env.NEXT_PUBLIC_API_BASE_URL || "/api";
};

const BASE_URL = getBaseUrl();

if (!BASE_URL) {
  throw new Error("API base URL is not defined");
}

export const API = {
  auth: {
    signup: `${BASE_URL}/nagrik360/signup`,
    login: `${BASE_URL}/nagrik360/login`,
    sentOTP: `${BASE_URL}/nagrik360/sent/otp`,
  },

  issues: {
    report: `${BASE_URL}/nagrik360/issues/report`,
    byId: (issueId) => `${BASE_URL}/nagrik360/issues/${issueId}`,
    updateStatus: (issueId) =>
      `${BASE_URL}/nagrik360/issues/${issueId}/status`,
    getStatus: `${BASE_URL}/nagrik360/issues/stats`,
    myIssues: `${BASE_URL}/nagrik360/issues/user/my-issues`,
    nearby: `${BASE_URL}/nagrik360/issues/nearby`,
  },

  departments: {
    all: `${BASE_URL}/nagrik360/departments`,
    topPerforming: `${BASE_URL}/nagrik360/departments/top-performing`,
    update: (departmentId) =>
      `${BASE_URL}/nagrik360/departments/${departmentId}`,
  },

  user: {
    profile: `${BASE_URL}/nagrik360/user/profile`,
    update: `${BASE_URL}/nagrik360/update`,
  },
};

export const getAuthToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("authToken");
  }

  return null;
};

export const getAuthHeaderValue = () => {
  const token = getAuthToken();

  if (token) {
    return token.startsWith("Bearer ")
      ? token
      : `Bearer ${token}`;
  }

  return null;
};

export const getAuthHeaders = (includeContentType = true) => {
  const headers = {};

  if (includeContentType) {
    headers["Content-Type"] = "application/json";
  }

  const authHeader = getAuthHeaderValue();

  if (authHeader) {
    headers["Authorization"] = authHeader;
  }

  return headers;
};

