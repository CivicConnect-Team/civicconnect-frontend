'use client';

import { Bell } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { mockNotifications } from '@/data/mockData';
import Image from 'next/image';

const AppHeader = () => {
  const router = useRouter();
  const unreadCount = mockNotifications.filter(
    (n) => !n.read
  ).length;

  return (
    <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border safe-top">
      <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg gradient-hero flex items-center justify-center">
            {/* <span className="text-primary-foreground font-bold text-sm">
              A
            </span> */}
            <Image
              src="/image.png"
              alt="Nagrik360 Logo"
              width={32}
              height={32}
              className="w-10 h-10"
            />
          </div>

          <div className="flex flex-col">
            <h1 className="text-base font-bold text-foreground leading-tight">
              Nagrik360
            </h1>
            <p className="text-[10px] text-muted-foreground -mt-0.5">
              Voice of the People
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          className="relative"
          onClick={() => router.push('/notifications')}
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-critical text-critical-foreground text-[10px] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Button>
      </div>
    </header>
  );
};

export default AppHeader;
