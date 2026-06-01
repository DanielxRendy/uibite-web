import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import BookmarkAPI from "@/api/user/bookmark/api";
import { useTypedSelector } from "@/hooks/use-typed-selector";
import { useToast } from "@/hooks/use-toast";

export type BookmarkedScreen = {
  id: string;
  image: string;
  name: string;
  appId: string;
  appName: string;
  moduleId?: string;
  moduleName?: string;
  folder: string;
  note: string;
  tags: string[];
  savedAt: number;
};

interface BookmarkContextType {
  bookmarks: BookmarkedScreen[];
  isLoading: boolean;
  isBookmarked: (screenId: string) => boolean;
  getBookmark: (screenId: string) => BookmarkedScreen | null;
  createFolder: (name: string) => void;
  saveBookmark: (
    screen: { id: string; image: string; name: string },
    appId: string,
    appName: string,
    folder: string,
    note: string,
    tags: string[],
    moduleId?: string,
    moduleName?: string
  ) => void;
  removeBookmark: (screenId: string) => void;
  updateNote: (screenId: string, note: string) => void;
  allFolders: string[];
  allTags: string[];
  byFolder: Map<string, BookmarkedScreen[]>;
  renameFolder: (oldName: string, newName: string) => void;
  deleteFolder: (name: string, deleteScreens: boolean) => void;
  moveToFolder: (screenId: string, folder: string) => void;
}

const BookmarkContext = createContext<BookmarkContextType | null>(null);

const mapToFrontend = (b: any): BookmarkedScreen => ({
  id: b.screenId,
  image: b.image,
  name: b.name,
  appId: b.appId,
  appName: b.appName,
  moduleId: b.moduleId ?? undefined,
  moduleName: b.moduleName ?? undefined,
  folder: b.folder,
  note: b.note ?? "",
  tags: b.tags ?? [],
  savedAt: new Date(b.savedAt).getTime(),
});

