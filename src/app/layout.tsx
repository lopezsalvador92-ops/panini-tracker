import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { CollectionProvider } from "@/context/CollectionContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Panini Tracker · World Cup 2026",
  description:
    "Track your FIFA World Cup 2026 Panini sticker album — collected, missing, and available for swap.",
};

export const viewport: Viewport = {
  themeColor: "#1a4f2c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CollectionProvider>
          {children}
          <Toaster position="top-center" richColors />
        </CollectionProvider>
      </body>
    </html>
  );
}
