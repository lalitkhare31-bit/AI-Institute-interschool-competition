import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { AuthProvider } from '@/context/AuthContext';
import { Header } from '@/components/Header';
import { AnnouncementBar } from '@/components/AnnouncementBar';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'AI Institute Satana | Interschool AI Competition 2026–27',
  description:
    'Official digital portal for AI Institute Satana Interschool Artificial Intelligence Competition for Standards 8, 9, and 10 in Satana, Baglan, and Nashik district, Maharashtra.',
  keywords: [
    'AI Institute Satana',
    'Interschool AI Competition',
    'Satana AI',
    'Nashik District Schools AI',
    'Student AI Quiz',
    'Baglan Taluka',
    'Artificial Intelligence Competition Maharashtra',
  ],
  authors: [{ name: 'AI Institute Satana' }],
  openGraph: {
    title: 'AI Institute Satana | Interschool AI Competition 2026–27',
    description:
      'Discover AI. Create the Future. Interschool Artificial Intelligence Competition for Standards 8, 9, and 10.',
    url: 'https://aiinstitutesatana.edu.in',
    siteName: 'AI Institute Satana',
    locale: 'en_IN',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans antialiased text-slate-800 bg-slate-50 selection:bg-blue-600 selection:text-white">
        <LanguageProvider>
          <AuthProvider>
            <AnnouncementBar />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
