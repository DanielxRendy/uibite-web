import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  BookmarkX,
  Check,
  ChevronRight,
  FolderOpen,
  LayoutGrid,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import SEO from "@/components/SEO";
import { Header, Footer } from "@/components/molecules";
import { AuthModal } from "@/components/AuthModal";
import BookmarkFolderPickerModal, {
  ScreenToBookmark,
} from "@/components/BookmarkFolderPickerModal";
import BookmarkAppCard from "@/components/BookmarkAppCard";
import { useBookmarks } from "@/hooks/useBookmarks";
import { TBookmark, TBookmarkScreen } from "@/api/user/bookmark/type";
import clsx from "clsx";

function ConfirmModal({
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94 }}
        transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.24 }}
        className="w-full max-w-[360px] bg-white rounded-[20px] shadow-2xl p-6 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <p className="font-secondary font-bold text-[16px] text-[#0F0F0F]">{title}</p>
            <p className="font-secondary text-[13px] text-[#666] leading-[1.6]">{description}</p>
          </div>
          <button
            onClick={onCancel}
            className="w-7 h-7 rounded-full bg-[#F0F0F0] flex items-center justify-center hover:bg-[#E0E0E0] transition-colors shrink-0 mt-0.5"
          >
            <X className="w-3.5 h-3.5 text-[#555]" />
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 h-9 rounded-full border border-[#E0E0E0] font-secondary text-[13px] text-[#555] hover:bg-[#F5F5F5] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 h-9 rounded-full bg-red-500 text-white font-secondary font-semibold text-[13px] hover:bg-red-600 transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function RenameInput({
  value,
  onSave,
  onCancel,
}: {
  value: string;
  onSave: (v: string) => void;
  onCancel: () => void;
}) {
  const [val, setVal] = useState(value);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  return (
    <div className="flex items-center gap-1.5 flex-1">
      <input
        ref={ref}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSave(val);
          if (e.key === "Escape") onCancel();
        }}
        className="flex-1 h-7 px-2 rounded-lg border border-purple-400 font-secondary text-[13px] text-[#0F0F0F] outline-none bg-white"
      />
      <button
        onClick={() => onSave(val)}
        className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center hover:bg-purple-500 transition-colors shrink-0"
      >
        <Check className="w-3 h-3 text-white" />
      </button>
      <button
        onClick={onCancel}
        className="w-6 h-6 rounded-full bg-[#F0F0F0] flex items-center justify-center hover:bg-[#E0E0E0] transition-colors shrink-0"
      >
        <X className="w-3 h-3 text-[#555]" />
      </button>
    </div>
  );
}

