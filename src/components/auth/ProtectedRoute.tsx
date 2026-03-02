import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [onboardingStatus, setOnboardingStatus] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const location = useLocation();

  useEffect(() => {
    async function checkStatus() {
      if (user) {
        const { data } = await supabase
          .from("businesses")
          .select("onboarding_completed")
          .eq("user_id", user.id)
          .single();
        setOnboardingStatus(data?.onboarding_completed || false);
      }
      setChecking(false);
    }
    checkStatus();
  }, [user, location.pathname]);

  if (loading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin h-8 w-8 border-2 border-foreground border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If trying to access dashboard but onboarding is not completed
  if (!onboardingStatus && location.pathname.startsWith("/dashboard")) {
    return <Navigate to="/onboarding" replace />;
  }

  // If trying to access onboarding but it's already completed
  if (onboardingStatus && location.pathname === "/onboarding") {
    return <Navigate to="/dashboard/agent" replace />;
  }

  return <>{children}</>;
}
