import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion, useScroll, useTransform } from "framer-motion";
import { 
  Users, 
  CalendarCheck, 
  Coffee, 
  TrendingUp, 
  ShieldCheck, 
  CheckCircle2,
  Rocket,
  ArrowRight,
  Plus,
  Minus,
  Star,
  Zap,
  BarChart,
  Bell,
  Briefcase,
  DollarSign,
  Globe,
  FolderKanban,
  MessageSquare,
  LayoutDashboard,
  Settings
} from "lucide-react";
import { useState, useRef } from "react";

const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-border/50 py-4">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left hover:text-primary transition-colors"
      >
        <span className="text-lg font-semibold">{question}</span>
        {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
        className="overflow-hidden text-muted-foreground mt-2"
      >
        <p className="pb-4">{answer}</p>
      </motion.div>
    </div>
  );
};

const DashboardPreview = () => {
  return (
    <div className="relative group perspective-2000">
      <motion.div 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="w-full aspect-[16/10] bg-white border border-slate-200/60 rounded-[2rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden flex"
      >
        {/* Realistic Sidebar */}
        <div className="w-64 border-r border-border/50 bg-secondary/5 p-6 space-y-8 hidden md:block">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/20">W</div>
            <div className="space-y-1">
              <div className="h-3 w-24 bg-foreground/20 rounded-full" />
              <div className="h-2 w-16 bg-foreground/10 rounded-full" />
            </div>
          </div>
          <nav className="space-y-4">
            {[
              { Icon: LayoutDashboard, label: "Dashboard" },
              { Icon: Briefcase, label: "Recruitment" },
              { Icon: DollarSign, label: "Payroll" },
              { Icon: FolderKanban, label: "Projects" },
              { Icon: Users, label: "Team" },
              { Icon: Settings, label: "Settings" }
            ].map((item, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl transition-colors cursor-pointer ${i === 0 ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-secondary/20'}`}>
                <item.Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs font-black tracking-tight uppercase">{item.label}</span>
              </div>
            ))}
          </nav>
        </div>

        {/* Realistic Main Content */}
        <div className="flex-1 p-8 bg-background relative overflow-hidden">
          {/* Top Bar */}
          <div className="flex items-center justify-between mb-10">
            <div className="space-y-1">
              <h4 className="text-xl font-black text-foreground/90 tracking-tight">Organization Overview</h4>
              <p className="text-xs text-muted-foreground font-medium">Nexus AI Systems • Analytics Dashboard</p>
            </div>
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-secondary border flex items-center justify-center text-xs font-bold">JD</div>
              <div className="px-4 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center gap-2">
                <Plus className="w-4 h-4 text-primary" />
                <span className="text-xs font-black text-primary">Hire Talent</span>
              </div>
            </div>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-3 gap-6 mb-10">
            {[
              { label: "Total Headcount", val: "142", trend: "+12%" },
              { label: "Monthly Gross Pay", val: "$842k", trend: "0.4%" },
              { label: "Open Requisitions", val: "18", trend: "High" }
            ].map((kpi, i) => (
              <div key={i} className="p-6 rounded-2xl border bg-card/50 space-y-2 text-left hover:border-primary/30 transition-colors">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">{kpi.label}</p>
                <p className="text-3xl font-black text-foreground/90">{kpi.val}</p>
                <div className="pt-2 flex items-center gap-2">
                  <div className="h-1.5 w-12 bg-primary/20 rounded-full overflow-hidden">
                     <div className="h-full bg-primary w-2/3" />
                  </div>
                  <span className="text-[10px] font-bold text-primary">{kpi.trend}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Activity/Chart Area */}
          <div className="grid grid-cols-5 gap-6">
            <div className="col-span-3 p-6 rounded-3xl border bg-card/50 h-64 space-y-6">
              <div className="flex justify-between items-center">
                <h5 className="text-xs font-black uppercase tracking-widest text-foreground/60">Company Pulse — Live</h5>
                <div className="flex gap-2">
                  <div className="px-3 py-1 bg-primary text-white text-[10px] font-black rounded-full">ACTIVE</div>
                  <div className="px-3 py-1 bg-muted/20 text-muted-foreground text-[10px] font-black rounded-full">HISTORIC</div>
                </div>
              </div>
              <div className="flex items-end justify-between h-32 gap-3 px-2">
                {[40, 70, 45, 90, 65, 80, 55].map((h, i) => (
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: 1 + (i * 0.1) }}
                    key={i} 
                    className="flex-1 bg-primary/20 rounded-t-lg relative group/bar"
                  >
                    <div className="absolute inset-x-0 -top-6 text-[8px] font-bold text-center opacity-0 group-hover/bar:opacity-100 transition-opacity">Day {i+1}</div>
                    <div className="absolute inset-0 bg-primary opacity-20 rounded-t-lg group-hover/bar:opacity-40 transition-opacity" />
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="col-span-2 p-6 rounded-3xl border bg-card/50 space-y-6 text-left">
              <h5 className="text-xs font-black uppercase tracking-widest text-foreground/60">Recent Activity</h5>
              <div className="space-y-4">
                {[
                  { name: "Sarah Jenkins", role: "Engineering", type: "Clocked In" },
                  { name: "Michael Chen", role: "Design", type: "Requested Leave" },
                  { name: "Alex Rivera", role: "HR", type: "Posted Job" },
                  { name: "David Kim", role: "DevOps", type: "Active" }
                ].map((act, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-secondary/50 border flex items-center justify-center text-[8px] font-bold">{act.name[0]}</div>
                    <div className="flex-1">
                      <p className="text-[10px] font-bold text-foreground/90">{act.name}</p>
                      <p className="text-[8px] text-muted-foreground uppercase">{act.role} • {act.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
      
      {/* Dynamic Floating Tooltips */}
      <motion.div 
        animate={{ y: [0, -15, 0], x: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 6 }}
        className="absolute -top-12 -right-12 hidden lg:flex bg-white/90 backdrop-blur shadow-2xl border p-4 rounded-2xl items-center gap-4 z-20"
      >
        <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center text-white"><DollarSign className="w-6 h-6" /></div>
        <div className="text-left">
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Payroll Ready</p>
          <p className="text-sm font-black text-slate-900">$124,500.00</p>
        </div>
      </motion.div>

      <motion.div 
        animate={{ y: [0, 15, 0], x: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 5 }}
        className="absolute -bottom-8 -left-8 hidden lg:flex bg-slate-900 text-white shadow-2xl p-4 rounded-2xl items-center gap-4 z-20"
      >
        <div className="w-10 h-10 rounded-full bg-blue-500 p-0.5 border-2 border-white/20"><Users className="w-full h-full p-1" /></div>
        <div className="text-left">
          <p className="text-[10px] text-white/50 font-black uppercase tracking-widest">New Applicant</p>
          <p className="text-sm font-bold">Sarah J. — Senior Lead</p>
        </div>
      </motion.div>
    </div>
  );
};

export  function Landing() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);

  const features = [
    {
      title: "Recruitment (ATS)",
      description: "Manage job openings, requisition pipelines, and candidates from screening to hire.",
      icon: Briefcase,
      gradient: "from-blue-600/20 to-cyan-500/20"
    },
    {
      title: "Payroll Engine",
      description: "Automated monthly payroll with salary structures, allowances, and bulk-generated payslips.",
      icon: DollarSign,
      gradient: "from-emerald-600/20 to-teal-500/20"
    },
    {
      title: "Project Kanban",
      description: "Ship products faster with visual task boards, manager-led sprints, and real-time status.",
      icon: FolderKanban,
      gradient: "from-orange-600/20 to-amber-500/20"
    },
    {
      title: "Resource Planning",
      description: "Optimize team bandwidth with percentage-based allocation and multi-project visibility.",
      icon: BarChart,
      gradient: "from-violet-600/20 to-purple-500/20"
    },
    {
      title: "Performance & Growth",
      description: "Drive team excellence with KPI-driven 360 reviews and historical growth analytics.",
      icon: TrendingUp,
      gradient: "from-purple-600/20 to-pink-500/20"
    },
    {
      title: "Remote-Ready Tracking",
      description: "GPS-verified clock-in system that distinguishes between office and remote work sessions.",
      icon: Globe,
      gradient: "from-rose-600/20 to-red-500/20"
    },
    {
      title: "Team Chat",
      description: "Instant peer-to-peer messaging and departmental noticeboards for unified collaboration.",
      icon: MessageSquare,
      gradient: "from-indigo-600/20 to-blue-500/20"
    },
    {
      title: "Leave Management",
      description: "Sophisticated leave request flows with automated balance deductions and HR approvals.",
      icon: CalendarCheck,
      gradient: "from-yellow-600/20 to-orange-500/20"
    },
    {
      title: "Document Vault",
      description: "Secure storage for contracts, IDs, and certifications with encrypted Cloudinary hosting.",
      icon: ShieldCheck,
      gradient: "from-slate-600/20 to-gray-500/20"
    },
    {
      title: "Enterprise Core",
      description: "Multi-tenant architecture with granular RBAC permissions and whitelabeling engines.",
      icon: Zap,
      gradient: "from-blue-600/20 to-indigo-500/20"
    },
    {
      title: "Departmental Hubs",
      description: "Organize your workforce by department with specific leads and custom role isolation.",
      icon: Users,
      gradient: "from-cyan-600/20 to-blue-500/20"
    },
    {
      title: "Universal Alerts",
      description: "Real-time in-app notifications and email alerts to keep every stakeholder informed.",
      icon: Bell,
      gradient: "from-amber-600/20 to-red-500/20"
    }
  ];

  const testimonials = [
    {
      quote: "The best HR solution we've used in a decade. It just works.",
      author: "Sarah Chen",
      role: "CTO at NexusFlow",
      avatar: "SC"
    },
    {
      quote: "Workforce Pro simplified our global operations overnight.",
      author: "Marcus Aurelius",
      role: "HR Director at Imperium",
      avatar: "MA"
    }
  ];

  return (
    <div ref={containerRef} className="min-h-screen bg-background font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-black text-xl shadow-lg shadow-primary/20">
              W
            </div>
            <span className="text-xl font-bold tracking-tight">Workforce Pro</span>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
              <a href="#features" className="hover:text-foreground transition-colors">Features</a>
              <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
              <a href="#faq" className="hover:text-foreground transition-colors">Blog</a>
            </div>
            <Link href="/register">
              <Button size="sm" className="font-bold rounded-full px-5 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-all">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 md:pt-48 pb-20 px-6 overflow-hidden">
        {/* Inspiration Glow - Top Center */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-500/10 blur-[130px] rounded-full -z-10" />
        <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-purple-500/20 blur-[100px] rounded-full animate-pulse -z-10" />

        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-8"
          >
            <div className="p-1.5 rounded-full bg-primary/5 border border-primary/10 shadow-sm">
                <div className="px-4 py-1 rounded-full bg-white border border-primary/10 text-primary text-[11px] font-black uppercase tracking-widest shadow-sm">
                   Trusted by global teams
                </div>
            </div>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-5xl md:text-8xl font-medium tracking-tight leading-[1.1] mb-6 md:mb-8 font-serif italic"
          >
            Run your startup <br />
            <span className="not-italic font-bold text-foreground">IN ONE TAB.</span>
          </motion.h1>

          <motion.p 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.2, duration: 0.8 }}
             className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-8 md:mb-12 font-medium leading-relaxed"
          >
            Stop tool-hopping. Manage your **Recruitment, Payroll, and Projects** in one high-performance OS. Built exclusively for founders who scale fast.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="flex flex-col items-center gap-6"
          >
            <Link href="/register">
              <Button size="lg" className="h-14 px-10 text-lg font-bold rounded-full shadow-2xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all bg-primary text-primary-foreground">
                Get Started Now <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            
            <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.2em]">
               Join 2k+ companies Scaling with us
            </p>
          </motion.div>

          {/* Perspective Container for Dashboard */}
          <motion.div 
            style={{ scale }}
            className="mt-16 md:mt-24 max-w-5xl mx-auto relative px-4"
          >
            <div className="absolute inset-0 bg-primary/5 blur-[100px] -z-10 rounded-full scale-110" />
            <DashboardPreview />
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-6xl font-medium tracking-tight mb-6 font-serif italic">Built for <span className="not-italic font-bold">SCALE.</span></h2>
            <p className="text-lg text-muted-foreground font-medium max-w-2xl mx-auto">We've re-engineered every component for performance and ease of use.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                viewport={{ once: true }}
                className="group relative p-8 rounded-3xl bg-white border border-slate-100 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all flex flex-col h-full"
              >
                <div className="relative z-10 flex-1">
                  <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold mb-3 tracking-tight">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm font-medium leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
       <section className="py-32 bg-slate-50 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.03),transparent)] pointer-events-none" />
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-4 font-serif italic">Heard on the <span className="not-italic font-bold">FRONT LINES.</span></h2>
              <div className="flex justify-center gap-1 opacity-50">
                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-primary text-primary" />)}
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              {testimonials.map((t, i) => (
                <div key={i} className="bg-white p-12 rounded-3xl border border-slate-100 shadow-sm relative group hover:shadow-md transition-shadow">
                  <div className="text-primary/10 absolute top-8 right-8 text-6xl font-serif">"</div>
                  <p className="text-xl font-medium leading-snug text-slate-700 relative z-10">
                    "{t.quote}"
                  </p>
                  <div className="mt-10 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">{t.avatar}</div>
                    <div>
                      <p className="text-base font-bold text-slate-900">{t.author}</p>
                      <p className="text-sm text-slate-500 font-medium">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
       </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 px-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-6xl font-medium tracking-tight mb-6 font-serif italic">Choose your <span className="not-italic font-bold">POWER.</span></h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-medium">One price. Unlimited potential. No hidden fees.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Growth Plan */}
            <div className="p-10 rounded-[3rem] bg-card border border-border/50 hover:border-primary/50 transition-all flex flex-col group">
              <div className="mb-8">
                <h3 className="text-xl font-black mb-2 uppercase tracking-tighter">Growth Plan</h3>
                <p className="text-muted-foreground font-medium text-sm">For early stage teams</p>
              </div>
              <div className="mb-8 font-display">
                <span className="text-5xl font-black">$29</span>
                <span className="text-lg text-muted-foreground font-bold">/mo</span>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {["Up to 25 Employees", "Basic Attendance", "Leave Management", "Project Tracking"].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-primary" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/register">
                <Button variant="outline" className="w-full h-12 rounded-2xl font-bold border-2 hover:bg-primary hover:text-white transition-all">Get Started</Button>
              </Link>
            </div>

            {/* Scale Master */}
            <div className="p-10 rounded-[3rem] bg-primary text-primary-foreground shadow-2xl shadow-primary/40 flex flex-col relative overflow-hidden ring-4 ring-primary-foreground/10">
              <div className="absolute top-0 right-0 p-8 transform rotate-12 translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
                <Rocket className="w-40 h-40 fill-current" />
              </div>
              <div className="mb-8">
                <div className="inline-block px-4 py-1 rounded-full bg-white/20 text-[10px] font-black uppercase tracking-widest mb-4">MOST POPULAR</div>
                <h3 className="text-xl font-black mb-2 uppercase tracking-tighter">Scale Master</h3>
                <p className="text-primary-foreground/70 font-medium text-sm">Everything you need to grow</p>
              </div>
              <div className="mb-8 font-display">
                <span className="text-5xl font-black">$79</span>
                <span className="text-lg text-primary-foreground/70 font-bold">/mo</span>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {["Everything in Growth", "Full Payroll Engine", "Recruitment Pipe (ATS)", "Project Management", "Performance Reviews", "Real-time Team Chat", "Premium Branding", "Priority Support"].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-bold">
                    <CheckCircle2 className="w-4 h-4 fill-current" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/register">
                <Button className="w-full h-12 rounded-2xl font-black bg-white text-primary hover:bg-slate-100 border-none shadow-xl transition-all">Start Free Trial</Button>
              </Link>
            </div>

            {/* LTD Founder Deal */}
            <div className="p-10 rounded-[3rem] bg-slate-900 text-white shadow-2xl flex flex-col relative overflow-hidden border border-white/5 ring-1 ring-white/10">
              <div className="absolute -bottom-10 -right-10 transform -rotate-12 opacity-5 pointer-events-none text-primary">
                <Star className="w-64 h-64 fill-current" />
              </div>
              <div className="mb-8">
                <div className="inline-block px-4 py-1 rounded-full bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4 border border-primary/30">LIFETIME ACCESS</div>
                <h3 className="text-xl font-black mb-2 uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Founder Deal</h3>
                <p className="text-white/50 font-medium text-sm">One payment. Forever ownership.</p>
              </div>
              <div className="mb-8 font-display">
                <span className="text-[10px] line-through opacity-30 mr-2 uppercase tracking-widest">$999 VALUE</span>
                <span className="text-5xl font-black">$249</span>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {["LIFETIME Access", "All Premium Features", "Zero Monthly Fees", "Full Whitelabeling", "Direct Founder Support"].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-bold text-white/90">
                    <Zap className="w-4 h-4 text-primary fill-current" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/register">
                <Button className="w-full h-12 rounded-2xl font-black bg-gradient-to-r from-primary to-blue-600 text-white hover:scale-105 active:scale-95 transition-all border-none shadow-lg shadow-primary/20">Claim Lifetime Deal</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-medium mb-16 text-center font-serif italic">Frequently <span className="not-italic font-bold text-foreground">ASKED.</span></h2>
          <div className="space-y-4">
            <FAQItem 
              question="How long is the setup process?"
              answer="You can be up and running in under 5 minutes. Simply register, invite your team, and start tracking."
            />
            <FAQItem 
              question="Can I upgrade or downgrade anytime?"
              answer="Yes! Our billing is flexible. You can switch between plans at any time via your organization settings."
            />
          </div>
        </div>
      </section>

      {/* Massive CTA Section */}
      <section className="py-40 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="relative rounded-[3rem] bg-slate-900 overflow-hidden py-32 px-6 text-center">
            {/* Texture/Pattern Overlay */}
            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '24px 24px' }} />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15),transparent)] pointer-events-none" />
            
            <div className="relative z-10 max-w-4xl mx-auto">
              <h2 className="text-5xl md:text-8xl font-medium tracking-tight text-white mb-6 font-serif italic leading-[1.1]">
                Ready to <span className="not-italic font-bold">SCALE?</span>
              </h2>
              <p className="text-xl text-slate-400 mb-16 font-medium max-w-2xl mx-auto">
                 Join thousands of founders who have unified their entire workforce operation in a single high-performance tab.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <Link href="/register">
                  <Button size="lg" className="h-16 px-12 text-xl font-bold bg-white text-slate-900 hover:bg-slate-100 rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95">
                    Get Started Now
                  </Button>
                </Link>
                <Link href="#pricing">
                  <Button variant="ghost" className="text-lg font-bold text-white/70 hover:text-white transition-colors">
                    View Pricing
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 px-6 border-t border-border/50 bg-background/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12 text-center md:text-left">
          <div className="space-y-4">
            <div className="flex items-center justify-center md:justify-start gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-black text-2xl group-hover:rotate-6 transition-transform">W</div>
              <span className="text-2xl font-black tracking-tighter">Workforce Pro</span>
            </div>
            <p className="text-muted-foreground font-medium max-w-xs">The unified operating system for modern startups.</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            <div className="space-y-4">
              <h4 className="font-black text-xs uppercase tracking-widest text-foreground/50">Product</h4>
              <ul className="space-y-2 text-sm font-bold text-muted-foreground">
                <li className="hover:text-primary cursor-pointer transition-colors">Features</li>
                <li className="hover:text-primary cursor-pointer transition-colors">Security</li>
                <li className="hover:text-primary cursor-pointer transition-colors">Roadmap</li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-black text-xs uppercase tracking-widest text-foreground/50">Company</h4>
              <ul className="space-y-2 text-sm font-bold text-muted-foreground">
                <li className="hover:text-primary cursor-pointer transition-colors">About</li>
                <li className="hover:text-primary cursor-pointer transition-colors">Careers</li>
                <li className="hover:text-primary cursor-pointer transition-colors">Legal</li>
              </ul>
            </div>
          </div>

          <div className="text-sm font-bold text-muted-foreground">
            © 2026 Workforce Pro Inc. <br />
            Built with passion for engineers.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
