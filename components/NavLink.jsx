'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

const NavLink = forwardRef(
  (
    {
      href,
      className,
      activeClassName,
      pendingClassName, // kept for API compatibility
      ...props
    },
    ref
  ) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
      <Link
        ref={ref}
        href={href}
        className={cn(
          className,
          isActive && activeClassName
        )}
        {...props}
      />
    );
  }
);

NavLink.displayName = 'NavLink';

export { NavLink };
