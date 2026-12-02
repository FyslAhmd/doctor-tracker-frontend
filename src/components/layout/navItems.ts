import { LayoutDashboard, Stethoscope, Users, type LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    description: 'Overview & clinical analytics',
  },
  {
    label: 'Doctors',
    href: '/doctors',
    icon: Stethoscope,
    description: 'Manage doctors & assigned patients',
  },
  {
    label: 'Patients',
    href: '/patients',
    icon: Users,
    description: 'Global patient directory & records',
  },
] as const;

export function getPageTitleFromPath(pathname: string): string {
  if (pathname.startsWith('/doctors/')) return 'Doctor Details';
  if (pathname.startsWith('/doctors')) return 'Doctors';
  if (pathname.startsWith('/patients')) return 'Patients';
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  return 'Doctor Tracker';
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/dashboard') {
    return pathname === '/dashboard';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
