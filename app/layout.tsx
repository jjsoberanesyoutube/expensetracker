import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/providers/ToastProvider';

export const metadata: Metadata = {
  title: 'ExpenseApp - Gestión Inteligente de Gastos',
  description: 'Gestiona tus gastos personales con inteligencia artificial',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
