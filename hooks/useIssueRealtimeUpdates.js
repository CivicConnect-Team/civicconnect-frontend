"use client";

import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePushNotifications } from "./usePushNotifications";
import { statusLabels } from "@/types/issue";

export function useIssueRealtimeUpdates() {
  const { isSubscribed, sendLocalNotification } = usePushNotifications();

  useEffect(() => {
    if (!isSubscribed) return;

    console.log("[Realtime] Setting up issue updates listener");

    const channel = supabase
      .channel("issue-status-updates")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "issues",
        },
        async (payload) => {
          console.log("[Realtime] Issue updated:", payload);

          const oldStatus = payload.old.status;
          const newStatus = payload.new.status;

          // Only notify on status changes
          if (oldStatus !== newStatus) {
            const statusLabel =
              statusLabels[newStatus] || newStatus;

            await sendLocalNotification(
              "📋 Issue Status Updated",
              `Your issue is now: ${statusLabel}`
            );
          }
        }
      )
      .subscribe((status) => {
        console.log("[Realtime] Subscription status:", status);
      });

    return () => {
      console.log("[Realtime] Cleaning up subscription");
      supabase.removeChannel(channel);
    };
  }, [isSubscribed, sendLocalNotification]);
}
