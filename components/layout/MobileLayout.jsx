'use client';

import AppHeader from './AppHeader';
import BottomNav from './BottomNav';

const MobileLayout = ({
  children,
  showHeader = true,
  showNav = true,
}) => {
  return (
    <div className="min-h-screen bg-background flex flex-col max-w-lg mx-auto relative">
      {showHeader && <AppHeader />}

      <main className={`flex-1 ${showNav ? 'pb-20' : ''}`}>
        {children}
      </main>

      {showNav && <BottomNav />}
    </div>
  );
};

export default MobileLayout;
