import React from "react";

/* Shimmer base — reused by all skeleton "bones" */
function Bone({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[8px] bg-[#F0F0F0] ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}

interface AppCardSkeletonProps {
  viewMode: "grid" | "list";
}

export const AppCardSkeleton: React.FC<AppCardSkeletonProps> = ({ viewMode }) => {
  if (viewMode === "list") {
    return (
      <div className="w-full bg-white border border-[#EBEBEB] rounded-[20px] p-5 flex gap-5 overflow-hidden">
        {/* App icon */}
        <Bone className="shrink-0 w-[114px] h-[72px] rounded-[10px]" />

        <div className="flex-1 flex flex-col gap-3 min-w-0">
          {/* Name + company */}
          <Bone className="h-5 w-36" />
          <Bone className="h-4 w-24" />

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <Bone className="h-3.5 w-full" />
            <Bone className="h-3.5 w-4/5" />
          </div>

          {/* Tags */}
          <div className="flex gap-2 mt-1">
            <Bone className="h-5 w-16 rounded-full" />
            <Bone className="h-5 w-20 rounded-full" />
            <Bone className="h-5 w-14 rounded-full" />
          </div>
        </div>

        {/* Screen previews */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {[1, 2, 3].map((i) => (
            <Bone key={i} className="w-[80px] h-[160px] rounded-[10px]" />
          ))}
        </div>
      </div>
    );
  }

  /* Grid card — mirrors the real AppCard layout */
  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-[24px] overflow-hidden flex flex-col py-5 gap-4 min-h-[580px]">
      {/* ── Header ── */}
      <div className="px-4 flex items-center gap-4">
        {/* App icon */}
        <Bone className="shrink-0 w-[58px] h-[58px] rounded-[14px]" />
        <div className="flex flex-col gap-2 flex-1">
          {/* App name */}
          <Bone className="h-5 w-32" />
          {/* Company */}
          <Bone className="h-3.5 w-22" />
        </div>
      </div>

      {/* ── Description ── */}
      <div className="px-4 flex flex-col gap-2">
        <Bone className="h-3.5 w-full" />
        <Bone className="h-3.5 w-[80%]" />
        <Bone className="h-3.5 w-[60%]" />
      </div>

      {/* ── Meta row ── */}
      <div className="px-4 flex items-center justify-between gap-2">
        <Bone className="h-5 w-20 rounded-full" />
        <div className="flex items-center gap-2">
          <Bone className="h-5 w-16 rounded-full" />
          <Bone className="w-7 h-7 rounded-full" />
          <Bone className="w-7 h-7 rounded-full" />
        </div>
      </div>

      {/* ── Screen previews (horizontal strip) ── */}
      <div className="flex items-start gap-2.5 pl-4 pr-0 mt-auto overflow-hidden">
        {[220, 170, 200, 190].map((w, i) => (
          <Bone
            key={i}
            className="shrink-0 rounded-[10px]"
            style={{ width: w, minWidth: w, height: 340 } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  );
};
