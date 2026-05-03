import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CEAMS Schedule",
  description: "Clinical schedule for the CEAMS service",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
