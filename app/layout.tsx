import './globals.css';
import { Outfit, Space_Grotesk, JetBrains_Mono } from 'next/font/google';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata = {
  title: 'Aura - Interactive Portfolio & Portal',
  description: 'Interactive 3D developer portfolio and administration engine',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}>
      <body className="bg-[#0D0D0D] text-[#FAFAFA] min-h-screen antialiased selection:bg-orange-500/30 selection:text-white font-sans">
        {children}
      </body>
    </html>
  );
}