export const BookmarkProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [bookmarks, setBookmarks] = useState<BookmarkedScreen[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const token = useTypedSelector((s) => s.auth.token);
  const { toast } = useToast();

  const fetchBookmarks = useCallback(async () => {
    if (!token) {
      setBookmarks([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await BookmarkAPI.getList({ limit: 500 });
      setBookmarks((res.data?.bookmarks ?? []).map(mapToFrontend));
    } catch {
      // silently ignore — 401 is handled globally by axios interceptor
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  // Fetch on mount and whenever auth token changes
  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const isBookmarked = useCallback(
    (screenId: string) => bookmarks.some((b) => b.id === screenId),
    [bookmarks]
  );

  const getBookmark = useCallback(
    (screenId: string) => bookmarks.find((b) => b.id === screenId) ?? null,
    [bookmarks]
  );

  const createFolder = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;

      // Optimistic: add a zero-count entry to allFolders by injecting a phantom bookmark
      // We don't store phantom bookmarks — instead we rely on the backend returning count:0 folders.
      // Just call the API; on success the next fetchBookmarks will include the folder via GetFolders.
      BookmarkAPI.createFolder(trimmed).catch(() => {
        toast({ title: "Failed to create folder", variant: "destructive" });
      });
    },
    [toast]
  );

  const saveBookmark = useCallback(
    (
      screen: { id: string; image: string; name: string },
      appId: string,
      appName: string,
      folder: string,
      note: string,
      tags: string[],
      moduleId?: string,
      moduleName?: string
    ) => {
      const folderName = folder.trim() || "Saved";
      const entry: BookmarkedScreen = {
        id: screen.id,
        image: screen.image,
        name: screen.name,
        appId,
        appName,
        moduleId,
        moduleName,
        folder: folderName,
        note: note ?? "",
        tags: tags ?? [],
        savedAt: Date.now(),
      };

      // Optimistic update
      setBookmarks((prev) => {
        const idx = prev.findIndex((b) => b.id === screen.id);
        return idx >= 0
          ? prev.map((b) => (b.id === screen.id ? entry : b))
          : [...prev, entry];
      });

      BookmarkAPI.save({
        screenId: screen.id,
        image: screen.image,
        name: screen.name,
        appId,
        appName,
        folder: folderName,
        note: note ?? "",
        tags: tags ?? [],
        moduleId,
        moduleName,
      }).catch(() => {
        // Rollback
        setBookmarks((prev) => prev.filter((b) => b.id !== screen.id));
        toast({ title: "Failed to save bookmark", variant: "destructive" });
      });
    },
    [toast]
  );

  const removeBookmark = useCallback(
    (screenId: string) => {
      let removed: BookmarkedScreen | undefined;
      setBookmarks((prev) => {
        removed = prev.find((b) => b.id === screenId);
        return prev.filter((b) => b.id !== screenId);
      });

      BookmarkAPI.remove(screenId).catch(() => {
        if (removed) setBookmarks((prev) => [...prev, removed!]);
        toast({ title: "Failed to remove bookmark", variant: "destructive" });
      });
    },
    [toast]
  );

  const updateNote = useCallback(
    (screenId: string, note: string) => {
      let prevNote = "";
      setBookmarks((prev) => {
        prevNote = prev.find((b) => b.id === screenId)?.note ?? "";
        return prev.map((b) => (b.id === screenId ? { ...b, note } : b));
      });

      BookmarkAPI.updateNote(screenId, note).catch(() => {
        setBookmarks((prev) =>
          prev.map((b) => (b.id === screenId ? { ...b, note: prevNote } : b))
        );
        toast({ title: "Failed to update note", variant: "destructive" });
      });
    },
    [toast]
  );

  const moveToFolder = useCallback(
    (screenId: string, folder: string) => {
      const trimmed = folder.trim() || "Saved";
      let prevFolder = "";
      setBookmarks((prev) => {
        prevFolder = prev.find((b) => b.id === screenId)?.folder ?? "";
        return prev.map((b) =>
          b.id === screenId ? { ...b, folder: trimmed } : b
        );
      });

      BookmarkAPI.updateFolder(screenId, trimmed).catch(() => {
        setBookmarks((prev) =>
          prev.map((b) =>
            b.id === screenId ? { ...b, folder: prevFolder } : b
          )
        );
        toast({ title: "Failed to move bookmark", variant: "destructive" });
      });
    },
    [toast]
  );

  const renameFolder = useCallback(
    (oldName: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed || trimmed === oldName) return;

      setBookmarks((prev) =>
        prev.map((b) => (b.folder === oldName ? { ...b, folder: trimmed } : b))
      );

      BookmarkAPI.renameFolder(oldName, trimmed).catch(() => {
        setBookmarks((prev) =>
          prev.map((b) => (b.folder === trimmed ? { ...b, folder: oldName } : b))
        );
        toast({ title: "Failed to rename folder", variant: "destructive" });
      });
    },
    [toast]
  );

  const deleteFolder = useCallback(
    (name: string, deleteScreens: boolean) => {
      let removed: BookmarkedScreen[] = [];
      setBookmarks((prev) => {
        if (deleteScreens) {
          removed = prev.filter((b) => b.folder === name);
          return prev.filter((b) => b.folder !== name);
        }
        return prev.map((b) =>
          b.folder === name ? { ...b, folder: "Saved" } : b
        );
      });

      BookmarkAPI.deleteFolder(name, deleteScreens).catch(() => {
        if (deleteScreens && removed.length) {
          setBookmarks((prev) => [...prev, ...removed]);
        } else {
          setBookmarks((prev) =>
            prev.map((b) => (b.folder === "Saved" && removed.some((r) => r.id === b.id) ? { ...b, folder: name } : b))
          );
        }
        toast({ title: "Failed to delete folder", variant: "destructive" });
      });
    },
    [toast]
  );

  const allFolders = useMemo(
    () => Array.from(new Set(bookmarks.map((b) => b.folder))).sort(),
    [bookmarks]
  );

  const allTags = useMemo(
    () => Array.from(new Set(bookmarks.flatMap((b) => b.tags))).sort(),
    [bookmarks]
  );

  const byFolder = useMemo(() => {
    const map = new Map<string, BookmarkedScreen[]>();
    bookmarks.forEach((b) => {
      const arr = map.get(b.folder) ?? [];
      arr.push(b);
      map.set(b.folder, arr);
    });
    return map;
  }, [bookmarks]);

  const value = useMemo(
    () => ({
      bookmarks,
      isLoading,
      isBookmarked,
      getBookmark,
      createFolder,
      saveBookmark,
      removeBookmark,
      updateNote,
      allFolders,
      allTags,
      byFolder,
      renameFolder,
      deleteFolder,
      moveToFolder,
    }),
    [
      bookmarks,
      isLoading,
      isBookmarked,
      getBookmark,
      createFolder,
      saveBookmark,
      removeBookmark,
      updateNote,
      allFolders,
      allTags,
      byFolder,
      renameFolder,
      deleteFolder,
      moveToFolder,
    ]
  );

  return (
    <BookmarkContext.Provider value={value}>
      {children}
    </BookmarkContext.Provider>
  );
};

export function useBookmarks(): BookmarkContextType {
  const ctx = useContext(BookmarkContext);
  if (!ctx) throw new Error("useBookmarks must be used inside BookmarkProvider");
  return ctx;
}
