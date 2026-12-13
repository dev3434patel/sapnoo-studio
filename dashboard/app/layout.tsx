import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const baloo = localFont({
  src: "../public/fonts/baloo-2-latin-800-normal.woff2",
  weight: "800",
  variable: "--font-baloo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sapnoo Studio · Agents",
  description: "Live status of the Sapnoo Studio agents.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#1D2147" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={baloo.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
