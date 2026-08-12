import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '../components/AppShell';
import { TaskProvider } from '../store/TaskProvider';

export const metadata: Metadata = {
  title: 'Simulasi Tugas Local Shop — MyRDL',
  description:
    'Simulasi UI & logic integrasi tugas Local Shop (Jastip/Etalase) di MyRDL',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#E8EDF5]">
        <TaskProvider>
          <AppShell>{children}</AppShell>
        </TaskProvider>
      </body>
    </html>
  );
}
