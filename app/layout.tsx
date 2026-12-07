import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import PermissionChecker from "@/components/PermissionChecker/PermissionChecker";
import { LocationProvider } from "@/context/LocationContext";
import AuthGuard from "@/components/auth/AuthGuard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Nagrik360",
  description: "Nagrik360 - Voice of the People",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
        suppressHydrationWarning
      >
        <LocationProvider>
          <AuthGuard>
            <PermissionChecker/>
            {children}
            <Toaster richColors position="top-center" />
          </AuthGuard>
        </LocationProvider>
      </body>
    </html>
  );
}
