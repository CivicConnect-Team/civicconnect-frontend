"use client";

import { useRouter } from "next/navigation";
import {
  Camera,
  Map,
  FileText,
  BarChart3,
  CheckCircle,
  Clock,
  X,
} from "lucide-react";

import MobileLayout from "@/components/layout/MobileLayout";
import QuickActionCard from "@/components/home/QuickActionCard";
import StatCard from "@/components/home/StatCard";
import EmergencyBanner from "@/components/home/EmergencyBanner";
import { NotificationPermissionBanner } from "@/components/notifications/NotificationPermissionBanner";
import { userStats } from "@/data/mockData";
import { useIssueRealtimeUpdates } from "@/hooks/useIssueRealtimeUpdates";
import { useState } from "react";

const Index = () => {
  const router = useRouter();

  const [visible, setVisible] = useState(true);

  // Enable realtime updates for push notifications
  useIssueRealtimeUpdates();

  return (
    <MobileLayout>
      {/* <NotificationPermissionBanner /> */}

      <div className="p-4 space-y-5 animate-fade-in">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-foreground">
            Welcome back! 👋
          </h2>
          <p className="text-sm text-muted-foreground">
            Help us make your city better
          </p>
        </div>

        <div className="space-y-3">
          <QuickActionCard
            icon={
              <Camera className="w-6 h-6 text-white" />
            }
            title="Report a Civic Issue"
            description="Capture and submit problems instantly"
            onClick={() => router.push("/report")}
            variant="primary"
          />

          <div className="grid grid-cols-2 gap-3">
            <QuickActionCard
              icon={<Map className="w-5 h-5 text-primary" />}
              title="Nearby Issues"
              description="View on map"
              onClick={() => router.push("/map")}
            />
            <QuickActionCard
              icon={
                <FileText className="w-5 h-5 text-primary" />
              }
              title="My Issues"
              description="Track status"
              onClick={() => router.push("/my-issues")}
            />
          </div>
        </div>

        {/* <EmergencyBanner /> */}

        {/* <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">
              Your Area Stats
            </h3>
            <span className="text-xs text-muted-foreground">
              South Delhi
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <StatCard
              icon={<BarChart3 className="w-5 h-5" />}
              value={userStats.areaStats.totalInArea}
              label="Total Issues"
              variant="primary"
            />
            <StatCard
              icon={<CheckCircle className="w-5 h-5" />}
              value={userStats.areaStats.resolvedInArea}
              label="Resolved"
              variant="success"
            />
            <StatCard
              icon={<Clock className="w-5 h-5" />}
              value={
                userStats.areaStats.inProgressInArea
              }
              label="In Progress"
              variant="warning"
            />
          </div>
        </div> */}

        <div className="p-4 bg-card rounded-xl shadow-card">
          <h3 className="font-semibold text-foreground mb-3">
            Your Contribution
          </h3>
          <div className="flex items-center justify-between">
            <div className="text-center">
              <span className="text-2xl text-[#193966] font-bold text-primary">
                {userStats.totalReported}
              </span>
              <p className="text-xs text-black/50 text-muted-foreground">
                Reported
              </p>
            </div>
            <div className="w-px h-10 bg-border" />
            <div className="text-center">
              <span className="text-2xl font-bold text-[#38B86D]">
                {userStats.resolved}
              </span>
              <p className="text-xs text-black/50 text-muted-foreground">
                Resolved
              </p>
            </div>
            <div className="w-px h-10 bg-border" />
            <div className="text-center">
              <span className="text-2xl font-bold text-[#F59F0A]">
                {userStats.inProgress}
              </span>
              <p className="text-xs text-black/50 text-muted-foreground">
                Pending
              </p>
            </div>
          </div>
        </div>

        {visible && (
          <div className="relative p-4 bg-primary/5 rounded-xl border border-primary/10">
          {/* Close button */}
          <button
            onClick={() => setVisible(false)}
            className="absolute top-2 right-2 text-muted-foreground hover:text-primary"
          >
            <X size={16} />
          </button>

          <h4 className="font-medium text-sm text-primary mb-2">
            💡 Quick Tip
          </h4>

          <p className="text-xs text-muted-foreground">
            Take clear photos of issues in daylight for faster AI detection
            and quicker resolution by the department.
          </p>
        </div>
        )}
      </div>
    </MobileLayout>
  );
};

export default Index;
