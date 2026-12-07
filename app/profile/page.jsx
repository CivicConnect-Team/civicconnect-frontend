


"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  FileText,
  HelpCircle,
  LogOut,
  ChevronRight,
  Shield,
  Pencil,
  Save,
  X,
} from "lucide-react";

import MobileLayout from "@/components/layout/MobileLayout";
import { API, getAuthHeaderValue } from "@/config/api";
import { cn } from "@/lib/utils";

const SettingItem = ({
  icon,
  label,
  value,
  onClick,
  variant = "default",
}) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left",
      variant === "danger" ? "hover:bg-critical/10" : "hover:bg-muted"
    )}
  >
    <div
      className={cn(
        "w-10 h-10 rounded-xl flex items-center justify-center",
        variant === "danger" ? "bg-critical/10" : "bg-primary/10"
      )}
    >
      {icon}
    </div>

    <div className="flex-1">
      <p
        className={cn(
          "font-medium text-sm",
          variant === "danger" && "text-critical text-[#DC2828]"
        )}
      >
        {label}
      </p>

      {value && (
        <p className="text-xs text-muted-foreground">
          {value}
        </p>
      )}
    </div>

    <ChevronRight
      className={cn(
        "w-4 h-4",
        variant === "danger"
          ? "text-critical text-[#DC2828]"
          : "text-muted-foreground"
      )}
    />
  </button>
);

