import { useState, useEffect, useCallback } from "react";
import { Search, KeyRound, Users, Crown, UserCheck } from "lucide-react";
import { TAdminUser } from "@/api/admin/users/type";
import AdminUsersAPI from "@/api/admin/users/api";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "./ui/skeleton";

const PLAN_BADGE: Record<string, { label: string; className: string }> = {
  pro: { label: "Pro", className: "bg-purple-100 text-purple-700 border-purple-200" },
  business: { label: "Business", className: "bg-blue-100 text-blue-700 border-blue-200" },
};

const STATUS_BADGE: Record<string, string> = {
  active: "bg-green-100 text-green-700 border-green-200",
  trialing: "bg-yellow-100 text-yellow-700 border-yellow-200",
  canceled: "bg-gray-100 text-gray-500 border-gray-200",
  past_due: "bg-red-100 text-red-700 border-red-200",
  incomplete: "bg-orange-100 text-orange-700 border-orange-200",
  unpaid: "bg-red-100 text-red-700 border-red-200",
};

function PlanBadge({ user }: { user: TAdminUser }) {
  if (!user.isPremium || !user.subscription) {
    return (
      <Badge variant="outline" className="bg-gray-50 text-gray-500 border-gray-200 text-xs">
        Free
      </Badge>
    );
  }
  const plan = PLAN_BADGE[user.subscription.planSlug] ?? { label: user.subscription.planSlug, className: "" };
  const statusClass = STATUS_BADGE[user.subscription.status] ?? "";
  return (
    <div className="flex flex-col gap-1">
      <Badge variant="outline" className={`text-xs ${plan.className}`}>
        <Crown className="w-3 h-3 mr-1" />
        {plan.label} · {user.subscription.interval}
      </Badge>
      <Badge variant="outline" className={`text-xs ${statusClass}`}>
        {user.subscription.status}
      </Badge>
    </div>
  );
}

export const AdminUserManager = () => {
  const [users, setUsers] = useState<TAdminUser[]>([]);
  const [isLoadingFetch, setIsLoadingFetch] = useState(false);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 20;

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<TAdminUser | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { toast } = useToast();

  const fetchUsers = useCallback(async () => {
    setIsLoadingFetch(true);
    try {
      const res = await AdminUsersAPI.getList({ page, limit: LIMIT, search: search || undefined });
      setUsers(res.data);
      setTotal(res.total);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to fetch users",
        variant: "destructive",
      });
    } finally {
      setIsLoadingFetch(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSearch = () => {
    setPage(1);
    setSearch(searchInput);
  };

  const openPasswordModal = (user: TAdminUser) => {
    setSelectedUser(user);
    setNewPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setIsPasswordModalOpen(true);
  };

  const handleChangePassword = async () => {
    if (!selectedUser) return;
    if (newPassword.length < 8) {
      toast({ title: "Error", description: "Password must be at least 8 characters", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Error", description: "Passwords do not match", variant: "destructive" });
      return;
    }
    try {
      setIsChangingPassword(true);
      await AdminUsersAPI.changePassword(selectedUser._id, { newPassword });
      toast({ title: "Success", description: `Password updated for ${selectedUser.username}` });
      setIsPasswordModalOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to change password",
        variant: "destructive",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const totalPages = Math.ceil(total / LIMIT);
  const freeCount = users.filter((u) => !u.isPremium).length;
  const paidCount = users.filter((u) => u.isPremium).length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 pt-5">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Users</p>
              <p className="text-2xl font-bold">{total}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-5">
            <div className="p-2 bg-gray-50 rounded-lg">
              <UserCheck className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Free Users</p>
              <p className="text-2xl font-bold">{freeCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-5">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Crown className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Paid Users</p>
              <p className="text-2xl font-bold">{paidCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Users</CardTitle>
            <div className="flex gap-2">
              <Input
                placeholder="Search by name or email..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="w-64 h-9 text-sm"
              />
              <Button size="sm" onClick={handleSearch} className="h-9">
                <Search className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingFetch ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-400 py-12">
                    No users found
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{user.username}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          user.userType === "administrator"
                            ? "bg-red-50 text-red-600 border-red-200 text-xs"
                            : "bg-gray-50 text-gray-600 border-gray-200 text-xs"
                        }
                      >
                        {user.userType === "administrator" ? "Admin" : "Customer"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <PlanBadge user={user} />
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs gap-1"
                        onClick={() => openPasswordModal(user)}
                      >
                        <KeyRound className="w-3 h-3" />
                        Change Password
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
              <span>
                Page {page} of {totalPages} · {total} users
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Change Password Modal */}
      <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            {selectedUser && (
              <p className="text-sm text-gray-500 pt-1">
                {selectedUser.username} · {selectedUser.email}
              </p>
            )}
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label htmlFor="newPassword">New Password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-xs text-red-500">Passwords do not match</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleChangePassword}
              disabled={isChangingPassword || !newPassword || !confirmPassword}
            >
              {isChangingPassword ? "Saving..." : "Update Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
