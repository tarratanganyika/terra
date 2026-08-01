import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Terra Tanganyika Safaris",
  description:
    "Tanzania safaris, Kilimanjaro treks and Zanzibar holidays with Terra Tanganyika Safaris.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
