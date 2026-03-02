import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Zap, Loader2, Eye, EyeOff } from "lucide-react";

function getPasswordStrength(pw: string): { label: string; color: string; width: string } {
  if (pw.length === 0) return { label: "", color: "", width: "0%" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const levels = [
    { label: "Weak", color: "bg-destructive", width: "25%" },
    { label: "Fair", color: "bg-[hsl(var(--amber))]", width: "50%" },
    { label: "Good", color: "bg-[hsl(var(--blue))]", width: "75%" },
    { label: "Strong", color: "bg-[hsl(var(--green))]", width: "100%" },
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
    <div className="min-h-screen flex">
      {/* Left */}
      <div className="hidden lg:flex w-1/2 bg-[hsl(var(--surface-dark))] text-[hsl(var(--surface-dark-foreground))] flex-col justify-between p-12 relative overflow-hidden">
        <div className="dot-grid absolute inset-0 opacity-10" />
        <div className="relative z-10 flex items-center gap-2">
          <Zap className="h-5 w-5" />
          <span className="font-heading text-xl">Slot</span>
          <span className="font-mono font-bold text-xl">AI</span>
        </div>
        <div className="relative z-10 max-w-md">
          <p className="font-heading text-3xl leading-tight mb-6">
            "We set up SlotAI in 10 minutes. Now our AI books 40+ appointments every week while we sleep."
          </p>
          <p className="text-sm text-[hsl(var(--sidebar-muted))]">— Priya Sharma, Glam Studio Delhi</p>
          <div className="flex gap-3 mt-8">
            {["⚡ 5 min setup", "📅 24/7 booking", "📞 AI voice calls"].map((t) => (
              <span key={t} className="text-xs border border-[hsl(var(--sidebar-border))] rounded-full px-3 py-1.5">{t}</span>
            ))}
          </div>
        </div>
        <div className="relative z-10" />
      </div>

      {/* Right */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-sm space-y-6">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Zap className="h-5 w-5" />
            <span className="font-heading text-xl">Slot</span>
            <span className="font-mono font-bold text-xl">AI</span>
          </div>

          <div>
            <h1 className="font-heading text-3xl">Create your account.</h1>
            <p className="text-sm text-muted-foreground mt-1">Start booking on autopilot in 5 minutes.</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="rounded-xl" placeholder="John Doe" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Work email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="rounded-xl" placeholder="you@business.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required className="rounded-xl pr-10" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="space-y-1">
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${strength.color}`} style={{ width: strength.width }} />
                  </div>
                  <p className="text-xs text-muted-foreground">{strength.label}</p>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm password</Label>
              <Input
                id="confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className={`rounded-xl ${!passwordsMatch ? "border-destructive" : ""}`}
                placeholder="••••••••"
              />
              {!passwordsMatch && <p className="text-xs text-destructive">Passwords don't match</p>}
            </div>
            <Button type="submit" disabled={loading || !passwordsMatch} className="w-full rounded-xl">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Create account →
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">or</span></div>
          </div>

          <Button variant="outline" onClick={handleGoogleSignup} className="w-full rounded-xl gap-2">
            <svg className="h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
            Continue with Google
          </Button>

          <p className="text-sm text-center text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-foreground hover:underline">Sign in →</Link>
          </p>

          <p className="text-xs text-center text-muted-foreground">
            By signing up, you agree to our{" "}
            <a href="#" className="underline">Terms of Service</a> and{" "}
            <a href="#" className="underline">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
