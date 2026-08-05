import type { Metadata } from 'next';
import { displaySerif, displayScript, bodySans } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Terra Tanganyika Safaris',
  description:
    'Tanzania safaris, Kilimanjaro treks and Zanzibar holidays with Terra Tanganyika Safaris.',
  openGraph: {
    title: 'Terra Tanganyika Safaris',
    description:
      'Tanzania safaris, Kilimanjaro treks and Zanzibar holidays with Terra Tanganyika Safaris.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // globals.css sets `scroll-behavior: smooth` on <html>, which Next 16 no
      // longer overrides during navigation. Without this attribute a route
      // change would smooth-scroll the whole page instead of jumping.
      data-scroll-behavior="smooth"
      className={`${displaySerif.variable} ${displayScript.variable} ${bodySans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
