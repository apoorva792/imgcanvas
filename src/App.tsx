import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { OptimizeListings } from "./pages/OptimizeListings";
import { CategoryLookup } from "./pages/CategoryLookup";
import { BusinessReports } from "./pages/BusinessReports";
import { CompareReports } from "./pages/CompareReports";
import { SPApiIntegration } from "./pages/SPApiIntegration";
import NotFound from "./pages/NotFound";
import LinkScraper from "./pages/LinkScraper";
import { WebSocketProvider } from "./contexts/WebSocketContext";
import { ForgotPasswordForm } from "./components/auth/ForgotPasswordForm";
import { ResetPasswordForm } from "./components/auth/ForgotPasswordForm";
import { AuthPage } from "./components/auth/AuthPage";
import Homepage from "./pages/Homepage";
import './index.css'; // or 'globals.css'
import KeywordUploader from "./components/BulkKeywordOptimization";
import { AllListings } from "./pages/AllListings";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Pricing from "./pages/Pricing";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <WebSocketProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Homepage />} />

              <Route path="/login" element={<AuthPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordForm onSwitchToLogin={() => { window.location.href = '/'; }} />} />
              <Route path="/reset-password" element={<ResetPasswordForm onSwitchToLogin={() => { window.location.href = '/'; }} />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/pricing" element={<Pricing />} />
              {/* Backward-compatible legacy paths */}
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/app" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="optimize" element={<OptimizeListings />} />
                <Route path="all-listings/:type" element={<AllListings />} />
                <Route path="keyword" element={<KeywordUploader />} />

                <Route path="category-lookup" element={<CategoryLookup />} />
                <Route path="reports" element={<BusinessReports />} />
                <Route path="compare" element={<CompareReports />} />
                <Route path="sp-api" element={<SPApiIntegration />} />
                <Route path="performance" element={<Dashboard />} />
                <Route path="link-scraper" element={<LinkScraper />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </WebSocketProvider>
  </QueryClientProvider>
);

export default App;
