import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import BookmarkAPI from "@/api/user/bookmark/api";
import { TBookmark, TBookmarkScreen, TPayloadAddScreen } from "@/api/user/bookmark/type";
import { useTypedSelector } from "@/hooks/use-typed-selector";
import { useToast } from "@/hooks/use-toast";

export type { TBookmark, TBookmarkScreen };

// Re-exported for legacy consumers
export type BookmarkedScreen = TBookmarkScreen & { bookmarkId: string };

interface BookmarkContextType {
  bookmarks: TBookmark[];
  isLoading: boolean;
  // Check if a screen is in any bookmark
  isBookmarked: (screenId: string) => boolean;
  // Get all bookmarks that contain a given screen
  getScreenBookmarks: (screenId: string) => TBookmark[];
  // Bookmark CRUD
  createBookmark: (name: string) => Promise<TBookmark | null>;
  renameBookmark: (bookmarkId: string, name: string) => void;
  deleteBookmark: (bookmarkId: string) => void;
  // Screen operations
  addScreen: (
    bookmarkId: string,
    screen: TPayloadAddScreen,
    note?: string,
    tags?: string[]
  ) => void;
  removeScreen: (bookmarkId: string, screenId: string) => void;
  updateScreenNote: (bookmarkId: string, screenId: string, note: string) => void;
  updateScreenTags: (bookmarkId: string, screenId: string, tags: string[]) => void;
}

const BookmarkContext = createContext<BookmarkContextType | null>(null);

