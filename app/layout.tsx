import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "PropNest — New Projects from Trusted Builders",
  description: "Builder ra project list koren, customer ra khuje nin.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <Navbar />
        <main>{children}</main>
        <footer className="mt-16 border-t bg-white py-8 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} PropNest. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
