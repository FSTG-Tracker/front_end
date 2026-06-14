import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  UserCheck,
  Building2,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Scan,
  ListChecks,
  Camera,
  BookOpen,
  CalendarRange,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
  roles?: Array<'ADMIN' | 'PROFESSEUR' | 'ETUDIANT'>;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/',
    label: 'Tableau de bord',
    icon: <LayoutDashboard className="h-4 w-4" />,
    end: true,
  },
  {
    to: '/seances',
    label: 'Séances',
    icon: <CalendarDays className="h-4 w-4" />,
    roles: ['ADMIN', 'PROFESSEUR'],
  },
  {
    to: '/attendance',
    label: 'Scan présence IA',
    icon: <Scan className="h-4 w-4" />,
    roles: ['ADMIN', 'PROFESSEUR'],
  },
  {
    to: '/attendance/camera',
    label: 'Scan caméra',
    icon: <Camera className="h-4 w-4" />,
    roles: ['ADMIN', 'PROFESSEUR'],
  },
  {
    to: '/attendance/status',
    label: 'Statut de classe',
    icon: <ListChecks className="h-4 w-4" />,
    roles: ['ADMIN', 'PROFESSEUR'],
  },
  {
    to: '/timetable',
    label: 'Emploi du temps',
    icon: <CalendarRange className="h-4 w-4" />,
  },
  {
    to: '/absences',
    label: 'Absences',
    icon: <UserCheck className="h-4 w-4" />,
  },
  {
    to: '/docs',
    label: 'Documentation',
    icon: <BookOpen className="h-4 w-4" />,
    roles: ['ADMIN'],
  },
];

const ADMIN_ITEMS: NavItem[] = [
  {
    to: '/management',
    label: 'Gestion universitaire',
    icon: <Building2 className="h-4 w-4" />,
    roles: ['ADMIN'],
  },
  {
    to: '/face-registration',
    label: 'Reconnaissance faciale',
    icon: <Zap className="h-4 w-4" />,
    roles: ['ADMIN'],
  },
];

function NavItemLink({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        isActive ? 'nav-link-active' : 'nav-link'
      }
    >
      {item.icon}
      <span>{item.label}</span>
    </NavLink>
  );
}

export function Layout() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const roleLabel =
    user?.role === 'ADMIN'
      ? 'Administrateur'
      : user?.role === 'PROFESSEUR'
        ? 'Professeur'
        : 'Étudiant';

  const roleColor =
    user?.role === 'ADMIN'
      ? 'badge-info'
      : user?.role === 'PROFESSEUR'
        ? 'badge-success'
        : 'badge-neutral';

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-700">
        <img
          src="/logo.jpeg"
          alt="FSTracker — Université Cadi Ayyad"
          className="h-10 w-10 shrink-0 rounded-lg object-contain bg-white p-0.5 shadow-sm"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-primary-700 dark:text-primary-300">
            FSTracker
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            Université Cadi Ayyad
          </p>
        </div>
      </div>

      {/* Navigation principale */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {NAV_ITEMS.filter(
            (item) => !item.roles || item.roles.some((r) => hasRole(r))
          ).map((item) => (
            <NavItemLink key={item.to} item={item} />
          ))}
        </div>

        {hasRole('ADMIN') && (
          <div className="mt-6">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Administration
            </p>
            <div className="space-y-1">
              {ADMIN_ITEMS.map((item) => (
                <NavItemLink key={item.to} item={item} />
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Profil utilisateur */}
      <div className="shrink-0 border-t border-slate-200 p-3 dark:border-slate-700">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700 dark:bg-primary-900/30 dark:text-primary-400">
            {user?.prenom?.[0]}
            {user?.nom?.[0]}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {user?.prenom} {user?.nom}
            </p>
            <span className={`${roleColor} mt-0.5`}>{roleLabel}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-900/20 dark:hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Sidebar desktop */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 lg:block">
        {sidebarContent}
      </aside>

      {/* Sidebar mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 transform border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-700 dark:bg-slate-800 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          type="button"
          className="absolute right-3 top-3 btn-icon"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="h-4 w-4" />
        </button>
        {sidebarContent}
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-800/90 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn-icon lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-900 dark:text-slate-100">
                FSTracker
              </span>
              <ChevronRight className="h-3 w-3" />
              <span className="capitalize">{roleLabel}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