const Profile = () => {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const authHeader = getAuthHeaderValue();

        if (!authHeader) {
          router.push("/login");
          return;
        }

        const response = await fetch(API.user.profile, {
          headers: {
            Authorization: authHeader,
          },
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("authToken");
            router.push("/login");
            return;
          }

          throw new Error("Failed to load profile");
        }

        const data = await response.json();

        setUser(data);

        setFormData({
          fullName: data.fullName || "",
          mobile: data.mobile || "",
          occupation: data.occupation || "",
          address: {
            locality: data.address?.locality || "",
            city: data.address?.city || "",
            state: data.address?.state || "",
            pinCode: data.address?.pinCode || "",
          },
        });
      } catch (err) {
        setError(err.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddressChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [field]: value,
      },
    }));
  };

  const handleEdit = () => {
    setError("");
    setSuccess("");
    setEditMode(true);
  };

  const handleCancel = () => {
    setFormData({
      fullName: user.fullName || "",
      mobile: user.mobile || "",
      occupation: user.occupation || "",
      address: {
        locality: user.address?.locality || "",
        city: user.address?.city || "",
        state: user.address?.state || "",
        pinCode: user.address?.pinCode || "",
      },
    });

    setError("");
    setSuccess("");
    setEditMode(false);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const authHeader = getAuthHeaderValue();

      if (!authHeader) {
        router.push("/login");
        return;
      }

      const response = await fetch(API.user.update, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          mobile: formData.mobile,
          occupation: formData.occupation,
          address: formData.address,
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Failed to update profile");
      }

      const updatedUser = await response.json();

      setUser(updatedUser);

      setFormData({
        fullName: updatedUser.fullName || "",
        mobile: updatedUser.mobile || "",
        occupation: updatedUser.occupation || "",
        address: {
          locality: updatedUser.address?.locality || "",
          city: updatedUser.address?.city || "",
          state: updatedUser.address?.state || "",
          pinCode: updatedUser.address?.pinCode || "",
        },
      });

      setEditMode(false);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userLocation");
    router.push("/login");
  };

  if (loading) {
    return (
      <MobileLayout>
        <div className="p-4 flex items-center justify-center min-h-[60vh]">
          <p className="text-sm text-muted-foreground">
            Loading profile...
          </p>
        </div>
      </MobileLayout>
    );
  }

  if (error && !user) {
    return (
      <MobileLayout>
        <div className="p-4 flex items-center justify-center min-h-[60vh]">
          <p className="text-sm text-critical">
            {error}
          </p>
        </div>
      </MobileLayout>
    );
  }

  const userName = user?.fullName || "User";
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <MobileLayout>
      <div className="p-4 space-y-5 animate-fade-in">
        <div className="flex items-center gap-4 p-4 bg-card rounded-xl shadow-card">
          <div className="w-16 h-16 rounded-full gradient-hero flex items-center justify-center overflow-hidden">
            {user.profilePic ? (
              <img
                src={user.profilePic}
                alt={userName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-2xl font-bold text-white">
                {userInitial}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold truncate">
              {userName}
            </h2>

            <p className="text-xs text-muted-foreground mt-1 truncate">
              {user.email}
            </p>

            <div className="flex items-center gap-1 mt-1 text-xs text-primary">
              <Shield className="w-3 h-3" />
              <span>
                {user.role
                  ? String(user.role).replace("ROLE_", "")
                  : "User"}
              </span>
            </div>
          </div>

          {!editMode && (
            <button
              type="button"
              onClick={handleEdit}
              className="flex shrink-0 items-center gap-1 px-3 py-2 rounded-lg bg-[#193966] text-white hover:bg-[#102B4D] text-sm font-medium shadow-sm"
            >
              <Pencil className="w-4 h-4" />
              Edit
            </button>
          )}
        </div>

        {success && (
          <div className="p-3 rounded-xl bg-green-50 text-green-700 text-sm">
            {success}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="p-4 bg-card rounded-xl shadow-card">
          <h3 className="font-semibold mb-3">
            Your Impact
          </h3>

          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <span className="text-2xl text-[#193966] font-bold">
                {user.totalIssuesReported ?? 0}
              </span>

              <p className="text-xs text-muted-foreground">
                Issues Reported
              </p>
            </div>

            <div>
              <span className="text-2xl text-[#38B86D] font-bold">
                {user.totalIssuesResolved ?? 0}
              </span>

              <p className="text-xs text-muted-foreground">
                Resolved
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <div className="p-3 border-b border-border flex items-center justify-between gap-3">
            <h3 className="font-semibold text-sm text-muted-foreground">
              Personal Details
            </h3>

            {editMode && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border bg-white text-[#193966] hover:bg-muted text-sm font-medium"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg bg-[#193966] text-white hover:bg-[#102B4D] text-sm font-medium"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            )}
          </div>

          <div className="p-4 space-y-4">
            <div>
              <label className="text-xs text-muted-foreground">
                Full Name
              </label>

              {editMode ? (
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) =>
                    handleInputChange("fullName", e.target.value)
                  }
                  className="w-full mt-1 p-3 rounded-lg border border-border bg-background outline-none focus:border-[#193966]"
                />
              ) : (
                <p className="text-sm font-medium mt-1">
                  {user.fullName || "Not available"}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs text-muted-foreground">
                Email
              </label>

              <p className="text-sm font-medium mt-1">
                {user.email || "Not available"}
              </p>
            </div>

            <div>
              <label className="text-xs text-muted-foreground">
                Mobile
              </label>

              {editMode ? (
                <input
                  type="tel"
                  value={formData.mobile}
                  onChange={(e) =>
                    handleInputChange("mobile", e.target.value)
                  }
                  className="w-full mt-1 p-3 rounded-lg border border-border bg-background outline-none focus:border-[#193966]"
                />
              ) : (
                <p className="text-sm font-medium mt-1">
                  {user.mobile || "Not available"}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs text-muted-foreground">
                Occupation
              </label>

              {editMode ? (
                <input
                  type="text"
                  value={formData.occupation}
                  onChange={(e) =>
                    handleInputChange("occupation", e.target.value)
                  }
                  className="w-full mt-1 p-3 rounded-lg border border-border bg-background outline-none focus:border-[#193966]"
                />
              ) : (
                <p className="text-sm font-medium mt-1">
                  {user.occupation || "Not available"}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <div className="p-3 border-b border-border">
            <h3 className="font-semibold text-sm text-muted-foreground">
              Address
            </h3>
          </div>

          <div className="p-4 space-y-4">
            {[
              ["locality", "Locality"],
              ["city", "City"],
              ["state", "State"],
              ["pinCode", "PIN Code"],
            ].map(([field, label]) => (
              <div key={field}>
                <label className="text-xs text-muted-foreground">
                  {label}
                </label>

                {editMode ? (
                  <input
                    type="text"
                    value={formData.address?.[field] || ""}
                    onChange={(e) =>
                      handleAddressChange(field, e.target.value)
                    }
                    className="w-full mt-1 p-3 rounded-lg border border-border bg-background outline-none focus:border-[#193966]"
                  />
                ) : (
                  <p className="text-sm font-medium mt-1">
                    {user.address?.[field] || "Not available"}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <div className="p-3 border-b border-border">
            <h3 className="font-semibold text-sm text-muted-foreground">
              Support
            </h3>
          </div>

          <div className="p-2">
            <SettingItem
              icon={<HelpCircle className="w-5 h-5 text-primary" />}
              label="Help & Support"
              value="FAQs, Contact Us"
            />

            <SettingItem
              icon={<FileText className="w-5 h-5 text-primary" />}
              label="Terms & Policies"
            />
          </div>
        </div>

        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <div className="p-2 hover:bg-[#FBE9E9]">
            <SettingItem
              icon={<LogOut className="w-5 h-5 text-[#DC2828]" />}
              label="Logout"
              variant="danger"
              onClick={handleLogout}
            />
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground py-4">
          Nagrik360 v1.0.0
        </p>
      </div>
    </MobileLayout>
  );
};

export default Profile;
