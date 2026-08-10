import React from "react";
import Admin from "@/pages/Admin";
import AdminAppDetails from "@/pages/AdminAppDetails";
import AdminApps from "@/pages/AdminApps";
import AdminComponentDetails from "@/pages/AdminComponentDetails";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminFlowDiagram from "@/pages/AdminFlowDiagram";
import AdminAiUsagePage from "@/pages/AdminAiUsage";
import AdminGlobalComponentDetails from "@/pages/AdminGlobalComponentDetails";
import AdminGlobalComponents from "@/pages/AdminGlobalComponents";
import AdminModules from "@/pages/AdminModules";
import AdminPlans from "@/pages/AdminPlans";
import AdminScreenshots from "@/pages/AdminScreenshots";
import AdminUsers from "@/pages/AdminUsers";
import Index from "@/pages/Home/useView";
import HomeV2 from "@/pages/HomeV2/useView";
import ProductIdeasPage from "@/pages/ProductIdeas/useView";
import AppDetailsV2 from "@/pages/AppDetailV2/useView";
import FavoritesPage from "@/pages/Favorites";
import RequestPage from "@/pages/Request";
import PrivacyPolicyPage from "@/pages/PrivacyPolicy";
import TermsPage from "@/pages/Terms";
import ContactUsPage from "@/pages/ContactUs";
import BookmarksPage from "@/pages/Bookmarks";
import SmartSearchPage from "@/pages/Search";
import PricingPage from "@/pages/Pricing";
import PluginPage from "@/pages/Plugin";
import PluginComingSoonPage from "@/pages/PluginComingSoon";
import ChangelogPage from "@/pages/Changelog";
import NotFound from "@/pages/NotFound";
import Profile from "@/pages/Profile";
import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";
import AdminAuthAPI from "./api/admin/auth/api";
import CModalDialogLoading from "./components/modal-dialog-loading";
import { usePageTracking } from "./hooks/use-page-tracking";
import { useAppDispatch, useTypedSelector } from "./hooks/use-typed-selector";
import { identifyUser } from "./lib/analytics";
import { LoginAdmin } from "./pages/LoginAdmin";
import { ResetPasswordPage } from "./pages/ResetPassword";
import ModulePage from "./pages/Module/useView";
import ModuleDetailPage from "./pages/ModuleDetail/useView";
import PaymentComingSoonPage from "./pages/PaymentComingSoon";
import SubscriptionSuccess from "./pages/SubscriptionSuccess";
import { setCredentials } from "./provider/slices/authSlice";

function AdminOnlyRoute({ children }: { children: React.ReactNode }) {
  const user = useTypedSelector((state) => state.auth.user);
  if (user?.userType !== "administrator") return <Navigate to="/" replace />;
  return <>{children}</>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RedirectAppV2() {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/app/${id}`} replace />;
}

const App = () => {
  const [loading, setLoading] = useState(true);
  const dispatch = useAppDispatch();

  // Track page views automatically
  usePageTracking();

  const checkLogin = async () => {
    try {
      const token = localStorage.getItem("token") ?? "";
      const data = await AdminAuthAPI.checkIsLogin(token);
      dispatch(
        setCredentials({
          token: data.data.token,
          user: data.data,
        }),
      );

      // Identify user in analytics
      if (data.data?._id) {
        identifyUser(data.data._id, {
          userId: data.data._id,
          email: data.data.email,
          name: data.data.name,
          role: "admin",
        });
      }

      setLoading(false);
    } catch (error: any) {
      setLoading(false);
    } finally {
      setLoading(false);
      // finally
    }
  };

  useEffect(() => {
    checkLogin();
  }, []);

  if (loading) {
    return (
      <div>
        <CModalDialogLoading isOpen={loading} onClose={() => null} />
      </div>
    );
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomeV2 />} />
        <Route path="/product-ideas" element={<ProductIdeasPage />} />
        <Route
          path="/module"
          element={
            <AdminOnlyRoute>
              <ModulePage />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/module/:id"
          element={
            <AdminOnlyRoute>
              <ModuleDetailPage />
            </AdminOnlyRoute>
          }
        />
        <Route path="/app/:id" element={<AppDetailsV2 />} />
        <Route path="/app-v2/:id" element={<RedirectAppV2 />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/profile" element={<Profile />} />
        {/* Payment gateway migration in progress: checkout disabled on frontend,
            Stripe backend untouched. Swap back to pages/Subscription once the
            new gateway is live. */}
        <Route path="/subscription" element={<PaymentComingSoonPage />} />
        <Route path="/subscription/success" element={<SubscriptionSuccess />} />
        <Route path="/request" element={<RequestPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/contact" element={<ContactUsPage />} />
        <Route path="/bookmarks" element={<BookmarksPage />} />
        {/* <Route path="/search" element={<SmartSearchPage />} /> */}
        {/* Pricing temporarily disabled — upgrade coming soon */}
        <Route path="/pricing" element={<PaymentComingSoonPage />} />
        <Route path="/plugin" element={<PluginPage />} />
        <Route path="/plugin/coming-soon" element={<PluginComingSoonPage />} />
        <Route path="/changelog" element={<ChangelogPage />} />
        {/* <Route path="/component" element={<Component />} /> */}
        {/* <Route path="/component/:id" element={<ComponentDetail />} /> */}
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/login-admin" element={<LoginAdmin />} />
        <Route
          path="/admin"
          element={
            <AdminOnlyRoute>
              <Admin />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <AdminOnlyRoute>
              <AdminDashboard />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/apps"
          element={
            <AdminOnlyRoute>
              <AdminApps />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/modules"
          element={
            <AdminOnlyRoute>
              <AdminModules />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/screenshots"
          element={
            <AdminOnlyRoute>
              <AdminScreenshots />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/plans"
          element={
            <AdminOnlyRoute>
              <AdminPlans />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/global-components"
          element={
            <AdminOnlyRoute>
              <AdminGlobalComponents />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminOnlyRoute>
              <AdminUsers />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/flow-diagram"
          element={
            <AdminOnlyRoute>
              <AdminFlowDiagram />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/app/:id"
          element={
            <AdminOnlyRoute>
              <AdminAppDetails />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminOnlyRoute>
              <AdminUsers />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/flow-diagram"
          element={
            <AdminOnlyRoute>
              <AdminFlowDiagram />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/ai-usage"
          element={
            <AdminOnlyRoute>
              <AdminAiUsagePage />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/app/:id"
          element={
            <AdminOnlyRoute>
              <AdminAppDetails />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/component/:appId"
          element={
            <AdminOnlyRoute>
              <AdminComponentDetails />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/admin/global-component/:id"
          element={
            <AdminOnlyRoute>
              <AdminGlobalComponentDetails />
            </AdminOnlyRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;
