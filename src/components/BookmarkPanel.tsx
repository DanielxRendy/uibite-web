import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  Check,
  FolderOpen,
  Lock,
  MessageSquare,
  Plus,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import React, { useMemo, useRef, useState } from "react";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useIsPro } from "@/hooks/useIsPro";
import { TBookmark } from "@/api/user/bookmark/type";
import {
  UpgradeBlockerModal,
  UpgradeBlockerReason,
} from "@/components/UpgradeBlockerModal";

const FREE_SCREENS_PER_FOLDER = 3;

export interface BookmarkPanelProps {
  screenId: string;
  screenImage: string;
  screenName: string;
  appId: string;
  appName: string;
  onClose: () => void;
  moduleId?: string;
  moduleName?: string;
}

const BookmarkPanel: React.FC<BookmarkPanelProps> = ({
  screenId,
  screenImage,
  screenName,
  appId,
  appName,
  onClose,
  moduleId,
  moduleName,
}) => {
  const {
    bookmarks,
    isBookmarked,
    getScreenBookmarks,
    createBookmark,
    addScreen,
    removeScreen,
    updateScreenNote,
    updateScreenTags,
  } = useBookmarks();

  const isPro = useIsPro();
  const [upgradeBlocker, setUpgradeBlocker] = useState<UpgradeBlockerReason | null>(null);

  const saved = isBookmarked(screenId);
  const screenBookmarks = getScreenBookmarks(screenId);

  // For the "save" flow — track which bookmark is selected
  const defaultBookmark = screenBookmarks[0] ?? null;
  const defaultScreen = defaultBookmark?.screens.find((s) => s.screenId === screenId) ?? null;

  const [selectedBookmarkId, setSelectedBookmarkId] = useState<string>(
    defaultBookmark?._id ?? (bookmarks[0]?._id ?? "")
  );
  const [note, setNote] = useState(defaultScreen?.note ?? "");
  const [tags, setTags] = useState<string[]>(defaultScreen?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [showNewBookmark, setShowNewBookmark] = useState(false);
  const [newBookmarkName, setNewBookmarkName] = useState("");
  const tagInputRef = useRef<HTMLInputElement>(null);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    bookmarks.forEach((b) => b.screens.forEach((s) => s.tags.forEach((t) => set.add(t))));
    return Array.from(set).sort();
  }, [bookmarks]);

  const tagSuggestions = tagInput.trim()
    ? allTags.filter(
        (t) =>
          t.toLowerCase().includes(tagInput.trim().toLowerCase()) && !tags.includes(t)
      )
    : allTags.filter((t) => !tags.includes(t)).slice(0, 8);

  const addTag = (t?: string) => {
    const raw = (t ?? tagInput).trim().toLowerCase().replace(/[\s,]+/g, "-");
    if (raw && !tags.includes(raw)) setTags((p) => [...p, raw]);
    setTagInput("");
    tagInputRef.current?.focus();
  };

  // Free accounts can save up to 3 screens per folder. Adding this screen to
  // a folder it's not already in counts against that folder's limit.
  const isFolderFull = (bookmark: TBookmark) => {
    if (isPro) return false;
    const alreadyIn = screenBookmarks.some((b) => b._id === bookmark._id);
    if (alreadyIn) return false;
    return bookmark.screens.length >= FREE_SCREENS_PER_FOLDER;
  };

  const handleCreateBookmark = async () => {
    const name = newBookmarkName.trim();
    if (!name) return;
    const created = await createBookmark(name);
    if (created) {
      setSelectedBookmarkId(created._id);
      setShowNewBookmark(false);
      setNewBookmarkName("");
    }
  };

  const handleSave = () => {
    if (!selectedBookmarkId) return;

    const isAlreadyInThisBookmark = screenBookmarks.some(
      (b) => b._id === selectedBookmarkId
    );

    if (!isAlreadyInThisBookmark) {
      const targetBookmark = bookmarks.find((b) => b._id === selectedBookmarkId);
      if (targetBookmark && isFolderFull(targetBookmark)) {
        setUpgradeBlocker("bookmark_limit");
        return;
      }
    }

    if (isAlreadyInThisBookmark) {
      updateScreenNote(selectedBookmarkId, screenId, note);
      updateScreenTags(selectedBookmarkId, screenId, tags);
    } else {
      addScreen(
        selectedBookmarkId,
        { screenId, image: screenImage, name: screenName, appId, appName, moduleId, moduleName },
        note,
        tags
      );
    }
    onClose();
  };

  const handleRemove = () => {
    screenBookmarks.forEach((b) => removeScreen(b._id, screenId));
    onClose();
  };

  const orderedBookmarks: TBookmark[] = [
    ...bookmarks.filter((b) => screenBookmarks.some((sb) => sb._id === b._id)),
    ...bookmarks.filter((b) => !screenBookmarks.some((sb) => sb._id === b._id)),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="w-[320px] shrink-0 bg-[#111] border-l border-white/[0.08] flex flex-col h-full overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07] shrink-0">
        <div className="flex items-center gap-2">
          <Bookmark
            className={clsx("w-4 h-4 text-purple-400", saved && "fill-purple-400")}
          />
          <span className="font-secondary font-semibold text-[14px] text-white">
            {saved ? "Saved" : "Save Screen"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <button
              onClick={handleRemove}
              className="flex items-center gap-1 text-[11px] font-secondary text-red-400/60 hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              Remove
            </button>
          )}
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/[0.06] flex items-center justify-center hover:bg-white/[0.14] transition-colors"
          >
            <X className="w-3.5 h-3.5 text-white/50" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">

        {/* BOOKMARK SELECTION */}
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-1.5 font-secondary text-[11px] font-semibold text-white/40 uppercase tracking-[0.1em]">
            <FolderOpen className="w-3 h-3" />
            Save to Bookmark
          </label>

          {bookmarks.length === 0 ? (
            <p className="font-secondary text-[12px] text-white/30 italic">
              No bookmarks yet. Create one below.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {orderedBookmarks.map((b) => {
                const inThis = screenBookmarks.some((sb) => sb._id === b._id);
                const isFull = isFolderFull(b);
                return (
                  <button
                    key={b._id}
                    onClick={() => {
                      if (isFull) {
                        setUpgradeBlocker("bookmark_limit");
                        return;
                      }
                      setSelectedBookmarkId(b._id);
                    }}
                    className={clsx(
                      "h-7 px-3 rounded-full border text-[12px] font-secondary font-medium transition-all",
                      isFull
                        ? "border-white/10 text-white/25 opacity-60"
                        : selectedBookmarkId === b._id
                        ? "bg-purple-600 border-purple-600 text-white"
                        : inThis
                        ? "border-purple-400/40 text-purple-300/70 bg-purple-500/10"
                        : "border-white/15 text-white/40 hover:border-purple-400/40 hover:text-white/70"
                    )}
                  >
                    {b.name}
                    {inThis && (
                      <Check className="inline ml-1 w-3 h-3 text-purple-300" />
                    )}
                    {isFull && <Lock className="inline ml-1 w-2.5 h-2.5" />}
                  </button>
                );
              })}
              <button
                onClick={() => setShowNewBookmark((v) => !v)}
                title="New bookmark"
                className="h-7 w-7 flex items-center justify-center rounded-full border border-dashed border-white/20 text-white/30 hover:border-purple-400/40 hover:text-white/60 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <AnimatePresence>
            {(showNewBookmark || bookmarks.length === 0) && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex gap-2"
              >
                <input
                  autoFocus
                  value={newBookmarkName}
                  onChange={(e) => setNewBookmarkName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreateBookmark();
                    if (e.key === "Escape") {
                      setShowNewBookmark(false);
                      setNewBookmarkName("");
                    }
                  }}
                  placeholder="New bookmark name…"
                  className="flex-1 h-8 px-3 rounded-full bg-white/5 border border-white/15 text-white text-[12px] font-secondary outline-none focus:border-purple-400 transition-colors placeholder:text-white/20"
                />
                <button
                  onClick={handleCreateBookmark}
                  className="h-8 w-8 rounded-full bg-purple-600 flex items-center justify-center hover:bg-purple-500 transition-colors shrink-0"
                >
                  <Check className="w-3.5 h-3.5 text-white" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* TAGS */}
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-1.5 font-secondary text-[11px] font-semibold text-white/40 uppercase tracking-[0.1em]">
            <Tag className="w-3 h-3" />
            Tags
          </label>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-purple-500/15 border border-purple-400/20 text-purple-300 text-[11px] font-secondary font-medium"
                >
                  #{t}
                  <button
                    onClick={() => setTags((p) => p.filter((x) => x !== t))}
                    className="opacity-50 hover:opacity-100 transition-opacity ml-0.5"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <input
              ref={tagInputRef}
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="Type & press Enter to add…"
              className="flex-1 h-8 px-3 rounded-full bg-white/5 border border-white/15 text-white text-[12px] font-secondary outline-none focus:border-purple-400 transition-colors placeholder:text-white/20"
            />
            {tagInput.trim() && (
              <button
                onClick={() => addTag()}
                className="h-8 w-8 rounded-full bg-white/[0.08] flex items-center justify-center hover:bg-white/[0.16] transition-colors border border-white/10 shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-white/50" />
              </button>
            )}
          </div>

          {tagSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <span className="w-full font-secondary text-[10px] text-white/20 uppercase tracking-[0.08em]">
                {tagInput.trim() ? "Matching" : "Existing tags"}
              </span>
              {tagSuggestions.map((t) => (
                <button
                  key={t}
                  onClick={() => addTag(t)}
                  className="h-6 px-2.5 rounded-full border border-white/[0.1] bg-white/[0.04] text-white/30 text-[11px] font-secondary hover:border-purple-400/30 hover:text-purple-300/70 transition-all"
                >
                  + #{t}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* NOTE */}
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-1.5 font-secondary text-[11px] font-semibold text-white/40 uppercase tracking-[0.1em]">
            <MessageSquare className="w-3 h-3" />
            Note
            {!isPro && (
              <span className="inline-flex items-center gap-1 text-purple-300/70">
                <Lock className="w-2.5 h-2.5" /> Pro
              </span>
            )}
            {isPro && note.length > 0 && (
              <span className="ml-auto text-[10px] text-white/20 normal-case tracking-normal font-normal">
                {note.length} / 500
              </span>
            )}
          </label>
          <textarea
            value={note}
            onChange={(e) => isPro && setNote(e.target.value.slice(0, 500))}
            onFocus={() => !isPro && setUpgradeBlocker("notes")}
            readOnly={!isPro}
            rows={4}
            placeholder={
              isPro
                ? "Annotation, design insight, or anything you want to remember…"
                : "Upgrade to Pro to add notes to bookmarked screens"
            }
            className={clsx(
              "w-full px-3 py-2.5 rounded-[12px] bg-white/5 border border-white/10 text-white text-[13px] font-secondary leading-[1.6] placeholder:text-white/20 outline-none focus:border-purple-400/50 resize-none transition-colors",
              !isPro && "cursor-pointer opacity-50"
            )}
          />
        </div>

        {/* Screen preview */}
        <div className="rounded-[12px] overflow-hidden border border-white/[0.06] bg-white/[0.03] p-3 flex items-center gap-3">
          <img
            src={screenImage}
            alt={screenName}
            className="w-8 shrink-0 rounded-[6px] object-cover bg-white/[0.08]"
            style={{ aspectRatio: "9/19.5", height: "auto" }}
          />
          <div className="flex-1 min-w-0">
            <p className="font-secondary text-[12px] text-white/60 truncate">
              {screenName || appName}
            </p>
            <p className="font-secondary text-[11px] text-white/30 truncate">
              {appName}
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 px-5 py-4 border-t border-white/[0.07]">
        <button
          onClick={handleSave}
          disabled={!selectedBookmarkId}
          className="w-full h-10 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-secondary font-bold text-[13px] hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {saved ? "Update" : "Save to Bookmark"}
        </button>
      </div>

      <UpgradeBlockerModal
        isOpen={upgradeBlocker !== null}
        onClose={() => setUpgradeBlocker(null)}
        reason={upgradeBlocker ?? "bookmark_limit"}
      />
    </motion.div>
  );
};

export default BookmarkPanel;
