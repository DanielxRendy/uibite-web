import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CreditCard } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";

interface PaymentComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentComingSoonModal: React.FC<PaymentComingSoonModalProps> = ({
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();

  const handleSeeDetails = () => {
    onClose();
    navigate("/subscription");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center gap-3">
          <div className="inline-flex p-3 rounded-2xl bg-purple-100">
            <CreditCard className="h-7 w-7 text-purple-600" />
          </div>
          <DialogTitle className="text-xl font-bold">
            Payment upgrades are underway
          </DialogTitle>
          <p className="text-sm text-slate-600">
            We're moving to a new, more reliable payment provider. New
            subscriptions and purchases are paused for a short while —
            thanks for your patience.
          </p>
        </DialogHeader>

        <div className="flex flex-col gap-2 mt-4">
          <Button
            onClick={handleSeeDetails}
            className="w-full h-11 bg-purple-600 hover:bg-purple-700"
          >
            See What's Happening
          </Button>
          <Button variant="outline" onClick={onClose} className="w-full h-11">
            Got It
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
