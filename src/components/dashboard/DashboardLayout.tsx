import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Bot, CalendarDays, MessageSquare, Phone, Clock,
  Palette, Code2, Menu, Search, Bell,
  HelpCircle, Zap, X, LogOut, MessageCircleHeart, CreditCard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBusiness } from "@/hooks/use-business";
import { useAuth } from "@/contexts/AuthContext";
import { Logo } from "@/components/ui/Logo";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const mainNav = [
  { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
  { label: "AI Agent", icon: Bot, path: "/dashboard/agent" },
  { label: "Appointments", icon: CalendarDays, path: "/dashboard/appointments" },
  { label: "Chat History", icon: MessageSquare, path: "/dashboard/chats" },
  { label: "Call Logs", icon: Phone, path: "/dashboard/calls" },
  { label: "Availability", icon: Clock, path: "/dashboard/availability" },
];

const customizeNav = [
  { label: "Widget", icon: Palette, path: "/dashboard/customize" },
  { label: "Embed & Setup", icon: Code2, path: "/dashboard/embed" },
  { label: "Subscription", icon: CreditCard, path: "/dashboard/subscription" },
  { label: "Talk to Founder", icon: MessageCircleHeart, path: "/dashboard/founder" },
];

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/agent": "AI Agent",
  "/dashboard/appointments": "Appointments",
  "/dashboard/chats": "Chat History",
  "/dashboard/calls": "Call Logs",
  "/dashboard/customize": "Customize Widget",
  "/dashboard/embed": "Embed & Setup",
  "/dashboard/subscription": "Subscription",
  "/dashboard/founder": "Talk to Founder",
  "/dashboard/availability": "Availability",
  "/dashboard/profile": "Profile",
};

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCreatingAgent, setIsCreatingAgent] = useState(false);
  const { business, chatbot, chatbots, switchChatbot, refetchChatbot } = useBusiness();
  const { user, signOut } = useAuth();
  const currentPath = location.pathname;
  const pageTitle = pageTitles[currentPath] || "Dashboard";
  const initials = (user?.user_metadata?.full_name || user?.email || "U").slice(0, 1).toUpperCase();
  const isMasterAdmin = user?.email?.includes("pramod707015");
  const websiteLabel = business?.website_url
    ? business.website_url.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : "Add your website";

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPath]);

  const handleCreateAgent = async () => {
    if (!business) return;
    setIsCreatingAgent(true);
    try {
      const { data, error } = await supabase
        .from('chatbots')
        .insert({
          business_id: business.id,
          name: `AI Agent ${chatbots?.length ? chatbots.length + 1 : 1}`,
          status: 'untrained'
        })
        .select()
        .single();
        
      if (error) throw error;
      await refetchChatbot();
      switchChatbot(data.id);
      toast.success("New AI Agent created!");
    } catch (err: any) {
      toast.error(err.message || "Failed to create agent");
    } finally {
      setIsCreatingAgent(false);
    }
  };

  const isActive = (path: string) => currentPath === path;

  const NavItem = ({ item }: { item: typeof mainNav[0] }) => (
    <Link
      to={item.path}
      onClick={() => setSidebarOpen(false)}
      className={`flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg transition-colors relative ${isActive(item.path)
          ? "bg-sidebar-accent text-sidebar-primary border-l-2 border-white -ml-[2px] pl-[18px]"
          : "text-[hsl(var(--sidebar-muted))] hover:bg-sidebar-accent hover:text-sidebar-primary"
        }`}
    >
      <item.icon className="h-[18px] w-[18px]" />
      <span>{item.label}</span>
    </Link>
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 flex items-center">
        <Logo textClassName="text-sidebar-primary mt-1" />
      </div>

      <div className="flex-1 px-3 space-y-6 overflow-y-auto">
        <div>
          <p className="px-4 mb-2 text-[10px] uppercase tracking-widest text-[hsl(var(--sidebar-muted))]">Main</p>
          <div className="space-y-0.5">{mainNav.map(item => <NavItem key={item.path} item={item} />)}</div>
        </div>
        <div>
          <p className="px-4 mb-2 text-[10px] uppercase tracking-widest text-[hsl(var(--sidebar-muted))]">Customize</p>
          <div className="space-y-0.5">{customizeNav.map(item => <NavItem key={item.path} item={item} />)}</div>
        </div>
      </div>

      <div className="border-t border-sidebar-border p-4">
        <Link
          to="/dashboard/profile"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl p-2 hover:bg-sidebar-accent transition-colors"
        >
          <div className="h-8 w-8 rounded-full bg-sidebar-accent flex items-center justify-center text-sidebar-primary text-sm font-medium">{initials}</div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-sidebar-primary truncate">{business?.name || "My Business"}</p>
            <p className="text-xs text-[hsl(var(--sidebar-muted))] truncate">{websiteLabel}</p>
          </div>
        </Link>
        <Button variant="ghost" size="sm" onClick={async () => { await signOut(); navigate("/login"); }} className="w-full mt-2 text-[hsl(var(--sidebar-muted))] hover:text-sidebar-primary hover:bg-sidebar-accent text-xs gap-1">
          <LogOut className="h-3 w-3" /> Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 bg-sidebar flex-col fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-60 bg-sidebar flex flex-col">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 text-sidebar-primary">
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-60 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-16 bg-card border-b border-border flex items-center px-4 lg:px-8 gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
            <Menu className="h-5 w-5 text-foreground" />
          </button>
          <div className="flex items-center gap-3">
             <h1 className="text-lg font-heading font-semibold text-foreground hidden sm:block">{pageTitle}</h1>
             {chatbots && chatbots.length > 0 && (chatbots.length > 1 || isMasterAdmin) && (
               <Select value={chatbot?.id || ""} onValueChange={(val) => {
                 if (val === "new_agent") {
                    handleCreateAgent();
                 } else {
                    switchChatbot(val);
                 }
               }} disabled={isCreatingAgent}>
                 <SelectTrigger className="h-8 text-xs font-medium bg-muted/50 border-0 rounded-lg w-auto min-w-[140px]">
                   <SelectValue placeholder="Select Agent" />
                 </SelectTrigger>
                 <SelectContent>
                   {chatbots.map(b => (
                     <SelectItem key={b.id} value={b.id}>{b.name || "AI Agent"}</SelectItem>
                   ))}
                   {isMasterAdmin && (
                     <SelectItem value="new_agent" className="text-green font-medium cursor-pointer">
                        + Create New Agent
                     </SelectItem>
                   )}
                 </SelectContent>
               </Select>
             )}
          </div>
          <div className="flex-1" />
          <div className="hidden md:flex items-center gap-2 bg-muted rounded-lg px-3 py-1.5">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input placeholder="Search..." className="bg-transparent text-sm outline-none w-40 placeholder:text-muted-foreground" />
          </div>
          <button className="relative p-2 hover:bg-muted rounded-lg">
            <Bell className="h-5 w-5 text-muted-foreground" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full" />
          </button>
          <button className="p-2 hover:bg-muted rounded-lg">
            <HelpCircle className="h-5 w-5 text-muted-foreground" />
          </button>
          <button className="h-8 w-8 rounded-full bg-foreground text-primary-foreground flex items-center justify-center text-sm font-medium">
            {initials}
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8 max-w-[1200px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
