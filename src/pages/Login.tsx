import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Zap, Loader2, ArrowRight, Shield, Clock, Star } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    async function checkAuth() {
      if (user) {
        const { data: business } = await supabase
          .from("businesses")
          .select("onboarding_completed")
          .eq("user_id", user.id)
          .single();

        if (business?.onboarding_completed) {
          navigate("/dashboard/agent");
        } else {
          navigate("/onboarding");
        }
      }
    }
    checkAuth();
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
      return;
    }

    const { data: business } = await supabase
      .from("businesses")
      .select("id, onboarding_completed")
      .single();

    if (!business || !business.onboarding_completed) {
      navigate("/onboarding");
    } else {
      navigate("/dashboard");
    }
  };

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/dashboard" },
    });
  };

  return (
    <div className="min-h-screen flex bg-[hsl(var(--surface-dark))]">
      {/* Left — immersive branding */}
      <div className="hidden lg:flex w-[55%] flex-col justify-between p-12 relative overflow-hidden">
        {/* Animated gradient orbs */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-orange-500/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-15%] right-[-5%] w-[400px] h-[400px] rounded-full bg-blue-500/8 blur-[100px] animate-pulse" style={{ animationDelay: "1s" }} />
        
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }} />

        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-white text-xl font-bold tracking-tight">SlotAI</span>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-8">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-white/60 text-xs font-medium">2,400+ businesses automated</span>
          </div>

          <h2 className="text-white text-4xl font-bold leading-[1.15] mb-6 tracking-tight">
            Your AI receptionist<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">never sleeps.</span>
          </h2>

          <p className="text-white/50 text-base leading-relaxed mb-10 max-w-md">
            Join thousands of businesses using AI to handle bookings, answer questions, and grow revenue — 24/7.
          </p>

          {/* Social proof cards */}
          <div className="space-y-3">
            {[
              { icon: Star, text: "4.9/5 from 850+ reviews", color: "text-amber-400" },
              { icon: Clock, text: "Setup in under 5 minutes", color: "text-blue-400" },
              { icon: Shield, text: "SOC 2 compliant & encrypted", color: "text-emerald-400" },
            ].map(({ icon: Icon, text, color }) => (
              <div key={text} className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3 backdrop-blur-sm max-w-xs">
                <Icon className={`h-4 w-4 ${color} flex-shrink-0`} />
                <span className="text-white/70 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="flex -space-x-2">
            {["🇮🇳", "🇺🇸", "🇬🇧", "🇦🇪"].map((flag, i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-white/10 border-2 border-[hsl(var(--surface-dark))] flex items-center justify-center text-sm">
                {flag}
              </div>
            ))}
          </div>
          <span className="text-white/40 text-xs">Trusted across 40+ countries</span>
        </div>
      </div>

      {/* Right — form (white bg) */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-white">
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-foreground text-xl font-bold tracking-tight">SlotAI</span>
          </div>

          <div className="mb-8">
            <h1 className="text-foreground text-3xl font-bold tracking-tight">Welcome back</h1>
            <p className="text-muted-foreground text-sm mt-2">Sign in to your dashboard</p>
          </div>

          {/* Google auth — primary CTA on top */}
          <Button
            variant="outline"
            onClick={handleGoogleLogin}
            className="w-full h-12 rounded-xl gap-3 bg-foreground hover:bg-foreground/90 text-background border-0 font-semibold text-sm transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-foreground/10 mb-6"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </Button>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-muted-foreground uppercase tracking-wider text-[11px]">or continue with email</span>
            </div>
          </div>

          {/* Email form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 rounded-xl border-border text-foreground placeholder:text-muted-foreground/50 focus:border-foreground focus:ring-foreground/10 transition-colors"
                placeholder="you@business.com"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Password</Label>
                <Link to="/forgot-password" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Forgot?</Link>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 rounded-xl border-border text-foreground placeholder:text-muted-foreground/50 focus:border-foreground focus:ring-foreground/10 transition-colors"
                placeholder="••••••••"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-sm transition-all hover:scale-[1.01] active:scale-[0.99] border-0 shadow-lg shadow-foreground/10"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Sign in
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </form>

          <p className="text-sm text-center text-muted-foreground mt-8">
            Don't have an account?{" "}
            <Link to="/signup" className="text-foreground font-medium hover:underline transition-colors">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