export const BookmarkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookmarks, setBookmarks] = useState<TBookmark[]>([]);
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
      const res = await BookmarkAPI.getList();
      setBookmarks(res.data ?? []);
    } catch {
      // 401 handled globally by axios interceptor
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const isBookmarked = useCallback(
    (screenId: string) =>
      bookmarks.some((b) => b.screens.some((s) => s.screenId === screenId)),
    [bookmarks]
  );

  const getScreenBookmarks = useCallback(
    (screenId: string) =>
      bookmarks.filter((b) => b.screens.some((s) => s.screenId === screenId)),
    [bookmarks]
  );

  const createBookmark = useCallback(
    async (name: string): Promise<TBookmark | null> => {
      const trimmed = name.trim();
      if (!trimmed) return null;

      // Optimistic
      const temp: TBookmark = {
        _id: `temp-${Date.now()}`,
        name: trimmed,
        screens: [],
        createdAt: new Date().toISOString(),
      };
      setBookmarks((prev) => [temp, ...prev]);

      try {
        const res = await BookmarkAPI.create(trimmed);
        const created: TBookmark = res.data;
        setBookmarks((prev) => prev.map((b) => (b._id === temp._id ? created : b)));
        return created;
      } catch {
        setBookmarks((prev) => prev.filter((b) => b._id !== temp._id));
        toast({ title: "Failed to create bookmark", variant: "destructive" });
        return null;
      }
    },
    [toast]
  );

  const renameBookmark = useCallback(
    (bookmarkId: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;

      let prevName = "";
      setBookmarks((prev) =>
        prev.map((b) => {
          if (b._id === bookmarkId) {
            prevName = b.name;
            return { ...b, name: trimmed };
          }
          return b;
        })
      );

      BookmarkAPI.rename(bookmarkId, trimmed).catch(() => {
        setBookmarks((prev) =>
          prev.map((b) => (b._id === bookmarkId ? { ...b, name: prevName } : b))
        );
        toast({ title: "Failed to rename bookmark", variant: "destructive" });
      });
    },
    [toast]
  );

  const deleteBookmark = useCallback(
    (bookmarkId: string) => {
      let removed: TBookmark | undefined;
      setBookmarks((prev) => {
        removed = prev.find((b) => b._id === bookmarkId);
        return prev.filter((b) => b._id !== bookmarkId);
      });

      BookmarkAPI.remove(bookmarkId).catch(() => {
        if (removed) setBookmarks((prev) => [removed!, ...prev]);
        toast({ title: "Failed to delete bookmark", variant: "destructive" });
      });
    },
    [toast]
  );

  const addScreen = useCallback(
    (
      bookmarkId: string,
      screen: TPayloadAddScreen,
      note = "",
      tags: string[] = []
    ) => {
      const newScreen: TBookmarkScreen = {
        ...screen,
        note,
        tags,
        savedAt: new Date().toISOString(),
      };

      setBookmarks((prev) =>
        prev.map((b) =>
          b._id === bookmarkId
            ? { ...b, screens: [...b.screens, newScreen] }
            : b
        )
      );

      BookmarkAPI.addScreen(bookmarkId, { ...screen, note, tags }).catch(() => {
        setBookmarks((prev) =>
          prev.map((b) =>
            b._id === bookmarkId
              ? { ...b, screens: b.screens.filter((s) => s.screenId !== screen.screenId) }
              : b
          )
        );
        toast({ title: "Failed to save screen", variant: "destructive" });
      });
    },
    [toast]
  );

  const removeScreen = useCallback(
    (bookmarkId: string, screenId: string) => {
      let removed: TBookmarkScreen | undefined;
      setBookmarks((prev) =>
        prev.map((b) => {
          if (b._id !== bookmarkId) return b;
          removed = b.screens.find((s) => s.screenId === screenId);
          return { ...b, screens: b.screens.filter((s) => s.screenId !== screenId) };
        })
      );

      BookmarkAPI.removeScreen(bookmarkId, screenId).catch(() => {
        if (removed) {
          setBookmarks((prev) =>
            prev.map((b) =>
              b._id === bookmarkId ? { ...b, screens: [...b.screens, removed!] } : b
            )
          );
        }
        toast({ title: "Failed to remove screen", variant: "destructive" });
      });
    },
    [toast]
  );

  const updateScreenNote = useCallback(
    (bookmarkId: string, screenId: string, note: string) => {
      let prevNote = "";
      setBookmarks((prev) =>
        prev.map((b) => {
          if (b._id !== bookmarkId) return b;
          return {
            ...b,
            screens: b.screens.map((s) => {
              if (s.screenId !== screenId) return s;
              prevNote = s.note;
              return { ...s, note };
            }),
          };
        })
      );

      BookmarkAPI.updateScreen(bookmarkId, screenId, { note }).catch(() => {
        setBookmarks((prev) =>
          prev.map((b) => {
            if (b._id !== bookmarkId) return b;
            return {
              ...b,
              screens: b.screens.map((s) =>
                s.screenId === screenId ? { ...s, note: prevNote } : s
              ),
            };
          })
        );
        toast({ title: "Failed to update note", variant: "destructive" });
      });
    },
    [toast]
  );

  const updateScreenTags = useCallback(
    (bookmarkId: string, screenId: string, tags: string[]) => {
      let prevTags: string[] = [];
      setBookmarks((prev) =>
        prev.map((b) => {
          if (b._id !== bookmarkId) return b;
          return {
            ...b,
            screens: b.screens.map((s) => {
              if (s.screenId !== screenId) return s;
              prevTags = s.tags;
              return { ...s, tags };
            }),
          };
        })
      );

      BookmarkAPI.updateScreen(bookmarkId, screenId, { tags }).catch(() => {
        setBookmarks((prev) =>
          prev.map((b) => {
            if (b._id !== bookmarkId) return b;
            return {
              ...b,
              screens: b.screens.map((s) =>
                s.screenId === screenId ? { ...s, tags: prevTags } : s
              ),
            };
          })
        );
        toast({ title: "Failed to update tags", variant: "destructive" });
      });
    },
    [toast]
  );

  const value = useMemo(
    () => ({
      bookmarks,
      isLoading,
      isBookmarked,
      getScreenBookmarks,
      createBookmark,
      renameBookmark,
      deleteBookmark,
      addScreen,
      removeScreen,
      updateScreenNote,
      updateScreenTags,
    }),
    [
      bookmarks,
      isLoading,
      isBookmarked,
      getScreenBookmarks,
      createBookmark,
      renameBookmark,
      deleteBookmark,
      addScreen,
      removeScreen,
      updateScreenNote,
      updateScreenTags,
    ]
  );

  return <BookmarkContext.Provider value={value}>{children}</BookmarkContext.Provider>;
};

export function useBookmarks(): BookmarkContextType {
  const ctx = useContext(BookmarkContext);
  if (!ctx) throw new Error("useBookmarks must be used inside BookmarkProvider");
  return ctx;
}
