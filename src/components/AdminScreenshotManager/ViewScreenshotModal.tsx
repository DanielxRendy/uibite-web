import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, X } from "lucide-react";
import { Screenshot, ScreenAiAnalysis } from "./types";
import ImageWithFallback from "../ui/ImageWithFallback";
import AdminScreenAPI from "@/api/admin/screen/api";

interface ViewScreenshotModalProps {
  isOpen: boolean;
  screenshot: Screenshot | null;
  onClose: () => void;
}

const RISK_COLOR: Record<string, string> = {
  low: "text-green-400",
  medium: "text-yellow-400",
  high: "text-red-400",
};

const FUNNEL_LABEL: Record<string, string> = {
  awareness: "Awareness",
  activation: "Activation",
  retention: "Retention",
  referral: "Referral",
  revenue: "Revenue",
};

function AiPanel({
  screenId,
  existing,
}: {
  screenId: string;
  existing: ScreenAiAnalysis | null | undefined;
}) {
  const [analysis, setAnalysis] = useState<ScreenAiAnalysis | null>(
    existing ?? null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AdminScreenAPI.analyzeScreen(screenId);
      if (res?.data) setAnalysis(res.data);
    } catch {
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-[340px] shrink-0 border-l border-white/10 flex flex-col bg-[#0d0d0d] overflow-y-auto">
      <div className="px-5 py-4 border-b border-white/[0.07] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span className="font-semibold text-[13px] text-white">
            AI UX Analysis
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="h-7 px-3 text-[11px] border-purple-500/40 text-purple-300 hover:bg-purple-900/30"
          onClick={run}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="w-3 h-3 animate-spin mr-1" />
          ) : (
            <Sparkles className="w-3 h-3 mr-1" />
          )}
          {analysis ? "Re-analyze" : "Analyze"}
        </Button>
      </div>

      <div className="flex-1 px-5 py-4 flex flex-col gap-4">
        {error && (
          <p className="text-red-400 text-[12px]">{error}</p>
        )}

        {loading && !analysis && (
          <div className="flex flex-col gap-2.5 mt-2">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-3 rounded bg-white/[0.06] animate-pulse"
                style={{ width: `${60 + (i % 3) * 15}%` }}
              />
            ))}
          </div>
        )}

        {!analysis && !loading && !error && (
          <p className="text-white/30 text-[12px] text-center mt-8">
            Click <span className="text-purple-400">Analyze</span> to get AI
            UX insights for this screen.
          </p>
        )}

        {analysis && (
          <div className="flex flex-col gap-4 text-[12px]">
            {analysis.uxGoal && (
              <Section label="UX Goal">
                <p className="text-white/70 leading-relaxed">{analysis.uxGoal}</p>
              </Section>
            )}

            {analysis.funnelStage && (
              <Section label="Funnel Stage">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-800/40 border border-purple-600/30 text-purple-300 font-medium">
                  {FUNNEL_LABEL[analysis.funnelStage] ?? analysis.funnelStage}
                </span>
              </Section>
            )}

            {analysis.conversionRisk && (
              <Section label="Conversion Risk">
                <span
                  className={`font-semibold capitalize ${
                    RISK_COLOR[analysis.conversionRisk] ?? "text-white/70"
                  }`}
                >
                  {analysis.conversionRisk}
                </span>
              </Section>
            )}

            {analysis.designPatterns?.length > 0 && (
              <Section label="Design Patterns">
                <TagList items={analysis.designPatterns} color="blue" />
              </Section>
            )}

            {analysis.psychologyPrinciples?.length > 0 && (
              <Section label="Psychology Principles">
                <TagList items={analysis.psychologyPrinciples} color="teal" />
              </Section>
            )}

            {analysis.weaknesses?.length > 0 && (
              <Section label="Weaknesses">
                <BulletList items={analysis.weaknesses} color="red" />
              </Section>
            )}

            {analysis.accessibilityIssues?.length > 0 && (
              <Section label="Accessibility Issues">
                <BulletList items={analysis.accessibilityIssues} color="yellow" />
              </Section>
            )}

            {analysis.generatedAt && (
              <p className="text-white/20 text-[10px] mt-1">
                Generated {new Date(analysis.generatedAt).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[10px] font-semibold tracking-widest uppercase text-white/30">
        {label}
      </p>
      {children}
    </div>
  );
}

function TagList({
  items,
  color,
}: {
  items: string[];
  color: "blue" | "teal" | "purple";
}) {
  const palette = {
    blue: "bg-blue-900/30 border-blue-700/30 text-blue-300",
    teal: "bg-teal-900/30 border-teal-700/30 text-teal-300",
    purple: "bg-purple-900/30 border-purple-700/30 text-purple-300",
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <span
          key={t}
          className={`px-2 py-0.5 rounded-full border text-[11px] ${palette[color]}`}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function BulletList({
  items,
  color,
}: {
  items: string[];
  color: "red" | "yellow";
}) {
  const palette = {
    red: "text-red-400/80",
    yellow: "text-yellow-400/80",
  };
  return (
    <ul className="flex flex-col gap-1">
      {items.map((t) => (
        <li key={t} className={`flex items-start gap-1.5 ${palette[color]}`}>
          <span className="mt-[3px] shrink-0">•</span>
          <span className="leading-relaxed text-white/60">{t}</span>
        </li>
      ))}
    </ul>
  );
}

export const ViewScreenshotModal: React.FC<ViewScreenshotModalProps> = ({
  isOpen,
  screenshot,
  onClose,
}) => {
  const [aiOpen, setAiOpen] = useState(false);

  if (!isOpen || !screenshot) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm !m-0"
      onClick={onClose}
    >
      <div
        className="relative flex bg-[#0f0f0f] border border-white/[0.09] rounded-[20px] shadow-2xl overflow-hidden"
        style={{ maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: image */}
        <div className="flex flex-col" style={{ width: "400px" }}>
          {/* Top bar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] shrink-0">
            <p className="text-[12px] font-semibold text-white truncate max-w-[200px]">
              {screenshot.name}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAiOpen((v) => !v)}
                className={`flex items-center gap-1.5 h-7 px-2.5 rounded-full border text-[11px] font-semibold transition-all ${
                  aiOpen
                    ? "bg-purple-600/30 border-purple-500/50 text-purple-300"
                    : "border-white/15 text-white/50 hover:border-purple-400/50 hover:text-white/80"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                AI
              </button>
              <Button
                variant="ghost"
                size="icon"
                className="w-7 h-7 rounded-full text-white hover:bg-white/20 bg-black/30"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-center p-4 overflow-auto">
            <ImageWithFallback
              src={screenshot.image}
              fallbackSrc={screenshot.image}
              alt={screenshot.name ?? ""}
              containerClassName="max-w-full"
              className="max-w-full object-contain rounded-lg shadow-2xl"
              style={{ maxHeight: "calc(90vh - 60px)", width: "372px" }}
            />
          </div>
        </div>

        {/* Right: AI panel */}
        {aiOpen && (
          <AiPanel
            screenId={screenshot.id}
            existing={screenshot.aiAnalysis}
          />
        )}
      </div>
    </div>
  );
};
