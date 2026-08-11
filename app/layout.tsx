import type { Metadata } from 'next';
import './globals.css';
import { PhoneShell } from '../components/PhoneShell';
import { BottomNav } from '../components/BottomNav';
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
      <body className="flex min-h-screen items-start justify-center bg-[#E8EDF5] py-8">
        <TaskProvider>
          <PhoneShell>
            <div className="flex-1 overflow-y-auto pb-16">{children}</div>
            <BottomNav />
          </PhoneShell>
        </TaskProvider>
      </body>
    </html>
  );
}
