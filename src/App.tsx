import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import Overview from "./pages/dashboard/Overview";
import AIAgent from "./pages/dashboard/AIAgent";
import Appointments from "./pages/dashboard/Appointments";
import ChatHistory from "./pages/dashboard/ChatHistory";
import CallLogs from "./pages/dashboard/CallLogs";
import Customize from "./pages/dashboard/Customize";
import Analytics from "./pages/dashboard/Analytics";
import Embed from "./pages/dashboard/Embed";
import Settings from "./pages/dashboard/Settings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            <Route path="agent" element={<AIAgent />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="chats" element={<ChatHistory />} />
            <Route path="calls" element={<CallLogs />} />
            <Route path="customize" element={<Customize />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="embed" element={<Embed />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
