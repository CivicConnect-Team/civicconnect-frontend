"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AuthGuard({ children }) {
    const router = useRouter();
    const pathname = usePathname();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        // List of public paths that don't require authentication
        const publicPaths = ["/login", "/signup", "/"];

        // Check if current path is public
        const isPublicPath = publicPaths.includes(pathname);

        // Get token
        const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

        if (!token && !isPublicPath) {
            // Not authenticated and trying to access protected route -> Redirect to login
            router.push("/login");
        } else if (token && isPublicPath && pathname !== "/") {
            // Authenticated and trying to access login/signup -> Redirect to home
            // (Optional: You might want to allow accessing landing page "/" even if logged in, but usually apps redirect to dashboard)
            router.push("/home");
        } else {
            // Authorized
            setAuthorized(true);
        }
    }, [router, pathname]);

    // Show nothing or a loader while checking authentication
    if (!authorized) {
        // Check if we are on a public path, if so render immediately to avoid flash
        const publicPaths = ["/login", "/signup", "/"];
        if (publicPaths.includes(pathname)) {
            return <>{children}</>;
        }

        return (
            <div className="h-screen w-screen flex items-center justify-center bg-background">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return <>{children}</>;
}
