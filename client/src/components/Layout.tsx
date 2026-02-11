import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Coffee,
  LogOut,
  UserCircle,
  TrendingUp,
  BarChart3,
  Menu,
  X,
  Settings,
  Megaphone,
  FolderKanban,
  MessageSquare,
  HelpCircle,
  Shield,
  Briefcase,
  DollarSign,
  Search
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { NotificationBell } from "./NotificationBell";
import { useOrganization } from "@/hooks/use-organization";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Attendance", href: "/attendance", icon: CalendarCheck },
    { label: "Leaves", href: "/leaves", icon: Coffee },
    { label: "Performance", href: "/performance", icon: TrendingUp },
    { label: "Team Chat", href: "/chat", icon: MessageSquare },
    { label: "Projects", href: "/projects", icon: FolderKanban },
    { label: "Noticeboard", href: "/noticeboard", icon: Megaphone },
    { label: "Profile", href: "/profile", icon: UserCircle },
    // Super Admin link
    ...(user?.isSuperAdmin
      ? [{ label: "Super Admin", href: "/super-admin", icon: Shield }]
      : []),
    // Only show Employees, Analytics, and Organization to Admin/HR
    ...(user?.role === "admin" || user?.role === "hr"
      ? [
        { label: "Employees", href: "/employees", icon: Users },
        { label: "Recruitment", href: "/recruitment", icon: Briefcase },
        { label: "Payroll", href: "/payroll", icon: DollarSign },
        { label: "Analytics", href: "/analytics", icon: BarChart3 },
        { label: "Organization", href: "/organization", icon: Settings }
      ]
      : []),
  ];

  const { company } = useOrganization();

  // Apply company branding
  useEffect(() => {
    if (company?.theme?.primaryColor) {
      const root = document.documentElement;
      // Convert hex to HSL for Tailwind
      const hex = company.theme.primaryColor;
      const r = parseInt(hex.slice(1, 3), 16) / 255;
      const g = parseInt(hex.slice(3, 5), 16) / 255;
      const b = parseInt(hex.slice(5, 7), 16) / 255;

      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s, l = (max + min) / 2;

      if (max === min) {
        h = s = 0;
      } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }

      root.style.setProperty('--primary', `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`);
      root.style.setProperty('--ring', `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`);
    }
  }, [company]);


  return (
    <div className="min-h-screen bg-secondary/30 flex font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-white/80 backdrop-blur-xl border-r border-slate-200/60 h-screen sticky top-0 z-30 transition-all duration-300">
        <div className="p-8 pb-4 flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            {company?.logo ? (
              <img src={company.logo} alt={company.name} className="w-10 h-10 rounded-xl object-contain shadow-lg shadow-primary/10" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <span className="font-bold font-display text-xl">{company?.name?.[0] || "W"}</span>
              </div>
            )}
            <div className="flex flex-col overflow-hidden">
              <span className="text-base font-bold font-display tracking-tight text-foreground truncate">
                {company?.name || "Workforce Pro"}
              </span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">Enterprise</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 cursor-pointer group relative",
                    isActive
                      ? "bg-primary/5 text-primary"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 w-1 h-6 bg-primary rounded-r-full" />
                  )}
                  <item.icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-900")} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="p-6 mt-auto border-t border-slate-100/60 bg-slate-50/30">
          <div className="mb-6">
            <Link href="/support">
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold text-slate-400 hover:bg-white hover:text-slate-900 transition-all duration-200 cursor-pointer mb-1 shadow-sm border border-transparent hover:border-slate-100">
                <HelpCircle className="w-4 h-4" />
                Help & Support
              </div>
            </Link>
          </div>

          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex-shrink-0 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                {user?.username?.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-900 truncate">{user?.username}</span>
                <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 truncate">{user?.role}</span>
              </div>
            </div>
            <button
              onClick={() => logout()}
              className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-slate-100/60 px-8 py-5 flex items-center justify-between">
          <div className="md:hidden flex items-center gap-3">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 -ml-2 rounded-lg hover:bg-slate-100 transition-colors">
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
                {company?.name?.[0] || "W"}
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-400">
            <span className="hover:text-slate-900 cursor-pointer transition-colors">Nexus AI</span>
            <span className="text-slate-200">/</span>
            <span className="text-slate-900 font-bold capitalize">{location === '/' ? 'Overview' : location.slice(1).replace('-', ' ')}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group hidden sm:block">
              <input
                type="text"
                placeholder="Search anything..."
                className="h-10 pl-10 pr-4 bg-slate-50 border-none rounded-full text-xs font-medium w-48 lg:w-64 focus:w-80 transition-all duration-300 outline-none focus:ring-2 focus:ring-primary/10"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 group-focus-within:text-primary transition-colors" />
            </div>

            <div className="h-6 w-px bg-slate-100 hidden sm:block mx-1" />

            <NotificationBell />
          </div>
        </header>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-30 bg-background pt-20 px-6 space-y-4 mt-16">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <div
                  className="flex items-center gap-3 p-4 text-lg font-medium border-b border-border/50 text-foreground"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <item.icon className="w-6 h-6 text-primary" />
                  {item.label}
                </div>
              </Link>
            ))}
            <Link href="/support">
              <div
                className="flex items-center gap-3 p-4 text-lg font-medium border-b border-border/50 text-foreground"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <HelpCircle className="w-6 h-6 text-primary" />
                Help & Support
              </div>
            </Link>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-6  animate-in fade-in slide-in-from-bottom-2 duration-700 overflow-y-auto bg-[#fafbfc]">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
