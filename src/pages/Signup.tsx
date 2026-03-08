import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Zap, Loader2, ArrowRight, Eye, EyeOff, Check, Sparkles, Users, TrendingUp } from "lucide-react";

function getPasswordStrength(pw: string): { label: string; color: string; width: string; level: number } {
  if (pw.length === 0) return { label: "", color: "", width: "0%", level: 0 };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const levels = [
    { label: "Weak", color: "bg-red-500", width: "25%", level: 1 },
    { label: "Fair", color: "bg-amber-500", width: "50%", level: 2 },
    { label: "Good", color: "bg-blue-500", width: "75%", level: 3 },
    { label: "Strong", color: "bg-emerald-500", width: "100%", level: 4 },
  ];
  return levels[Math.min(score, 4) - 1] || levels[0];
}

export default function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  const strength = getPasswordStrength(password);
  const passwordsMatch = confirmPassword.length === 0 || password === confirmPassword;

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: "Passwords don't match", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin + "/onboarding",
      },
    });
    setLoading(false);

    if (error) {
      toast({ title: "Signup failed", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Check your email", description: "We've sent you a verification link." });
    navigate("/onboarding");
  };

  const handleGoogleSignup = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/onboarding" },
    });
  };

  return (
    <div className="min-h-screen flex bg-[hsl(var(--surface-dark))]">
      {/* Left — immersive branding */}
      <div className="hidden lg:flex w-[55%] flex-col justify-between p-12 relative overflow-hidden">
        {/* Animated gradient orbs */}
        <div className="absolute top-[-15%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-20%] left-[-5%] w-[400px] h-[400px] rounded-full bg-orange-500/8 blur-[100px] animate-pulse" style={{ animationDelay: "1.5s" }} />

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
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span className="text-white/60 text-xs font-medium">Free 7-day trial, no card required</span>
          </div>

          <h2 className="text-white text-4xl font-bold leading-[1.15] mb-6 tracking-tight">
            Automate your<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500">entire front desk.</span>
          </h2>

          <p className="text-white/50 text-base leading-relaxed mb-10 max-w-md">
            Let AI handle calls, book appointments, and answer customer questions — so you can focus on what matters.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-md">
            {[
              { icon: Users, value: "2,400+", label: "Businesses", color: "text-blue-400" },
              { icon: TrendingUp, value: "40%", label: "More bookings", color: "text-emerald-400" },
              { icon: Sparkles, value: "24/7", label: "AI availability", color: "text-orange-400" },
            ].map(({ icon: Icon, value, label, color }) => (
              <div key={label} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 text-center backdrop-blur-sm">
                <Icon className={`h-5 w-5 ${color} mx-auto mb-2`} />
                <div className="text-white text-xl font-bold">{value}</div>
                <div className="text-white/40 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10" />
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-white text-xl font-bold tracking-tight">SlotAI</span>
          </div>

          <div className="mb-8">
            <h1 className="text-white text-3xl font-bold tracking-tight">Create your account</h1>
            <p className="text-white/40 text-sm mt-2">Start automating in under 5 minutes</p>
          </div>

          {/* Google auth — primary CTA on top */}
          <Button
            variant="outline"
            onClick={handleGoogleSignup}
            className="w-full h-12 rounded-xl gap-3 bg-white hover:bg-white/90 text-gray-800 border-0 font-semibold text-sm transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-white/5 mb-6"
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
              <div className="w-full border-t border-white/[0.08]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[hsl(var(--surface-dark))] px-3 text-white/30 uppercase tracking-wider text-[11px]">or sign up with email</span>
            </div>
          </div>

          {/* Email form */}
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white/60 text-xs font-medium uppercase tracking-wider">Full name</Label>
              <Input
                id="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="h-12 rounded-xl bg-white/[0.05] border-white/[0.08] text-white placeholder:text-white/25 focus:border-orange-500/50 focus:ring-orange-500/20 transition-colors"
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/60 text-xs font-medium uppercase tracking-wider">Work email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 rounded-xl bg-white/[0.05] border-white/[0.08] text-white placeholder:text-white/25 focus:border-orange-500/50 focus:ring-orange-500/20 transition-colors"
                placeholder="you@business.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/60 text-xs font-medium uppercase tracking-wider">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 rounded-xl bg-white/[0.05] border-white/[0.08] text-white placeholder:text-white/25 focus:border-orange-500/50 focus:ring-orange-500/20 pr-12 transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          i <= strength.level ? strength.color : "bg-white/[0.06]"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-white/30">{strength.label}</p>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm" className="text-white/60 text-xs font-medium uppercase tracking-wider">Confirm password</Label>
              <div className="relative">
                <Input
                  id="confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className={`h-12 rounded-xl bg-white/[0.05] border-white/[0.08] text-white placeholder:text-white/25 focus:border-orange-500/50 focus:ring-orange-500/20 transition-colors ${
                    !passwordsMatch ? "border-red-500/50" : ""
                  } ${confirmPassword.length > 0 && passwordsMatch ? "pr-12" : ""}`}
                  placeholder="••••••••"
                />
                {confirmPassword.length > 0 && passwordsMatch && (
                  <Check className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400" />
                )}
              </div>
              {!passwordsMatch && <p className="text-xs text-red-400">Passwords don't match</p>}
            </div>
            <Button
              type="submit"
              disabled={loading || !passwordsMatch}
              className="w-full h-12 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-all hover:scale-[1.01] active:scale-[0.99] border-0 shadow-lg shadow-orange-500/20"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Create account
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </form>

          <p className="text-sm text-center text-white/30 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-orange-400 hover:text-orange-300 font-medium transition-colors">Sign in</Link>
          </p>

          <p className="text-[11px] text-center text-white/20 mt-4">
            By signing up, you agree to our{" "}
            <Link to="/terms-of-service" className="underline hover:text-white/40 transition-colors">Terms</Link> and{" "}
            <Link to="/privacy-policy" className="underline hover:text-white/40 transition-colors">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
