import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { 
  Shield, 
  LayoutDashboard, 
  Building2, 
  Users, 
  CreditCard,
  Settings,
  LogOut,
  ArrowLeft
} from "lucide-react";
import { useState } from "react";
import { NotificationBell } from "./NotificationBell";

export function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Overview", href: "/super-admin", icon: LayoutDashboard },
    { label: "Companies", href: "/super-admin/companies", icon: Building2 },
    { label: "Users", href: "/super-admin/users", icon: Users },
    { label: "Subscriptions", href: "/super-admin/subscriptions", icon: CreditCard },
    { label: "Settings", href: "/super-admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans text-slate-200">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-slate-900 border-r border-slate-800 h-screen sticky top-0 z-30 transition-all duration-300">
        <div className="p-8 pb-4 flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Shield className="h-6 w-6" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-base font-bold font-display tracking-tight text-white truncate">
                Workforce Pro
              </span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Super Admin</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/super-admin" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}>
                <div 
                   className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 cursor-pointer group relative",
                    isActive 
                      ? "bg-indigo-500/10 text-indigo-400" 
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 w-1 h-6 bg-indigo-500 rounded-r-full" />
                  )}
                  <item.icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", isActive ? "text-indigo-400" : "text-slate-500 group-hover:text-white")} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-slate-800">
          <Link href="/dashboard">
             <div className="flex items-center justify-center gap-2 w-full p-3 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-all text-sm font-bold cursor-pointer group">
               <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
               Switch to Tenant View
             </div>
          </Link>
        </div>

        <div className="p-6 bg-slate-900">
          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-center gap-3 overflow-hidden">
               <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex-shrink-0 flex items-center justify-center text-xs font-bold text-indigo-400">
                 {user?.username?.slice(0, 2).toUpperCase()}
               </div>
               <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-white truncate">{user?.username}</span>
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 truncate">Platform Owner</span>
               </div>
            </div>
            <button 
              onClick={() => logout()}
              className="p-2 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen bg-slate-950">
        {/* Top Header */}
        <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="text-indigo-400 hover:text-indigo-300 cursor-pointer transition-colors">Platform</span>
            <span className="text-slate-700">/</span>
            <span className="text-slate-200 font-bold capitalize">{location === '/super-admin' ? 'Overview' : location.split('/').pop()}</span>
          </div>

          <div className="flex items-center gap-4">
            <NotificationBell />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 animate-in fade-in slide-in-from-bottom-2 duration-700 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
