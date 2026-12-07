
"use client";

import { useState, useEffect, useMemo } from "react";
import { Filter, RefreshCw, Crosshair } from "lucide-react";

import MobileLayout from "@/components/layout/MobileLayout";
import { Button } from "@/components/ui/button";
import { issueTypeLabels, statusLabels } from "@/types/issue";
import { cn } from "@/lib/utils";
import { API, getAuthHeaderValue } from "@/config/api";
import { toast } from "sonner";
import { useLocation } from "@/context/LocationContext";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import dynamic from "next/dynamic";

const LeafletMap = dynamic(() => import("@/components/map/LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-muted animate-pulse">
      Loading Map...
    </div>
  ),
});

const MapView = () => {
  const {
    userLocation,
    loading: locationLoading,
    retryLocation,
  } = useLocation();

  const [issues, setIssues] = useState([]);
  const [issuesLoading, setIssuesLoading] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [filters, setFilters] = useState({
    types: [],
    statuses: [],
  });

  const fetchNearbyIssues = async () => {
    if (!userLocation) return;

    try {
      setIssuesLoading(true);

      const authHeader = getAuthHeaderValue();

      if (!authHeader) {
        localStorage.removeItem("authToken");
        router.push("/login");
        return;
      }

      const [lat, lng] = userLocation;
      const radius = 10;

      const url = `${API.issues.nearby}?latitude=${lat}&longitude=${lng}&radiusKm=${radius}`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: authHeader,
        },
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("authToken");
        toast.error("Session expired. Please login again.");
        window.location.href = "/login";
        return;
      }

      const data = await res.json();

      if (data.success) {
        setIssues(data.data || []);
        toast.success(
          `Found ${data.data?.length || 0} issues nearby`
        );
      } else {
        toast.error(
          data.message || "Failed to fetch nearby issues"
        );
      }
    } catch (error) {
      console.error("Error fetching nearby issues:", error);
      toast.error("Network error while fetching issues");
    } finally {
      setIssuesLoading(false);
    }
  };

  useEffect(() => {
    if (userLocation) {
      fetchNearbyIssues();
    }
  }, [userLocation]);

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      if (
        filters.types.length &&
        !filters.types.includes(issue.category)
      ) {
        return false;
      }

      if (
        filters.statuses.length &&
        !filters.statuses.includes(issue.status)
      ) {
        return false;
      }

      return true;
    });
  }, [issues, filters]);

  const toggleTypeFilter = (type) => {
    setFilters((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }));
  };

  const toggleStatusFilter = (status) => {
    setFilters((prev) => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status],
    }));
  };

  if (locationLoading) {
    return (
      <MobileLayout>
        <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] gap-4">
          <div className="animate-pulse text-muted-foreground">
            Locating you...
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <div className="relative h-[calc(100vh-8rem)]">
        <LeafletMap
          issues={filteredIssues}
          userLocation={userLocation}
          onIssueSelect={setSelectedIssue}
          selectedIssue={selectedIssue}
        />

        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="secondary"
                size="icon"
                className="shadow-lg"
              >
                <Filter className="w-5 h-5" />

                {(filters.types.length > 0 ||
                  filters.statuses.length > 0) && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                    {filters.types.length +
                      filters.statuses.length}
                  </span>
                )}
              </Button>
            </SheetTrigger>

            <SheetContent
              side="bottom"
              className="rounded-t-2xl z-[1100]"
            >
              <SheetHeader>
                <SheetTitle>Filter Issues</SheetTitle>
              </SheetHeader>

              <div className="space-y-5 mt-4">
                <div>
                  <h4 className="text-sm font-medium mb-2">
                    Issue Type
                  </h4>

                  <div className="flex flex-wrap gap-2">
                    {Object.keys(issueTypeLabels).map((type) => (
                      <button
                        key={type}
                        onClick={() => toggleTypeFilter(type)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                          filters.types.includes(type)
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {issueTypeLabels[type]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium mb-2">
                    Status
                  </h4>

                  <div className="flex flex-wrap gap-2">
                    {Object.keys(statusLabels).map((status) => (
                      <button
                        key={status}
                        onClick={() => toggleStatusFilter(status)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                          filters.statuses.includes(status)
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {statusLabels[status]}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() =>
                    setFilters({
                      types: [],
                      statuses: [],
                    })
                  }
                >
                  Clear All Filters
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          <Button
            variant="secondary"
            size="icon"
            className="shadow-lg"
            onClick={fetchNearbyIssues}
            disabled={issuesLoading}
          >
            <RefreshCw
              className={cn(
                "w-5 h-5",
                issuesLoading && "animate-spin"
              )}
            />
          </Button>

          <Button
            variant="secondary"
            size="icon"
            className="shadow-lg"
            onClick={retryLocation}
          >
            <Crosshair className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </MobileLayout>
  );
};

export default MapView;

