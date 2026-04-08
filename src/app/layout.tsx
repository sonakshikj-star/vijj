import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MOOD-AI-TRACKER | Student Wellness & Career Insights",
  description: "AI-powered mood tracking, study tools, and placement insights for students.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} h-screen bg-background text-foreground antialiased md:flex overflow-hidden`}>
        <Navbar />
        <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto h-full overflow-y-auto pb-24 md:pb-12">
          {children}
        </main>
      </body>
    </html>
  );
}
