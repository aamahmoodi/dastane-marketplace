import type { Metadata } from 'next';
import { Vazirmatn } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';

const vazirmatn = Vazirmatn({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-vazirmatn',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'دستانه | بازارچه آگهی‌های خانگی و دست‌ساز',
  description:
    'دست‌پخت و دست‌سازهای خانگی، بی‌واسطه از تولیدکننده — خوراکی و ترشیجات، شیرینی و کیک خانگی، زیورآلات، دکور خانه و بافتنی.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="font-sans antialiased bg-[#FAF7F2] text-[#231F1E]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
