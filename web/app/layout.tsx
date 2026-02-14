import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Docker Sandbox Notes Demo",
  description: "Simple notes UI backed by FastAPI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
