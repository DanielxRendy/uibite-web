import React, { useEffect, useMemo, useState } from "react";
import { Megaphone, Plus, Edit3, Trash2, Search, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import ImageWithFallback from "@/components/ui/ImageWithFallback";
import ConfirmDeleteModal from "@/components/ui/confirm-delete-modal";
import { useToast } from "@/hooks/use-toast";
import HitAPI from "@/api/admin/hit/api";
import { THitApp, THitRes } from "@/api/admin/hit/type";
import CategoryAPI from "@/api/admin/category/api";
import { TCategoryRes } from "@/api/admin/category/type";
import AppAPI from "@/api/admin/app/api";
import { TAppRes } from "@/api/admin/app/type";

type FormState = {
  name: string;
  categoryId: string;
  description: string;
  apps: THitApp[];
};

const EMPTY_FORM: FormState = {
  name: "",
  categoryId: "",
  description: "",
  apps: [],
};

export const AdminHitManager: React.FC = () => {
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [hits, setHits] = useState<THitRes[]>([]);
  const [categories, setCategories] = useState<TCategoryRes[]>([]);
  const [allApps, setAllApps] = useState<TAppRes[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHit, setEditingHit] = useState<THitRes | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const [appPickerOpen, setAppPickerOpen] = useState(false);
  const [appSearch, setAppSearch] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<THitRes | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [hitsRes, categoriesRes, appsRes] = await Promise.all([
        HitAPI.getAll(),
        CategoryAPI.getAll(),
        AppAPI.getAll(),
      ]);
      setHits(hitsRes.data ?? []);
      setCategories(categoriesRes.data ?? []);
      setAllApps(appsRes.data ?? []);
    } catch (err: any) {
      toast({
        title: "Failed to load hits",
        description: err?.response?.data?.message ?? err?.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openCreateModal = () => {
    setEditingHit(null);
    setForm(EMPTY_FORM);
    setAppSearch("");
    setIsModalOpen(true);
  };

  const openEditModal = (hit: THitRes) => {
    setEditingHit(hit);
    setForm({
      name: hit.name,
      categoryId: hit.category?._id ?? "",
      description: hit.description,
      apps: hit.apps,
    });
    setAppSearch("");
    setIsModalOpen(true);
  };

  const pickedIds = useMemo(
    () => new Set(form.apps.map((a) => a._id)),
    [form.apps]
  );

  const filteredApps = useMemo(
    () =>
      allApps.filter(
        (a) =>
          !pickedIds.has(a._id) &&
          a.name.toLowerCase().includes(appSearch.toLowerCase())
      ),
    [allApps, pickedIds, appSearch]
  );

  const handleAddApp = (app: TAppRes) => {
    setForm((prev) => ({
      ...prev,
      apps: [
        ...prev.apps,
        {
          _id: app._id,
          name: app.name,
          iconUrl: app.iconUrl,
          company: app.company,
          platform: app.platform,
        },
      ],
    }));
    setAppSearch("");
  };

  const handleRemoveApp = (appId: string) => {
    setForm((prev) => ({
      ...prev,
      apps: prev.apps.filter((a) => a._id !== appId),
    }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    if (!form.categoryId) {
      toast({ title: "Category is required", variant: "destructive" });
      return;
    }
    if (form.apps.length === 0) {
      toast({ title: "Pick at least one app", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        categoryId: form.categoryId,
        description: form.description.trim(),
        appIds: form.apps.map((a) => a._id),
      };

      if (editingHit) {
        await HitAPI.update({ hitId: editingHit._id, ...payload });
        toast({ title: "Hit updated" });
      } else {
        await HitAPI.create(payload);
        toast({ title: "Hit created" });
      }

      setIsModalOpen(false);
      await fetchAll();
    } catch (err: any) {
      toast({
        title: "Failed to save hit",
        description: err?.response?.data?.message ?? err?.message,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await HitAPI.remove(deleteTarget._id);
      toast({ title: "Hit deleted" });
      setDeleteTarget(null);
      await fetchAll();
    } catch (err: any) {
      toast({
        title: "Failed to delete hit",
        description: err?.response?.data?.message ?? err?.message,
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-purple-600" />
              <CardTitle>Hits (Billboard Recommendations)</CardTitle>
            </div>
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4 mr-2" />
              Create Hit
            </Button>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Curate a named group of apps per category to power billboard
            recommendations on the site.
          </p>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Apps</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-48" />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Skeleton className="h-8 w-8" />
                          <Skeleton className="h-8 w-8" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : hits.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-sm text-gray-400 py-8">
                      No hits yet. Create one to start recommending a billboard.
                    </TableCell>
                  </TableRow>
                ) : (
                  hits.map((hit) => (
                    <TableRow key={hit._id}>
                      <TableCell>
                        <div className="font-medium">{hit.name}</div>
                      </TableCell>
                      <TableCell>{hit.category?.name ?? "—"}</TableCell>
                      <TableCell>
                        <div className="flex -space-x-2">
                          {hit.apps.slice(0, 5).map((app) => (
                            <ImageWithFallback
                              key={app._id}
                              src={app.iconUrl}
                              fallbackSrc="https://placehold.co/64"
                              alt={app.name}
                              containerClassName="w-6 h-6 rounded-full ring-2 ring-white"
                              className="w-6 h-6 rounded-full object-cover"
                            />
                          ))}
                          {hit.apps.length > 5 && (
                            <div className="w-6 h-6 rounded-full ring-2 ring-white bg-gray-100 text-[10px] flex items-center justify-center text-gray-500">
                              +{hit.apps.length - 5}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[280px] truncate text-sm text-gray-500">
                          {hit.description || "—"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(hit)}
                          >
                            <Edit3 className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDeleteTarget(hit)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingHit ? "Edit Hit" : "Create Hit"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name</label>
              <Input
                placeholder="e.g. Best Fintech Onboarding"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Category</label>
              <Select
                value={form.categoryId}
                onValueChange={(value) =>
                  setForm((p) => ({ ...p, categoryId: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category._id} value={category._id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Billboard description</label>
              <Textarea
                placeholder="What makes this billboard worth recommending?"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={3}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">
                  Apps ({form.apps.length})
                </label>
                <div className="relative">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAppPickerOpen((v) => !v)}
                  >
                    <Search className="h-3.5 w-3.5 mr-1.5" />
                    Add app
                  </Button>
                  {appPickerOpen && (
                    <div className="absolute z-50 top-full mt-1 right-0 w-72 bg-white border rounded-xl shadow-xl">
                      <div className="p-2 border-b">
                        <input
                          className="w-full px-3 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300"
                          placeholder="Search apps..."
                          value={appSearch}
                          onChange={(e) => setAppSearch(e.target.value)}
                          autoFocus
                        />
                      </div>
                      <ul className="max-h-64 overflow-y-auto py-1">
                        {filteredApps.length === 0 && (
                          <li className="px-4 py-3 text-sm text-gray-400 text-center">
                            No apps found
                          </li>
                        )}
                        {filteredApps.map((app) => (
                          <li key={app._id}>
                            <button
                              type="button"
                              className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-purple-50 text-left"
                              onClick={() => handleAddApp(app)}
                            >
                              {app.iconUrl && (
                                <img
                                  src={app.iconUrl}
                                  alt=""
                                  className="w-6 h-6 rounded object-cover"
                                />
                              )}
                              <span className="truncate flex-1">{app.name}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {form.apps.length === 0 ? (
                <p className="text-sm text-gray-400">No apps picked yet.</p>
              ) : (
                <div className="space-y-2">
                  {form.apps.map((app) => (
                    <div
                      key={app._id}
                      className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg border"
                    >
                      <ImageWithFallback
                        src={app.iconUrl}
                        fallbackSrc="https://placehold.co/64"
                        alt={app.name}
                        containerClassName="w-7 h-7 shrink-0"
                        className="w-7 h-7 rounded object-contain"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{app.name}</p>
                        <p className="text-xs text-gray-500 truncate">{app.company}</p>
                      </div>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => handleRemoveApp(app._id)}
                        title="Remove"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : editingHit ? "Save changes" : "Create Hit"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        customerName={deleteTarget?.name}
        isLoadingAction={isDeleting}
      />
    </div>
  );
};
