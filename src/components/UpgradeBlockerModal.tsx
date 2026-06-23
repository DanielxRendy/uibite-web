import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Crown, Download, FolderLock, NotebookPen } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";

export type UpgradeBlockerReason =
  | "app_limit"
  | "bookmark_limit"
  | "notes"
  | "download";

interface UpgradeBlockerModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason: UpgradeBlockerReason;
  /** Extra detail to personalize the copy, e.g. the app name that triggered app_limit. */
  detail?: string;
}

const COPY: Record<
  UpgradeBlockerReason,
  { icon: React.ElementType; title: string; description: (detail?: string) => string }
> = {
  app_limit: {
    icon: Crown,
    title: "You've hit this month's Free limit",
    description: (detail) =>
      `Free accounts can open 30 apps per month${
        detail ? ` — you've already explored your limit and tried to open "${detail}"` : ""
      }. Upgrade to Pro for unlimited app access.`,
  },
  bookmark_limit: {
    icon: FolderLock,
    title: "This folder is full on Free",
    description: () =>
      "Free accounts can save up to 3 screens per bookmark folder. Upgrade to Pro to save unlimited screens.",
  },
  notes: {
    icon: NotebookPen,
    title: "Notes are a Pro feature",
    description: () =>
      "Adding notes to bookmarked screens is available on Pro. Upgrade to start annotating your saved screens.",
  },
  download: {
    icon: Download,
    title: "Downloads are a Pro feature",
    description: () =>
      "Downloading screens is available on Pro. Upgrade to download high-res screens anytime.",
  },
};

export const UpgradeBlockerModal: React.FC<UpgradeBlockerModalProps> = ({
  isOpen,
  onClose,
  reason,
  detail,
}) => {
  const navigate = useNavigate();
  const { icon: Icon, title, description } = COPY[reason];

  const handleUpgrade = () => {
    onClose();
    navigate("/pricing");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center gap-3">
          <div className="inline-flex p-3 rounded-2xl bg-purple-100">
            <Icon className="h-7 w-7 text-purple-600" />
          </div>
          <DialogTitle className="text-xl font-bold">{title}</DialogTitle>
          <p className="text-sm text-slate-600">{description(detail)}</p>
        </DialogHeader>

        <div className="flex flex-col gap-2 mt-4">
          <Button
            onClick={handleUpgrade}
            className="w-full h-11 bg-purple-600 hover:bg-purple-700"
          >
            View Pro Plans
          </Button>
          <Button variant="outline" onClick={onClose} className="w-full h-11">
            Maybe Later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
