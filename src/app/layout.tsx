import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NodKaro",
  description: "Extra work, approved before it starts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
