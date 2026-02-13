'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { clsx } from 'clsx';
import { createClient } from '@/lib/supabase/client';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: '📊' },
  { name: 'Gastos', href: '/expenses/new', icon: '💰' },
  { name: 'Análisis', href: '/analytics', icon: '📈' },
  { name: 'Presupuestos', href: '/budgets', icon: '🎯' },
  { name: 'Reportes', href: '/reports', icon: '📄' },
  { name: 'Perfil', href: '/profile', icon: '👤' },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <aside className="flex flex-col h-full bg-white border-r">
      <div className="flex flex-col flex-grow pt-5 overflow-y-auto">
        <div className="flex items-center justify-between px-4 mb-8">
          <h1 className="text-2xl font-bold text-indigo-600">💸 ExpenseApp</h1>
          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          )}
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={clsx(
                  'group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                  {
                    'bg-indigo-50 text-indigo-600': isActive,
                    'text-gray-700 hover:bg-gray-50': !isActive,
                  }
                )}
              >
                <span className="mr-3 text-xl">{item.icon}</span>
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="px-3 pb-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <span className="mr-3 text-xl">🚪</span>
            Cerrar Sesión
          </button>
        </div>
      </div>
    </aside>
  );
}
