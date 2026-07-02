import React, { useState } from "react";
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
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import ImageWithFallback from "@/components/ui/ImageWithFallback";
import type { App } from "./AdminAppManager";

const SortableAppRow: React.FC<{ app: App; rank: number }> = ({ app, rank }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: app.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition || "transform 200ms ease",
    zIndex: isDragging ? 999 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${isDragging ? "scale-[1.01] opacity-90" : ""} transition-all duration-200`}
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
          src={app.image}
          fallbackSrc="https://placehold.co/64"
          alt={app.name}
          containerClassName="w-8 h-8 shrink-0"
          className="w-8 h-8 rounded object-contain"
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{app.name}</p>
          <p className="text-xs text-gray-500 truncate">{app.company}</p>
        </div>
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

interface AdminAppReorderListProps {
  apps: App[];
  isSaving: boolean;
  onSave: (orderedIds: string[]) => void;
  onCancel: () => void;
}

export const AdminAppReorderList: React.FC<AdminAppReorderListProps> = ({
  apps,
  isSaving,
  onSave,
  onCancel,
}) => {
  const [items, setItems] = useState<App[]>(apps);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setItems((prev) => {
      const oldIndex = prev.findIndex((a) => a.id === active.id);
      const newIndex = prev.findIndex((a) => a.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        Drag apps to set the "Featured" order shown by default on the Applications page.
      </p>

      {items.length === 0 ? (
        <p className="text-sm text-gray-400">No apps to reorder.</p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={items.map((a) => a.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
              {items.map((app, index) => (
                <SortableAppRow key={app.id} app={app} rank={index + 1} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <div className="flex gap-2">
        <Button
          onClick={() => onSave(items.map((a) => a.id))}
          disabled={isSaving || items.length === 0}
        >
          {isSaving ? "Saving..." : "Save order"}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
      </div>
    </div>
  );
};
