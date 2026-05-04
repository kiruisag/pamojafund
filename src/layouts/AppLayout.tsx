import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, Search, PlusCircle, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';

export default function AppLayout() {
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();

  const navItems = [
    { icon: Home, label: 'Home', path: isAuthenticated ? '/dashboard' : '/' },
    { icon: Search, label: 'Explore', path: '/explore' },
    { icon: PlusCircle, label: 'Create', path: '/create' },
    { icon: User, label: 'Profile', path: isAuthenticated ? '/profile' : '/login' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans pb-20 md:pb-0 text-slate-800">
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-extrabold text-emerald-600 flex items-center gap-2 tracking-tight">
            <span className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
              P
            </span>
            PamojaFund
          </Link>
          <div className="hidden md:flex gap-6 items-center">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "text-sm font-semibold transition-colors hover:text-emerald-600",
                  location.pathname === item.path ? "text-emerald-600" : "text-slate-500"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </header>
      
      <main className="flex-1 w-full max-w-md mx-auto md:max-w-2xl lg:max-w-5xl">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white border-t border-slate-200 safe-area-pb z-50">
        <div className="flex justify-around items-center h-16 pb-safe">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path === '/dashboard' && location.pathname === '/');
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full space-y-1 text-xs font-semibold transition-colors",
                  isActive ? "text-emerald-600" : "text-slate-500 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("w-6 h-6", isActive ? "stroke-[2.5px]" : "stroke-2")} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  );
}
