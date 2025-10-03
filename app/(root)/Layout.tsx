import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import React from 'react';
import { Navbar } from '@heroui/react';
import Footer from '@/components/landingpage/Footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'HeloqAI - Ace Your Next Tech Interview',
  description: 'AI-Powered mock interviews with instant, actionable feedback.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-themebackground text-text-primary`}>
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}