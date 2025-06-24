
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { OptimizeListings } from "./pages/OptimizeListings";
import { BusinessReports } from "./pages/BusinessReports";
import { CompareReports } from "./pages/CompareReports";
import { SPApiIntegration } from "./pages/SPApiIntegration";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="optimize" element={<OptimizeListings />} />
            <Route path="reports" element={<BusinessReports />} />
            <Route path="compare" element={<CompareReports />} />
            <Route path="performance" element={<Dashboard />} />
            <Route path="sp-api" element={<SPApiIntegration />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
