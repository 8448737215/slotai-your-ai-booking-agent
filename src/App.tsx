import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import Overview from "./pages/dashboard/Overview";
import AIAgent from "./pages/dashboard/AIAgent";
import Appointments from "./pages/dashboard/Appointments";
import ChatHistory from "./pages/dashboard/ChatHistory";
import CallLogs from "./pages/dashboard/CallLogs";
import Customize from "./pages/dashboard/Customize";
import TalkToFounder from "./pages/dashboard/TalkToFounder";
import Embed from "./pages/dashboard/Embed";
import Availability from "./pages/dashboard/Availability";
import Profile from "./pages/dashboard/Profile";
import Subscription from "./pages/dashboard/Subscription";
import Knowledge from "./pages/dashboard/Knowledge";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<Overview />} />
              <Route path="agent" element={<AIAgent />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="chats" element={<ChatHistory />} />
              <Route path="calls" element={<CallLogs />} />
              <Route path="customize" element={<Customize />} />
              <Route path="founder" element={<TalkToFounder />} />
              <Route path="embed" element={<Embed />} />
              <Route path="availability" element={<Availability />} />
              <Route path="profile" element={<Profile />} />
              <Route path="subscription" element={<Subscription />} />
              <Route path="knowledge" element={<Knowledge />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
