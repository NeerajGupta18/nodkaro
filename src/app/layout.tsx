import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NodKaro | Change approvals for construction and interiors",
  description: "Extra work, approved before it starts. Price site changes from your rate list and get your client's approval on WhatsApp.",
  openGraph: {
    title: "NodKaro",
    description: "Extra work, approved before it starts. Change order approvals for construction and interior projects.",
    type: "website",
  },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1c1917" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
