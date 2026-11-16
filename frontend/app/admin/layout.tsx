import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import AdminShell from "@/components/admin/admin-shell";
import Providers from "@/components/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0f766e" };

// The admin area has its own root layout: it is English only and has no language in its address
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Providers>
          <AdminShell>{children}</AdminShell>
        </Providers>
      </body>
    </html>
  );
}