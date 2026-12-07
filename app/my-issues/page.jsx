"use client";

import { useState, useEffect } from "react";
import MobileLayout from "@/components/layout/MobileLayout";
import IssueCard from "@/components/issues/IssueCard";
import { mockIssues } from "@/data/mockData";
import { statusLabels } from "@/types/issue";
import { cn } from "@/lib/utils";
import { FileText } from "lucide-react";
import { API, getAuthHeaderValue } from "@/config/api";

const statusFilters = [
  "all",
  "submitted",
  "viewed",
  "in_progress",
  "resolved",
];

const MyIssues = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [userIssues, setUserIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user issues from API
  useEffect(() => {
    const fetchUserIssues = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const authHeader = getAuthHeaderValue();
        if (!authHeader) {
          throw new Error("Please login to view your issues");
        }

        const response = await fetch(API.issues.myIssues, {
          method: "GET",
          headers: {
            Authorization: authHeader,
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ message: "Failed to fetch issues" }));
          throw new Error(errorData.message || "Failed to fetch issues");
        }

        const data = await response.json();
        
        // Transform backend response to match frontend format
        // Backend returns Page<Issue>, so we need to extract content
        const issues = data.data?.content || data.data || [];
        setUserIssues(issues);
      } catch (err) {
        console.error("Error fetching user issues:", err);
        setError(err.message);
        // Fallback to mock data for development
        setUserIssues(mockIssues.filter((issue) => issue.userId === "user-001"));
      } finally {
        setLoading(false);
      }
    };

    fetchUserIssues();
  }, []);

  const filteredIssues =
    activeFilter === "all"
      ? userIssues
      : userIssues.filter(
          (issue) => issue.status === activeFilter
        );

  return (
    <MobileLayout>
      <div className="p-4 space-y-4 animate-fade-in">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-foreground">
            My Issues
          </h2>
          <p className="text-sm text-muted-foreground">
            Track all your reported issues
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {statusFilters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                activeFilter === filter
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {filter === "all"
                ? "All"
                : statusLabels[filter]}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-sm text-muted-foreground">Loading your issues...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Issues List */}
        {!loading && filteredIssues.length > 0 && (
          <div className="space-y-3">
            {filteredIssues.map((issue) => (
              <IssueCard key={issue.id || issue._id} issue={issue} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredIssues.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">
              No issues found
            </h3>
            <p className="text-sm text-muted-foreground">
              {activeFilter === "all"
                ? "You haven't reported any issues yet"
                : `No ${statusLabels[activeFilter]?.toLowerCase() || activeFilter} issues`}
            </p>
          </div>
        )}

        {/* Stats Summary */}
        {userIssues.length > 0 && (
          <div className="p-4 bg-card rounded-xl shadow-card">
            <h4 className="font-medium mb-3">Summary</h4>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <span className="text-lg font-bold text-foreground">
                  {userIssues.length}
                </span>
                <p className="text-[10px] text-muted-foreground">
                  Total
                </p>
              </div>
              <div>
                <span className="text-lg font-bold text-muted-foreground">
                  {
                    userIssues.filter(
                      (i) =>
                        i.status === "submitted" ||
                        i.status === "viewed"
                    ).length
                  }
                </span>
                <p className="text-[10px] text-muted-foreground">
                  Pending
                </p>
              </div>
              <div>
                <span className="text-lg font-bold text-warning">
                  {
                    userIssues.filter(
                      (i) => i.status === "in_progress"
                    ).length
                  }
                </span>
                <p className="text-[10px] text-muted-foreground">
                  In Progress
                </p>
              </div>
              <div>
                <span className="text-lg font-bold text-success">
                  {
                    userIssues.filter(
                      (i) => i.status === "resolved"
                    ).length
                  }
                </span>
                <p className="text-[10px] text-muted-foreground">
                  Resolved
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </MobileLayout>
  );
};

export default MyIssues;
