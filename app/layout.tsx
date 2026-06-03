import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "SS Sports Arena - Booking Dashboard",
  description: "Reserve the Alphonzo Soccer Turf and Wankhede Cricket Pitch Box. Premium full-stack online scheduling platform.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} h-full`}>
      <body className="font-sans bg-[#020502] text-zinc-100 antialiased h-full min-h-screen">
        {children}
      </body>
    </html>
  );
}
