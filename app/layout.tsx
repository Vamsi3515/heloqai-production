import type { Metadata } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { FirebaseAuthSync } from "@/components/helper/FirebaseAuthSync";
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Analytics } from "@vercel/analytics/next"

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HeloqAI",
  description: "AI powered communication practice",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${monaSans.variable} antialiased main-app`}
      >
          <Providers>
            {children}
          </Providers>
      </body>

      <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    </html>
  );
}
