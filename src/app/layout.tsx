import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRUD KV | Key-Value Database Manager",
  description:
    "CRUD application built with Next.js and LevelDB - Non-relational databases workshop",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
