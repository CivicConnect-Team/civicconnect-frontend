'use client';

import { Bell, BellOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export function NotificationPermissionBanner() {
  const {
    isSupported,
    isSubscribed,
    permission,
    isLoading,
    subscribe,
    unsubscribe,
  } = usePushNotifications();

  const [dismissed, setDismissed] = useState(false);
  const { toast } = useToast();

  // Don't show if not supported, already subscribed, denied, or dismissed
  if (
    !isSupported ||
    isSubscribed ||
    permission === 'denied' ||
    dismissed
  ) {
    return null;
  }

  const handleEnable = async () => {
    try {
      await subscribe();
      toast({
        title: '🔔 Notifications Enabled',
        description:
          "You'll receive updates when your issues change status.",
      });
    } catch (error) {
      toast({
        title: 'Could not enable notifications',
        description:
          error instanceof Error
            ? error.message
            : 'Please try again',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="mx-4 mt-4 p-4 bg-primary/5 border border-primary/20 rounded-xl animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Bell className="w-5 h-5 text-primary" />
        </div>

        <div className="flex-1">
          <h3 className="font-semibold text-sm mb-1">
            Enable Notifications
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Get real-time updates when your reported issues change
            status
          </p>

          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={handleEnable}
              disabled={isLoading}
            >
              {isLoading ? 'Enabling...' : 'Enable'}
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setDismissed(true)}
            >
              Not Now
            </Button>
          </div>
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function NotificationToggle() {
  const {
    isSupported,
    isSubscribed,
    permission,
    isLoading,
    subscribe,
    unsubscribe,
  } = usePushNotifications();

  const { toast } = useToast();

  if (!isSupported) {
    return (
      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
        <div className="flex items-center gap-3">
          <BellOff className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Push notifications not supported
          </span>
        </div>
      </div>
    );
  }

  if (permission === 'denied') {
    return (
      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
        <div className="flex items-center gap-3">
          <BellOff className="w-5 h-5 text-muted-foreground" />
          <div>
            <span className="text-sm text-muted-foreground">
              Notifications blocked
            </span>
            <p className="text-xs text-muted-foreground">
              Enable in browser settings
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleToggle = async () => {
    try {
      if (isSubscribed) {
        await unsubscribe();
        toast({
          title: 'Notifications Disabled',
          description:
            "You won't receive push notifications anymore.",
        });
      } else {
        await subscribe();
        toast({
          title: '🔔 Notifications Enabled',
          description:
            "You'll receive updates when your issues change status.",
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Please try again',
        variant: 'destructive',
      });
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className="flex items-center justify-between w-full p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
    >
      <div className="flex items-center gap-3">
        {isSubscribed ? (
          <Bell className="w-5 h-5 text-primary" />
        ) : (
          <BellOff className="w-5 h-5 text-muted-foreground" />
        )}
        <span className="text-sm font-medium">
          {isLoading
            ? 'Processing...'
            : isSubscribed
            ? 'Notifications On'
            : 'Notifications Off'}
        </span>
      </div>

      <div
        className={`w-10 h-6 rounded-full transition-colors ${
          isSubscribed
            ? 'bg-primary'
            : 'bg-muted-foreground/30'
        }`}
      >
        <div
          className={`w-5 h-5 mt-0.5 bg-white rounded-full shadow transition-transform ${
            isSubscribed
              ? 'translate-x-4 ml-0.5'
              : 'translate-x-0.5'
          }`}
        />
      </div>
    </button>
  );
}