const BookmarksPage: React.FC = () => {
  const [isOpenAuth, setIsOpenAuth] = useState(false);
  const [activeBookmarkId, setActiveBookmarkId] = useState<string>("all");
  const [pickerScreen, setPickerScreen] = useState<ScreenToBookmark | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showNewBookmarkInput, setShowNewBookmarkInput] = useState(false);
  const [newBookmarkName, setNewBookmarkName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const newBookmarkInputRef = useRef<HTMLInputElement>(null);

  const {
    bookmarks,
    isLoading,
    createBookmark,
    renameBookmark,
    deleteBookmark,
    removeScreen,
    updateScreenNote,
  } = useBookmarks();

  useEffect(() => {
    if (showNewBookmarkInput) newBookmarkInputRef.current?.focus();
  }, [showNewBookmarkInput]);

  // If active bookmark was deleted, fall back to "all"
  useEffect(() => {
    if (activeBookmarkId !== "all" && !bookmarks.some((b) => b._id === activeBookmarkId)) {
      setActiveBookmarkId("all");
    }
  }, [bookmarks, activeBookmarkId]);

  const activeBookmark: TBookmark | null =
    activeBookmarkId === "all"
      ? null
      : bookmarks.find((b) => b._id === activeBookmarkId) ?? null;

  // Screens to display
  const allScreensFlat: (TBookmarkScreen & { bookmarkId: string })[] = bookmarks.flatMap((b) =>
    b.screens.map((s) => ({ ...s, bookmarkId: b._id }))
  );

  const visibleScreens =
    activeBookmarkId === "all"
      ? allScreensFlat
      : (activeBookmark?.screens ?? []).map((s) => ({
          ...s,
          bookmarkId: activeBookmarkId,
        }));

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredScreens =
    normalizedQuery.length === 0
      ? visibleScreens
      : visibleScreens.filter((s) => {
          return (
            s.name?.toLowerCase().includes(normalizedQuery) ||
            s.note?.toLowerCase().includes(normalizedQuery)
          );
        });

  // Group by app
  type GroupedApp = {
    bookmarkId: string;
    appId: string;
    appName: string;
    screens: (TBookmarkScreen & { bookmarkId: string })[];
  };

  const groupedByApp = (() => {
    const map = new Map<string, GroupedApp>();
    filteredScreens.forEach((s) => {
      const key = `${s.bookmarkId}__${s.appId}`;
      const existing = map.get(key);
      if (existing) {
        existing.screens.push(s);
      } else {
        map.set(key, {
          bookmarkId: s.bookmarkId,
          appId: s.appId,
          appName: s.appName,
          screens: [s],
        });
      }
    });
    return Array.from(map.values());
  })();

  const totalScreenCount = bookmarks.reduce((acc, b) => acc + b.screens.length, 0);

  const handleCreateBookmark = async () => {
    const name = newBookmarkName.trim();
    if (!name) return;
    const created = await createBookmark(name);
    if (created) {
      setActiveBookmarkId(created._id);
      setShowNewBookmarkInput(false);
      setNewBookmarkName("");
    }
  };

  const handleRename = (id: string, newName: string) => {
    const trimmed = newName.trim();
    if (trimmed) renameBookmark(id, trimmed);
    setRenamingId(null);
  };

  const handleDelete = (id: string) => {
    deleteBookmark(id);
    setDeletingId(null);
  };

  return (
    <>
      <SEO
        title="My Bookmarks – UIBite"
        description="View your saved screens and UI inspirations, organized in bookmarks."
        keywords="UIBite bookmarks, saved screens, UI inspiration"
      />

      <Header
        scrolled={false}
        transparentBg={true}
        onOpenAuthModal={() => setIsOpenAuth(true)}
      />

      {/* Top bar */}
      <section className="w-full bg-[#0C0C0C] pt-[100px] pb-0">
        <div className="w-full flex justify-center px-4 md:px-0">
          <div className="w-full max-w-[1200px] py-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/20 flex items-center justify-center shrink-0">
                <Bookmark className="w-5 h-5 text-purple-400 fill-purple-400" />
              </div>
              <div>
                <h1 className="font-secondary font-extrabold text-[28px] text-white leading-none">
                  My Bookmarks
                </h1>
                <p className="font-secondary text-[13px] text-white/35 mt-0.5">
                  {totalScreenCount} screen{totalScreenCount !== 1 ? "s" : ""} ·{" "}
                  {bookmarks.length} bookmark{bookmarks.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="w-full bg-[#F7F7F7] min-h-[70vh]">
        <div className="w-full flex justify-center px-4 md:px-0">
          <div className="w-full max-w-[1200px] flex flex-col md:flex-row gap-0 py-8">

            {/* Sidebar */}
            <aside className="w-full md:w-[220px] shrink-0 mb-6 md:mb-0 md:mr-8">
              <div className="bg-white rounded-[20px] border border-[#EBEBEB] overflow-hidden shadow-sm">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#F0F0F0]">
                  <p className="font-secondary font-semibold text-[12px] text-[#999] uppercase tracking-[0.1em]">
                    Bookmarks
                  </p>
                  <button
                    onClick={() => setShowNewBookmarkInput(true)}
                    title="New bookmark"
                    className="w-6 h-6 rounded-lg bg-[#F5F5F5] hover:bg-purple-100 flex items-center justify-center transition-colors group"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#AAA] group-hover:text-purple-600 transition-colors" />
                  </button>
                </div>

                <AnimatePresence>
                  {showNewBookmarkInput && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="px-3 py-2 border-b border-[#F0F0F0] overflow-hidden"
                    >
                      <div className="flex items-center gap-1.5">
                        <FolderOpen className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <input
                          ref={newBookmarkInputRef}
                          value={newBookmarkName}
                          onChange={(e) => setNewBookmarkName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleCreateBookmark();
                            if (e.key === "Escape") {
                              setShowNewBookmarkInput(false);
                              setNewBookmarkName("");
                            }
                          }}
                          placeholder="Bookmark name..."
                          className="flex-1 h-7 px-2 rounded-lg border border-purple-300 font-secondary text-[12px] outline-none text-[#0F0F0F] bg-white"
                        />
                        <button
                          onClick={handleCreateBookmark}
                          className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center hover:bg-purple-500 transition-colors shrink-0"
                        >
                          <Check className="w-3 h-3 text-white" />
                        </button>
                        <button
                          onClick={() => {
                            setShowNewBookmarkInput(false);
                            setNewBookmarkName("");
                          }}
                          className="w-6 h-6 rounded-full bg-[#F0F0F0] flex items-center justify-center hover:bg-[#E0E0E0] transition-colors shrink-0"
                        >
                          <X className="w-3 h-3 text-[#555]" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <ul className="py-1.5">
                  {/* "All" virtual entry */}
                  <li>
                    <div
                      className={clsx(
                        "group flex items-center gap-2 px-3 py-2.5 mx-1.5 rounded-[12px] cursor-pointer transition-all",
                        activeBookmarkId === "all"
                          ? "bg-purple-50 text-purple-700"
                          : "text-[#444] hover:bg-[#F5F5F5]"
                      )}
                      onClick={() => setActiveBookmarkId("all")}
                    >
                      <LayoutGrid
                        className={clsx(
                          "w-3.5 h-3.5 shrink-0",
                          activeBookmarkId === "all" ? "text-purple-500" : "text-[#BBB]"
                        )}
                      />
                      <span
                        className={clsx(
                          "flex-1 font-secondary text-[13px] truncate",
                          activeBookmarkId === "all" ? "font-semibold" : "font-medium"
                        )}
                      >
                        All
                      </span>
                      <span
                        className={clsx(
                          "font-secondary text-[11px] shrink-0",
                          activeBookmarkId === "all" ? "text-purple-400" : "text-[#CCC]"
                        )}
                      >
                        {totalScreenCount}
                      </span>
                    </div>
                  </li>

                  {bookmarks.map((bookmark) => {
                    const isActive = activeBookmarkId === bookmark._id;
                    const isRenaming = renamingId === bookmark._id;

                    return (
                      <li key={bookmark._id}>
                        <div
                          className={clsx(
                            "group flex items-center gap-2 px-3 py-2.5 mx-1.5 rounded-[12px] cursor-pointer transition-all",
                            isActive
                              ? "bg-purple-50 text-purple-700"
                              : "text-[#444] hover:bg-[#F5F5F5]"
                          )}
                          onClick={() => !isRenaming && setActiveBookmarkId(bookmark._id)}
                        >
                          <FolderOpen
                            className={clsx(
                              "w-3.5 h-3.5 shrink-0",
                              isActive ? "text-purple-500" : "text-[#BBB]"
                            )}
                          />

                          {isRenaming ? (
                            <RenameInput
                              value={bookmark.name}
                              onSave={(v) => handleRename(bookmark._id, v)}
                              onCancel={() => setRenamingId(null)}
                            />
                          ) : (
                            <>
                              <span
                                className={clsx(
                                  "flex-1 font-secondary text-[13px] truncate",
                                  isActive ? "font-semibold" : "font-medium"
                                )}
                              >
                                {bookmark.name}
                              </span>
                              <span
                                className={clsx(
                                  "font-secondary text-[11px] shrink-0",
                                  isActive ? "text-purple-400" : "text-[#CCC]"
                                )}
                              >
                                {bookmark.screens.length}
                              </span>

                              <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setRenamingId(bookmark._id);
                                  }}
                                  title="Rename"
                                  className="w-5 h-5 rounded-md flex items-center justify-center hover:bg-purple-100 transition-colors"
                                >
                                  <Pencil className="w-3 h-3 text-[#888] hover:text-purple-600" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeletingId(bookmark._id);
                                  }}
                                  title="Delete bookmark"
                                  className="w-5 h-5 rounded-md flex items-center justify-center hover:bg-red-50 transition-colors"
                                >
                                  <Trash2 className="w-3 h-3 text-[#888] hover:text-red-500" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="px-3 pb-3 pt-1 border-t border-[#F0F0F0]">
                  <button
                    onClick={() => setShowNewBookmarkInput(true)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-[12px] border border-dashed border-[#DDD] text-[#AAA] hover:border-purple-300 hover:text-purple-500 transition-all font-secondary text-[12px]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    New bookmark
                  </button>
                </div>
              </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">
                <div className="flex items-center gap-2">
                  {activeBookmarkId !== "all" && (
                    <FolderOpen className="w-4 h-4 text-[#888]" />
                  )}
                  <h2 className="font-secondary font-bold text-[18px] text-[#1A1A1A]">
                    {activeBookmarkId === "all" ? "All" : activeBookmark?.name ?? ""}
                  </h2>
                  <span className="font-secondary text-[13px] text-[#AAA]">
                    · {filteredScreens.length} screen{filteredScreens.length !== 1 ? "s" : ""}
                  </span>
                </div>

                <div className="relative w-full md:w-[320px]">
                  <Search className="w-4 h-4 text-[#BBB] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by screen or note..."
                    className="w-full h-10 pl-10 pr-10 rounded-[12px] border border-[#E5E5E5] bg-white font-secondary text-[13px] text-[#333] placeholder:text-[#B9B9B9] outline-none focus:border-purple-400"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#F2F2F2] hover:bg-[#E7E7E7] text-[#999] flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {isLoading ? (
                <div className="flex flex-col gap-5">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="bg-white rounded-[20px] border border-[#EBEBEB] shadow-sm overflow-hidden animate-pulse"
                    >
                      <div className="flex items-center gap-3 px-5 py-4 border-b border-[#F4F4F4]">
                        <div className="w-10 h-10 rounded-[10px] bg-[#F0F0F0] shrink-0" />
                        <div className="flex-1 flex flex-col gap-2">
                          <div className="h-3.5 w-32 bg-[#F0F0F0] rounded-full" />
                          <div className="h-3 w-20 bg-[#F5F5F5] rounded-full" />
                        </div>
                      </div>
                      <div className="px-5 py-5 flex gap-5">
                        {[1, 2, 3].map((j) => (
                          <div key={j} className="w-[220px] shrink-0 flex flex-col gap-2.5">
                            <div className="w-[220px] h-[390px] rounded-[18px] bg-[#F0F0F0]" />
                            <div className="h-3.5 w-28 bg-[#F0F0F0] rounded-full" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredScreens.length === 0 ? (
                <motion.div
                  key={activeBookmarkId + "-empty"}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center py-24 gap-4"
                >
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#E8E8E8] flex items-center justify-center shadow-sm">
                    <BookmarkX className="w-7 h-7 text-[#BDBDBD]" />
                  </div>
                  <p className="font-secondary font-semibold text-[15px] text-[#333]">
                    {normalizedQuery
                      ? `No results for "${searchQuery}"`
                      : bookmarks.length === 0
                      ? "No bookmarks yet"
                      : `No screens in "${activeBookmark?.name ?? "this bookmark"}"`}
                  </p>
                  <p className="font-secondary text-[13px] text-[#888] text-center max-w-[260px]">
                    {normalizedQuery
                      ? "Try another keyword from screen title or note."
                      : "Browse apps and tap the bookmark icon on a screen to save it here."}
                  </p>
                  <Link
                    to="/"
                    className="mt-1 h-9 px-5 rounded-full bg-[#0C0C0C] text-white font-secondary text-[13px] font-medium flex items-center gap-1.5 hover:bg-[#222] transition-colors"
                  >
                    Browse apps <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </motion.div>
              ) : (
                <div className="flex flex-col gap-5">
                  <AnimatePresence mode="popLayout">
                    {groupedByApp.map((group, i) => (
                      <motion.div
                        key={`${group.bookmarkId}-${group.appId}`}
                        layout
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.28, delay: i * 0.04 }}
                      >
                        <BookmarkAppCard
                          bookmarkId={group.bookmarkId}
                          appId={group.appId}
                          appName={group.appName}
                          screens={group.screens}
                          onRemove={removeScreen}
                          onUpdateNote={updateScreenNote}
                          onMoveScreen={(screen) => setPickerScreen(screen)}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />

      <BookmarkFolderPickerModal
        isOpen={!!pickerScreen}
        screen={pickerScreen}
        onClose={() => setPickerScreen(null)}
      />

      <AnimatePresence>
        {deletingId && (
          <ConfirmModal
            title={`Delete "${bookmarks.find((b) => b._id === deletingId)?.name}"?`}
            description="All screens in this bookmark will be removed. This cannot be undone."
            confirmLabel="Delete bookmark"
            onConfirm={() => handleDelete(deletingId)}
            onCancel={() => setDeletingId(null)}
          />
        )}
      </AnimatePresence>

      <AuthModal isOpen={isOpenAuth} onClose={() => setIsOpenAuth(false)} />
    </>
  );
};

export default BookmarksPage;
