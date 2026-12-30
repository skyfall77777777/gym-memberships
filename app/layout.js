import { Anton, Inter } from 'next/font/google';
import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import BootstrapClient from '@/components/BootstrapClient';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { StoreProvider } from '@/components/StoreProvider';

const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-anton',
  display: 'swap'
});

const inter = Inter({
  weight: ['300', '400', '600', '800'],
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap'
});

export const metadata = {
  title: {
    default: 'IronPulse Fitness',
    template: '%s | IronPulse Fitness'
  },
  description:
    'IronPulse Fitness: gym memberships, classes, personal training and free trial booking.',
  openGraph: {
    title: 'IronPulse Fitness'
  }
};

export const viewport = {
  themeColor: '#08080a'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-bs-theme="dark" className={`${anton.variable} ${inter.variable}`}>
      <body>
        <StoreProvider>
          <BootstrapClient />
          <SiteHeader />
          <main id="content">{children}</main>
          <SiteFooter />
        </StoreProvider>
      </body>
    </html>
  );
}
