'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  TicketIcon,
  AlertCircle,
  HeadphonesIcon,
  History,
  Settings,
  Users,
  BarChart3,
  ServerIcon,
} from 'lucide-react';

interface SidebarProps {
  userRole: 'USER' | 'ADMIN';
}

export function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname();

  const userNavigation = [
    {
      name: 'Reportar um problema',
      href: '/user/report-problem',
      icon: AlertCircle,
    },
    {
      name: 'Solicitar apoio',
      href: '/user/request-support',
      icon: HeadphonesIcon,
    },
    {
      name: 'Histórico de tickets',
      href: '/user/history',
      icon: History,
    },
  ];

  const adminNavigation = [
    {
      name: 'Dashboard',
      href: '/admin/dashboard',
      icon: BarChart3,
    },
    {
      name: 'Usuários',
      href: '/admin/users',
      icon: Users,
    },
    {
      name: 'Serviço',
      href: '/admin/service',
      icon: ServerIcon,
    },
    {
      name: 'Configurações',
      href: '/admin/settings',
      icon: Settings,
    },
  ];

  const navigation = userRole === 'ADMIN' ? adminNavigation : userNavigation;

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center">
            <TicketIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold">Sistema de Tickets</h2>
            <p className="text-xs text-muted-foreground">
              Seção de Informática
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center space-x-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-brand-500 text-white shadow-lg'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
