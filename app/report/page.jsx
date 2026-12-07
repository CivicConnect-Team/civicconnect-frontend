"use client";

import { useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Camera,
  MapPin,
  ChevronRight,
  Check,
  Loader2,
  AlertTriangle,
  X,
  ImagePlus,
} from "lucide-react";

import MobileLayout from "@/components/layout/MobileLayout";
import { Button } from "@/components/ui/button";
import { issueTypeLabels, issueTypeIcons } from "@/types/issue";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { API, getAuthHeaderValue } from "@/config/api";

/* ---------------- types ---------------- */
const steps = [
  { id: "capture", label: "Photo" },
  { id: "location", label: "Location" },
  // { id: "details", label: "Details" },
  { id: "review", label: "Review & Submit" },
];

/* ---------------- component ---------------- */
export default function ReportIssue() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEmergency = searchParams.get("emergency") === "true";
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState("capture");
  const [images, setImages] = useState([]);
  const [location, setLocation] = useState({ address: "", detected: false });
  const [issueType, setIssueType] = useState("");
  const [description, setDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const currentStepIndex = steps.findIndex(
    (s) => s.id === currentStep
  );

  /* ---------------- handlers ---------------- */
  const handleCameraCapture = () => cameraInputRef.current?.click();
  const handleGallerySelect = () => galleryInputRef.current?.click();

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (images.length >= 6) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        setImages((prev) =>
          prev.length >= 6
            ? prev
            : [...prev, {
              base64: event.target.result,  // For preview
              file: file                     // For upload
            }]
        );
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";
  };

  const handleRemoveImage = (index) => {
    const imageToRemove = images[index];

    // Clean up object URL to prevent memory leaks
    if (imageToRemove.preview) {
      URL.revokeObjectURL(imageToRemove.preview);
    }

    setImages(images.filter((_, i) => i !== index));
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Error",
        description: "Geolocation is not supported by your browser",
        variant: "destructive",
      });
      return;
    }

    setLocation({ address: "Detecting location...", detected: false });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        console.log("📍 Coordinates detected:", latitude, longitude);

        try {
          // Optional: Reverse geocoding to get address
          // For now, we'll just show coordinates or a placeholder
          // You can use OpenStreetMap Nominatim or Google Maps API here if needed
          // const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          // const data = await res.json();

          setLocation({
            address: `Lat: ${latitude.toFixed(6)}, Long: ${longitude.toFixed(6)}`,
            latitude: latitude,
            longitude: longitude,
            detected: true,
            city: "Detected Location", //Ideally fetch this
            pinCode: "",
          });

          toast({
            title: "Location Detected",
            description: "Coordinates captured successfully",
          });

        } catch (error) {
          console.error("Geocoding error:", error);
          setLocation({
            address: `Lat: ${latitude.toFixed(6)}, Long: ${longitude.toFixed(6)}`,
            latitude: latitude,
            longitude: longitude,
            detected: true,
          });
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        let errorMsg = "Unable to retrieve your location";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMsg = "User denied the request for Geolocation. Please enable location services.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMsg = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMsg = "The request to get user location timed out.";
            break;
        }
        setLocation({ address: "", detected: false });
        toast({
          title: "Location Error",
          description: errorMsg,
          variant: "destructive",
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setAiResult({ type: "pothole", confidence: 0.89 });
      setIssueType("pothole");
      setIsAnalyzing(false);
    }, 2000);
  };

  // Map frontend issue types to backend IssueCategory enum
  const mapIssueTypeToCategory = (type) => {
    const mapping = {
      pothole: "POTHOLE",
      water_leakage: "WATER_LEAK",
      sewage: "SEWAGE",
      garbage: "GARBAGE",
      streetlight: "STREETLIGHT",
      other: "OTHER",
    };
    const category = mapping[type?.toLowerCase()] || "OTHER";
    console.log("🔀 Mapping issue type:", type, "→", category);
    return category;
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (images.length === 0) {
        throw new Error("Please add at least one photo");
      }

      if (!description || description.trim().length === 0) {
        throw new Error("Please add a description");
      }

      // Check for location
      if (!location.latitude || !location.longitude) {
        // Fallback if user didn't click detect (though UI flow suggests they should)
        handleDetectLocation(); // Try to detect now? Or error out?
        // Better to block submit if no location, or use a default if allowed (but user wants "practical" so required)
        if (!location.detected) {
          throw new Error("Please detect your location before submitting");
        }
      }

      // Use detected location
      const finalLocation = {
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address || "Unknown Address",
        city: location.city || "Unknown City",
        pinCode: location.pinCode || "",
      };

      // Create issue request object matching backend IssueRequest DTO
      const issueRequest = {
        title: issueType ? `${issueTypeLabels[issueType]} Issue` : "Civic Issue",
        description: description.trim(),
        category: mapIssueTypeToCategory(issueType || "other"),
        latitude: finalLocation.latitude,
        longitude: finalLocation.longitude,
        address: finalLocation.address,
        city: finalLocation.city,
        pinCode: finalLocation.pinCode,
        isEmergency: isEmergency,
        estimatedSeverity: isEmergency ? "High" : "Medium",
      };

      // Validate request
      if (!issueRequest.latitude || !issueRequest.longitude) {
        throw new Error("Location coordinates are required");
      }
      if (!issueRequest.category) {
        throw new Error("Issue category is required");
      }

      console.log("📤 Submitting issue:", JSON.stringify(issueRequest, null, 2));
      console.log("📸 Images count:", images.length);
      images.forEach((img, idx) => {
        if (img.file) {
          console.log(`📸 Image ${idx + 1}:`, {
            name: img.file.name,
            size: img.file.size,
            type: img.file.type
          });
        }
      });

      // Create FormData with correct format for backend
      const formData = new FormData();

      // Append issue as JSON string (backend expects @RequestPart("issue") String issueJson)
      const issueJson = JSON.stringify(issueRequest);
      formData.append("issue", issueJson);
      console.log("📝 Issue JSON:", issueJson);

      // Append files (backend expects @RequestPart(value = "files", required = false) MultipartFile[] files)
      let fileCount = 0;
      images.forEach((img) => {
        if (img.file) {
          formData.append("files", img.file);
          fileCount++;
        }
      });
      console.log("📎 Files appended to FormData:", fileCount);

      // Log FormData contents (for debugging)
      console.log("📦 FormData entries:");
      for (const [key, value] of formData.entries()) {
        if (value instanceof File) {
          console.log(`  ${key}: File(${value.name}, ${value.size} bytes, ${value.type})`);
        } else {
          console.log(`  ${key}:`, typeof value === 'string' && value.length > 100 ? value.substring(0, 100) + '...' : value);
        }
      }

      // Get auth token with Bearer prefix
      const authHeader = getAuthHeaderValue();
      if (!authHeader) {
        throw new Error("Please login to report an issue");
      }

      console.log("🔗 API URL:", API.issues.report);
      console.log("🔑 Token present:", !!authHeader);

      let response;
      try {
        response = await fetch(API.issues.report, {
          method: "POST",
          headers: {
            Authorization: authHeader,
            // Don't set Content-Type for FormData - browser will set it with boundary
          },
          body: formData,
        });
      } catch (fetchError) {
        console.error("❌ Fetch error:", fetchError);
        if (fetchError instanceof TypeError && fetchError.message.includes("Failed to fetch")) {
          throw new Error("Network error: Unable to connect to server. Please check if the backend is running and your internet connection.");
        }
        throw new Error("Request failed: " + fetchError.message);
      }

      console.log("📥 Response status:", response.status, response.statusText);
      console.log("📥 Response headers:", Object.fromEntries(response.headers.entries()));

      // Read response body once (can only be read once)
      let responseText = "";
      let responseData = null;

      try {
        responseText = await response.text();
        console.log("📄 Raw response text:", responseText);
        console.log("📄 Response text length:", responseText?.length || 0);

        if (responseText && responseText.trim().length > 0) {
          try {
            responseData = JSON.parse(responseText);
            console.log("📦 Parsed JSON response:", responseData);
          } catch (parseError) {
            console.warn("⚠️ Response is not valid JSON:", parseError);
            responseData = { message: responseText, success: false };
          }
        } else {
          console.warn("⚠️ Response body is empty");
          responseData = {
            success: false,
            message: `Server returned empty response (Status: ${response.status})`
          };
        }
      } catch (readError) {
        console.error("❌ Failed to read response:", readError);
        responseData = {
          success: false,
          message: "Failed to read server response: " + readError.message
        };
      }

      // Check HTTP status code first
      if (!response.ok) {
        // Extract error message from response
        let errorMessage = `Server error: ${response.status} ${response.statusText}`;

        if (responseData) {
          if (responseData.message) {
            errorMessage = responseData.message;
          } else if (responseData.error) {
            errorMessage = responseData.error;
          } else if (typeof responseData.data === 'string') {
            errorMessage = responseData.data;
          } else if (responseData.data && responseData.data.message) {
            errorMessage = responseData.data.message;
          }
        } else if (responseText) {
          errorMessage = responseText;
        }

        console.error("❌ Backend error:", {
          status: response.status,
          statusText: response.statusText,
          responseText: responseText,
          parsedData: responseData,
          errorMessage: errorMessage
        });

        throw new Error(errorMessage);
      }

      // Check if response indicates failure (even with 200 status)
      if (responseData) {
        if (responseData.success === false) {
          const errorMessage =
            responseData.message ||
            responseData.error ||
            "Failed to submit issue";
          console.error("❌ Backend returned failure:", responseData);
          throw new Error(errorMessage);
        }

        // Success case
        if (responseData.success === true || responseData.data) {
          console.log("✅ Success response:", responseData);
        } else {
          console.warn("⚠️ Response format unexpected:", responseData);
        }
      } else {
        throw new Error("No response data received from server");
      }

      // Extract issue ID from response
      const issueId = responseData?.data?.id ||
        responseData?.data?._id ||
        responseData?.id ||
        (responseData?.data && typeof responseData.data === 'object' ? responseData.data.id || responseData.data._id : null);

      toast({
        title: "✅ Issue Reported Successfully!",
        description: `Your complaint has been submitted.${issueId ? ` ID: ${issueId}` : ""}`,
      });

      // Reset form and navigate
      setImages([]);
      setDescription("");
      setIssueType("");
      router.push("/home");
    } catch (error) {
      console.error("❌ Error submitting issue:", error);

      // Extract user-friendly error message
      let errorMessage = "Please try again or check your connection.";

      if (error.message) {
        errorMessage = error.message;
      } else if (error instanceof TypeError && error.message.includes("fetch")) {
        errorMessage = "Network error: Unable to connect to server. Please check your internet connection.";
      } else if (error.name === "AbortError") {
        errorMessage = "Request was cancelled. Please try again.";
      }

      toast({
        title: "❌ Submission Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    if (currentStep === "capture") return images.length > 0;
    if (currentStep === "location") {
      return description.trim().length > 0;
    }

    if (currentStep === "details") return issueType !== "";
    return true;
  };

  const nextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStep(steps[currentStepIndex + 1].id);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(steps[currentStepIndex - 1].id);
    }
  };

  /* ---------------- render ---------------- */
  return (
    <MobileLayout showNav={false}>
      <div className="flex flex-col h-[calc(100vh-3.5rem)]">

        {/* Progress */}
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center justify-between mb-2">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold",
                    index < currentStepIndex
                      ? "bg-success text-success-foreground"
                      : index === currentStepIndex
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {index < currentStepIndex ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "w-8 h-0.5 mx-1",
                      index < currentStepIndex ? "bg-success" : "bg-muted"
                    )}
                  />
                )}
              </div>
            ))}
          </div>
          <p className="text-sm font-medium text-center">
            {steps[currentStepIndex].label}
          </p>
        </div>

        {/* Emergency */}
        {isEmergency && (
          <div className="mx-4 mt-3 p-2 bg-critical/10 border border-critical/20 rounded-lg flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-critical" />
            <span className="text-xs font-medium text-critical">
              Emergency Report Mode
            </span>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">

          {/* CAPTURE */}
          {currentStep === "capture" && (
            <div className="space-y-6">
              {/* Hidden Inputs */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />

              {/* PRIMARY ACTION – Camera */}
              <button
                onClick={handleCameraCapture}
                disabled={images.length >= 6}
                className="w-full h-44 rounded-3xl
        bg-primary/10 border border-primary/20
        flex flex-col items-center justify-center gap-3
        text-primary transition active:scale-[0.98]
        disabled:opacity-50 disabled:active:scale-100"
              >
                <Camera className="w-10 h-10" />
                <span className="text-sm font-semibold">
                  Take a Photo
                </span>
                <span className="text-xs text-primary/70">
                  Best results in daylight
                </span>
              </button>

              {/* SECONDARY ACTION – Gallery */}
              <Button
                variant="outline"
                onClick={handleGallerySelect}
                disabled={images.length >= 6}
                className="w-full h-12 rounded-xl"
              >
                <ImagePlus className="w-5 h-5 mr-2" />
                Choose from Gallery
              </Button>

              {/* PREVIEWS */}
              {images.length > 0 && (
                <div className="space-y-3">
                  <p className="text-sm font-medium">
                    Photos ({images.length}/6)
                  </p>

                  <div className="grid grid-cols-3 gap-3">
                    {images.slice(0, 6).map((img, index) => (
                      <div
                        key={index}
                        className="relative aspect-square rounded-xl overflow-hidden"
                      >
                        <img
                          src={img.base64 || img}
                          className="w-full h-full object-cover"
                        />

                        <button
                          onClick={() => handleRemoveImage(index)}
                          className="absolute top-1 right-1
              w-6 h-6 rounded-full
              bg-black/70 flex items-center justify-center"
                        >
                          <X className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* LOCATION */}
          {currentStep === "location" && (
            <div className="space-y-4">
              {/* <div className="h-48 rounded-xl bg-primary/5 border relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <MapPin
                    className={cn(
                      "w-8 h-8",
                      location.detected ? "text-success" : "text-muted-foreground"
                    )}
                  />
                </div>
                {location.detected && (
                  <div className="absolute bottom-3 left-3 right-3 bg-card rounded-lg p-2">
                    <p className="text-xs font-medium">{location.address}</p>
                  </div>
                )}
              </div> */}
              <div className="grid grid-cols-3 gap-3">
                {images.slice(0, 6).map((img, index) => (
                  <div
                    key={index}
                    className="relative aspect-square rounded-2xl overflow-hidden bg-black/5"
                  >
                    <img
                      src={img.base64 || img}
                      className="w-full h-full object-cover"
                      alt={`location-preview-${index}`}
                    />

                    <button
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1 right-1
          w-6 h-6 rounded-full
          bg-black/70 flex items-center justify-center"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                ))}
              </div>


              <Textarea
                placeholder="Add description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <Button onClick={handleDetectLocation} className="w-full" type="button" variant={location.detected ? "secondary" : "default"}>
                <MapPin className={cn("w-4 h-4 mr-2", location.detected && "text-green-600")} />
                {location.detected ? "Update Location" : "Detect My Location"}
              </Button>
            </div>
          )}

          {/* DETAILS */}
          {currentStep === "details" && (
            <div className="space-y-4">
              <div className="p-4 bg-primary/5 rounded-xl">
                {!aiResult && !isAnalyzing && (
                  <Button size="sm" onClick={handleAnalyze}>
                    Analyze Photo
                  </Button>
                )}
                {isAnalyzing && (
                  <div className="flex items-center gap-2 text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing...
                  </div>
                )}
              </div>

              <Select value={issueType} onValueChange={setIssueType}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose issue type" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(issueTypeLabels).map((type) => (
                    <SelectItem key={type} value={type}>
                      {issueTypeLabels[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Textarea
                placeholder="Add description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          )}

          {/* REVIEW */}
          {currentStep === "review" && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {images.slice(0, 6).map((img, index) => (
                  <div
                    key={index}
                    className="relative aspect-square rounded-2xl overflow-hidden bg-black/5"
                  >
                    <img
                      src={img.base64 || img}
                      className="w-full h-full object-cover"
                      alt={`location-preview-${index}`}
                    />
                  </div>
                ))}
              </div>
              {/* <p className="font-medium">
                {issueTypeIcons[issueType]} {issueTypeLabels[issueType]}
              </p> */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-foreground">
                  Description
                </h3>

                <div className="min-h-30 rounded-xl border bg-muted/30 p-3">
                  {description ? (
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                      {description}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      No description provided
                    </p>
                  )}
                </div>
              </div>

              {/* <p className="text-sm">{location.address}</p> */}
            </div>
          )}
        </div>

        {/* Bottom */}
        <div className="p-4 border-t">
          <div className="flex gap-3">
            {currentStepIndex > 0 && (
              <Button variant="outline" onClick={prevStep} className="flex-1">
                Edit
              </Button>
            )}
            <Button
              onClick={currentStep === "review" ? handleSubmit : nextStep}
              disabled={!canProceed() || isSubmitting}
              className="flex-1"
            >
              {currentStep === "review" ? "Submit Report" : "Continue"}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
