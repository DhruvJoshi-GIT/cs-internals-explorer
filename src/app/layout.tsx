import type { Metadata } from "next";
import { NavShell } from "@/components/layout/NavShell";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "CS Internals Explorer",
  description:
    "Interactive visual explainers for computer science fundamentals — sorting algorithms, CPU pipelining, B+ tree indexing, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <NavShell />
        <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
