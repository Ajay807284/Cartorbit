import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getSessionUser, serializeAuthUser } from "@/lib/auth";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CARTORBIT — One Universe. Every Shopping Destination.",
  description:
    "Discover, compare prices, and explore products across Amazon India, Flipkart, Myntra, AJIO, Croma, Nykaa, and more — all in one unified 3D glassmorphism platform.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialUser = null;
  try {
    const sessionUser = await getSessionUser();
    initialUser = sessionUser ? serializeAuthUser(sessionUser) : null;
  } catch {
    initialUser = null;
  }

  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body
        className={`${plusJakarta.variable} ${jetbrainsMono.variable} universe-backdrop min-h-screen antialiased`}
      >
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider initialUser={initialUser}>
              <div className="flex min-h-screen flex-col">
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
