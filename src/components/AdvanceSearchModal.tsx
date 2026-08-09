import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useIsMobile } from "@/hooks/use-mobile";
import { TSearchMode } from "@/api/user/search/type";
import { Search as SearchIcon, Sparkles } from "lucide-react";
import clsx from "clsx";

interface AdvanceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAdvanced?: boolean;
}

const MODE_OPTIONS: { value: TSearchMode; label: string }[] = [
  { value: "apps", label: "Apps" },
  { value: "screens", label: "Screens" },
  { value: "modules", label: "Modules" },
];

const ADVANCE_MAX_LENGTH = 150;

const AdvanceSearchModal: React.FC<AdvanceSearchModalProps> = ({
  isOpen,
  onClose,
  initialAdvanced = true,
}) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [value, setValue] = useState("");
  const [isAdvance, setIsAdvance] = useState(initialAdvanced);
  const [mode, setMode] = useState<TSearchMode>("apps");

  useEffect(() => {
    if (isOpen) {
      setValue("");
      setIsAdvance(initialAdvanced);
      setMode("apps");
    }
  }, [isOpen, initialAdvanced]);

  const handleClose = () => {
    onClose();
  };

  const handleToggleAdvance = (checked: boolean) => {
    setIsAdvance(checked);
    if (checked) {
      // The quick-search input has no length cap — clamp defensively when
      // switching into the textarea, which does enforce ADVANCE_MAX_LENGTH.
      setValue((v) => v.slice(0, ADVANCE_MAX_LENGTH));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;

    if (isAdvance) {
      navigate(`/search?mode=${mode}&q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(`/?q=${encodeURIComponent(trimmed)}`);
    }

    setValue("");
    handleClose();
  };

  const content = (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {isAdvance ? (
        <div className="relative">
          <textarea
            autoFocus
            rows={3}
            value={value}
            onChange={(e) =>
              setValue(e.target.value.slice(0, ADVANCE_MAX_LENGTH))
            }
            maxLength={ADVANCE_MAX_LENGTH}
            placeholder={`Describe what you're looking for in ${mode}…`}
            className="w-full pl-3.5 pr-4 pt-3 pb-5 rounded-xl border border-[#E5E5E5] bg-white text-[14px] outline-none focus:border-purple-400 transition-colors resize-none"
          />
          <span className="absolute right-3 bottom-1.5 text-[11px] font-secondary text-[#AAAAAA]">
            {value.length}/{ADVANCE_MAX_LENGTH}
          </span>
        </div>
      ) : (
        <div className="relative">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Search apps…"
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E5E5E5] bg-white text-[14px] outline-none focus:border-purple-400 transition-colors"
          />
        </div>
      )}

      {/* <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles
            className={clsx(
              "w-4 h-4",
              isAdvance ? "text-purple-600" : "text-slate-400",
            )}
          />
          <span className="font-secondary text-[13px] font-medium text-[#333]">
            Advance Search (AI)
          </span>
        </div>
        <Switch checked={isAdvance} onCheckedChange={handleToggleAdvance} />
      </div> */}

      {isAdvance && (
        <div className="flex flex-col gap-2">
          <p className="font-secondary text-[11px] font-semibold text-[#999] uppercase tracking-[0.06em]">
            Search in
          </p>
          <div className="flex gap-2">
            {MODE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMode(opt.value)}
                className={clsx(
                  "flex-1 h-9 rounded-full text-[13px] font-secondary font-medium transition-colors border",
                  mode === opt.value
                    ? "bg-purple-600 border-purple-600 text-white"
                    : "bg-white border-[#E5E5E5] text-[#555] hover:border-purple-300",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="font-secondary text-[11px] text-[#999] mt-0.5">
            AI will interpret your description and match it against real {mode}{" "}
            in the library.
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={!value.trim()}
        className="h-11 rounded-xl bg-purple-600 text-white font-secondary font-semibold text-[14px] hover:bg-purple-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Search
      </button>
    </form>
  );

  const title = isAdvance ? "Smart Search (Beta)" : "Search";

  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        <SheetContent side="bottom" className="rounded-t-2xl">
          <SheetHeader className="mb-4">
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          {content}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default AdvanceSearchModal;
