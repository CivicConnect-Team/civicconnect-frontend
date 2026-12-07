'use client';

import { Home, Map, Plus, FileText, User } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
  { icon: Home, label: 'Home', path: '/home' },
  { icon: Map, label: 'Map', path: '/map' },
  { icon: Plus, label: 'Report', path: '/report', isMain: true },
  { icon: FileText, label: 'My Issues', path: '/my-issues' },
  { icon: User, label: 'Profile', path: '/profile' },
];

const BottomNav = () => {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="fixed bg-blue-600 bottom-0 left-0 right-0 z-50 bg-card border-t border-border">
      {/* 👇 bg-card added here */}
      <div className="flex items-center justify-around bg-white  h-20 max-w-lg mx-auto bg-card">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;

          if (item.isMain) {
            return (
              <button
                key={item.path}
                onClick={() => router.push(item.path)}
                className="relative -mt-6 flex items-center justify-center"
              >
                <div className="flex items-center justify-center w-14 h-14 rounded-full gradient-accent shadow-elevated transition-transform hover:scale-105 active:scale-95">
                  <Icon className="w-6 h-6 text-accent-foreground" />
                </div>
              </button>
            );
          }

          return (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={cn(
                'relative flex flex-col items-center gap-1 py-2 px-4 transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className={cn('w-5 h-5', isActive && 'text-primary')} />
              <span className="text-xs font-medium">{item.label}</span>
              {isActive && (
                <div className="absolute bottom-0 w-1 h-1 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
