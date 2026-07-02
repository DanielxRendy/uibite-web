import React, { useEffect, useState } from "react";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  useSensors,
  useSensor,
  PointerSensor,
  KeyboardSensor,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
  arrayMove,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Search, Trophy, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import ImageWithFallback from "@/components/ui/ImageWithFallback";
import Top10ConfigAPI from "@/api/admin/top10Config/api";
import AppAPI from "@/api/admin/app/api";
import { TAppRes } from "@/api/admin/app/type";
import { TTop10ConfigApp, TTop10ConfigMode } from "@/api/admin/top10Config/type";

const MAX_APPS = 10;

const SortableTop10Item: React.FC<{
  app: TTop10ConfigApp;
  rank: number;
  onRemove: () => void;
}> = ({ app, rank, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: app._id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition || "transform 200ms ease",
    zIndex: isDragging ? 999 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${isDragging ? "scale-[1.02] opacity-90" : ""} transition-all duration-200`}
    >
      <div
        className={`flex items-center gap-3 p-3 bg-white rounded-lg border-2 ${
          isDragging ? "border-blue-500 shadow-xl" : "border-gray-200"
        }`}
      >
        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 text-sm font-semibold text-gray-600 shrink-0">
          {rank}
        </div>
        <ImageWithFallback
          src={app.iconUrl}
          fallbackSrc="https://placehold.co/64"
          alt={app.name}
          containerClassName="w-8 h-8 shrink-0"
          className="w-8 h-8 rounded object-contain"
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{app.name}</p>
          <p className="text-xs text-gray-500 truncate">{app.company}</p>
        </div>
        <Button size="icon" variant="ghost" onClick={onRemove} title="Remove">
          <X className="h-4 w-4" />
        </Button>
        <div
          className="cursor-grab active:cursor-grabbing p-1.5 rounded hover:bg-gray-100"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-gray-400" />
        </div>
      </div>
    </div>
  );
};

export const AdminTop10Manager: React.FC = () => {
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [mode, setMode] = useState<TTop10ConfigMode>("auto");
  const [manualApps, setManualApps] = useState<TTop10ConfigApp[]>([]);
  const [allApps, setAllApps] = useState<TAppRes[]>([]);
  const [isSavingMode, setIsSavingMode] = useState(false);
  const [isSavingList, setIsSavingList] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [appSearch, setAppSearch] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [configRes, appsRes] = await Promise.all([
        Top10ConfigAPI.getConfig(),
        AppAPI.getAll(),
      ]);

      setMode(configRes.data.mode);
      setManualApps(
        [...configRes.data.manualApps]
          .sort((a: any, b: any) => a.rank - b.rank)
          .map((entry: any) => entry.app)
      );
      setAllApps(appsRes.data ?? []);
    } catch (err: any) {
      toast({
        title: "Failed to load Top 10 config",
        description: err?.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleMode = async (checked: boolean) => {
    const nextMode: TTop10ConfigMode = checked ? "manual" : "auto";
    const prevMode = mode;
    setMode(nextMode);
    setIsSavingMode(true);
    try {
      await Top10ConfigAPI.updateMode(nextMode);
      toast({ title: `Top 10 mode set to ${nextMode}` });
    } catch (err: any) {
      setMode(prevMode);
      toast({
        title: "Failed to update mode",
        description: err?.message,
        variant: "destructive",
      });
    } finally {
      setIsSavingMode(false);
    }
  };

  const pickedIds = new Set(manualApps.map((a) => a._id));
  const filteredApps = allApps.filter(
    (a) =>
      !pickedIds.has(a._id) &&
      a.name.toLowerCase().includes(appSearch.toLowerCase())
  );

  const handleAddApp = (app: TAppRes) => {
    if (manualApps.length >= MAX_APPS) {
      toast({ title: `Maximum ${MAX_APPS} apps allowed`, variant: "destructive" });
      return;
    }
    setManualApps((prev) => [
      ...prev,
      { _id: app._id, name: app.name, iconUrl: app.iconUrl, company: app.company, platform: app.platform },
    ]);
    setPickerOpen(false);
    setAppSearch("");
  };

  const handleRemoveApp = (appId: string) => {
    setManualApps((prev) => prev.filter((a) => a._id !== appId));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setManualApps((prev) => {
      const oldIndex = prev.findIndex((a) => a._id === active.id);
      const newIndex = prev.findIndex((a) => a._id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const handleSaveList = async () => {
    setIsSavingList(true);
    try {
      await Top10ConfigAPI.updateManualApps(manualApps.map((a) => a._id));
      toast({ title: "Top 10 manual list saved" });
      await fetchAll();
    } catch (err: any) {
      toast({
        title: "Failed to save Top 10 list",
        description: err?.response?.data?.message ?? err?.message,
        variant: "destructive",
      });
    } finally {
      setIsSavingList(false);
    }
  };

  if (isLoading) {
    return <p className="text-gray-500">Loading Top 10 configuration...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Trophy className="h-6 w-6 text-yellow-500" />
        <h2 className="text-xl font-semibold">Top 10 UI this month</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Switch
              id="top10-mode"
              checked={mode === "manual"}
              disabled={isSavingMode}
              onCheckedChange={handleToggleMode}
            />
            <Label htmlFor="top10-mode">
              {mode === "manual" ? "Manual (admin-curated)" : "Auto (traffic-based)"}
            </Label>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {mode === "manual"
              ? "The homepage Top 10 section uses the list you curate below. Any empty slot is auto-filled by this month's traffic ranking."
              : "The homepage Top 10 section is calculated automatically from this month's app view traffic."}
          </p>
        </CardContent>
      </Card>

      {mode === "manual" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">
              Manual list ({manualApps.length}/{MAX_APPS})
            </CardTitle>
            <div className="relative">
              <Button
                variant="outline"
                onClick={() => setPickerOpen((v) => !v)}
                disabled={manualApps.length >= MAX_APPS}
              >
                <Search className="h-4 w-4 mr-2" />
                Add app
              </Button>
              {pickerOpen && (
                <div className="absolute z-50 top-full mt-1 right-0 w-72 bg-white border rounded-xl shadow-xl">
                  <div className="p-2 border-b">
                    <input
                      className="w-full px-3 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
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
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-blue-50 text-left"
                          onClick={() => handleAddApp(app)}
                        >
                          {app.iconUrl && (
                            <img src={app.iconUrl} alt="" className="w-6 h-6 rounded object-cover" />
                          )}
                          <span className="truncate flex-1">{app.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {manualApps.length === 0 ? (
              <p className="text-sm text-gray-400">
                No apps picked yet — all 10 slots will be auto-filled by traffic ranking.
              </p>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={manualApps.map((a) => a._id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {manualApps.map((app, index) => (
                      <SortableTop10Item
                        key={app._id}
                        app={app}
                        rank={index + 1}
                        onRemove={() => handleRemoveApp(app._id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}

            {manualApps.length < MAX_APPS && (
              <p className="text-xs text-gray-400">
                Remaining {MAX_APPS - manualApps.length} slot(s) will be auto-filled by this
                month's traffic ranking.
              </p>
            )}

            <Button onClick={handleSaveList} disabled={isSavingList}>
              {isSavingList ? "Saving..." : "Save"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
