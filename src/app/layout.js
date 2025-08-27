import { Inter } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'EasyAgenda - Sistema de Agendamento de Salas',
  description: 'Sistema completo para agendamento e gerenciamento de salas de reunião',
  keywords: 'agendamento, salas, reunião, gestão, booking',
  authors: [{ name: 'EasyAgenda Team' }],
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

