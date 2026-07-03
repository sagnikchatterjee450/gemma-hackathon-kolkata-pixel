import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RuralAI Teacher",
  description: "An AI-powered teacher for rural students."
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
