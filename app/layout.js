import './globals.css';
import AppShell from '@/components/AppShell';
import { AuthProvider } from '@/lib/authContext';
import { ToastProvider } from '@/components/ToastProvider';

export const metadata = {
  title: {
    default: 'Pynexia Labs Frontend Demos',
    template: '%s | Pynexia Labs',
  },
  description: 'Secure frontend demos for the Pynexia To-Do, Login and Product Inventory APIs.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#070b14',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <AuthProvider>
            <AppShell>{children}</AppShell>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
