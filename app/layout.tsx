import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quick Compare Bengaluru",
  description: "Compare grocery and quick-commerce prices across Bengaluru platforms."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
