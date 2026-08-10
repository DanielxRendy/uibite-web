import AdminAuthAPI from "@/api/admin/auth/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useTypedSelector } from "@/hooks/use-typed-selector";
import { logout } from "@/provider/slices/authSlice";
import { RootState } from "@/provider/store";
import {
  BarChart3,
  Image,
  Plus,
  Shield,
  Users,
  Package,
  Layers,
  ArrowLeft,
  GitBranch,
  Zap,
  LogOut,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation, Link } from "react-router-dom";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const user = useTypedSelector((state: RootState) => state.auth.user);
  const isAdmin = user?.userType === "administrator";
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { toast } = useToast();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      const res = await AdminAuthAPI.logout();
      if (res.success) {
        dispatch(logout());
        navigate("/");
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message,
      });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-96">
          <CardHeader className="text-center">
            <Shield className="h-12 w-12 mx-auto text-red-500 mb-4" />
            <CardTitle>Admin Access Required</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600 mb-4">
              Please login with admin credentials to access this page.
            </p>
            <Button onClick={() => (window.location.href = "/")}>
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-96">
          <CardHeader className="text-center">
            <Shield className="h-12 w-12 mx-auto text-red-500 mb-4" />
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600 mb-4">
              You don't have permission to access the admin panel.
            </p>
            <Button onClick={() => (window.location.href = "/")}>
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const menuItems = [
    {
      path: "/admin/dashboard",
      label: "Dashboard",
      icon: BarChart3,
    },
    {
      path: "/admin/apps",
      label: "Apps",
      icon: Plus,
    },
    {
      path: "/admin/modules",
      label: "Modules",
      icon: Image,
    },
    {
      path: "/admin/screenshots",
      label: "Screenshots",
      icon: Image,
    },
    {
      path: "/admin/plans",
      label: "Plans",
      icon: Package,
    },
    {
      path: "/admin/global-components",
      label: "Global Components",
      icon: Layers,
    },
    {
      path: "/admin/users",
      label: "Users",
      icon: Users,
    },
    {
      path: "/admin/flow-diagram",
      label: "Flow Diagram",
      icon: GitBranch,
    },
    {
      path: "/admin/ai-usage",
      label: "AI Usage",
      icon: Zap,
    },
  ];

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1a1a2e] border-b border-white/10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo + Badge */}
            <div className="flex items-center gap-3">
              <img
                src="/assets/images/logo.png"
                alt="UIBite"
                className="h-8 w-auto object-contain"
              />
              <div className="h-5 w-px bg-white/20" />
              <span className="text-xs font-semibold tracking-widest uppercase text-purple-300 bg-purple-500/20 border border-purple-500/30 px-2.5 py-1 rounded-full">
                Admin Panel
              </span>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <div className="h-7 w-7 rounded-full bg-purple-500/30 border border-purple-500/40 flex items-center justify-center text-purple-300 font-semibold text-xs uppercase">
                  {user.username?.[0]}
                </div>
                <span>
                  Welcome, <span className="text-white font-medium">{user.username}</span>
                </span>
              </div>
              <div className="h-5 w-px bg-white/10" />
              <Link to="/">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-300 hover:text-white hover:bg-white/10 border border-white/10 gap-1.5"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Home
                </Button>
              </Link>
              <Button
                size="sm"
                onClick={handleLogout}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <nav className="flex space-x-1.5 overflow-x-auto pb-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = isActivePath(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all text-sm font-medium ${
                    isActive
                      ? "bg-purple-600 text-white shadow-md shadow-purple-500/20"
                      : "bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
};
