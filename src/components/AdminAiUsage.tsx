import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import AiUsageAPI, { AiUsageStats } from "@/api/admin/aiUsage/api";
import { Zap, DollarSign, Clock, TrendingUp, BarChart3, Layers } from "lucide-react";

const PERIOD_OPTIONS = [
  { label: "7 Days", value: 7 },
  { label: "30 Days", value: 30 },
  { label: "90 Days", value: 90 },
];

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

function formatCost(usd: number): string {
  if (usd === 0) return "$0.000000";
  if (usd < 0.01) return `$${usd.toFixed(6)}`;
  return `$${usd.toFixed(4)}`;
}

const MODE_COLORS: Record<string, string> = {
  apps: "bg-blue-100 text-blue-700",
  screens: "bg-purple-100 text-purple-700",
  modules: "bg-green-100 text-green-700",
};

export const AdminAiUsage: React.FC = () => {
  const [stats, setStats] = useState<AiUsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    setLoading(true);
    AiUsageAPI.getStats(days)
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [days]);

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Header skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-4 w-40" />
          </div>
          <div className="flex gap-2">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setDays(opt.value)}
                className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                  days === opt.value
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600 border hover:bg-gray-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stat cards skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-7 w-20" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-9 w-9 rounded-lg ml-4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* By Mode + Daily skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-14 rounded-full" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                  <div className="space-y-1 text-right">
                    <Skeleton className="h-4 w-20 ml-auto" />
                    <Skeleton className="h-3 w-16 ml-auto" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <Skeleton className="h-5 w-36" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between border-b pb-2">
                  {["Date", "Requests", "Input Tokens", "Output Tokens", "Cost"].map((_, i) => (
                    <Skeleton key={i} className="h-3 w-16" />
                  ))}
                </div>
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex justify-between py-1">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Skeleton key={j} className="h-4 w-16" />
                    ))}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Failed to load stats.
      </div>
    );
  }

  const cacheRate = stats.totalRequests > 0
    ? Math.round((stats.cacheHits / stats.totalRequests) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI Search Usage</h2>
          <p className="text-sm text-gray-500 mt-1">{stats.period} — Gemini token tracking</p>
        </div>
        <div className="flex gap-2">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setDays(opt.value)}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                days === opt.value
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 border hover:bg-gray-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Total Requests</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(stats.totalRequests)}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatNumber(stats.aiRequests)} via AI · {formatNumber(stats.cacheHits)} cached
                </p>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Total Cost</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{formatCost(stats.totalCostUsd)}</p>
                <p className="text-xs text-gray-400 mt-1">USD · Gemini API</p>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <DollarSign className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Tokens Used</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(stats.totalInputTokens + stats.totalOutputTokens)}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatNumber(stats.totalInputTokens)} in · {formatNumber(stats.totalOutputTokens)} out
                </p>
              </div>
              <div className="p-2 bg-purple-50 rounded-lg">
                <Zap className="h-5 w-5 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Avg AI Latency</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.avgAiDurationMs}ms</p>
                <p className="text-xs text-gray-400 mt-1">Cache hit rate: {cacheRate}%</p>
              </div>
              <div className="p-2 bg-orange-50 rounded-lg">
                <Clock className="h-5 w-5 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* By Mode + Daily */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* By Mode */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="h-4 w-4 text-gray-500" />
              Usage by Mode
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(stats.byMode).length === 0 && (
              <p className="text-sm text-gray-400">No data yet</p>
            )}
            {Object.entries(stats.byMode).map(([mode, data]) => (
              <div key={mode} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${MODE_COLORS[mode] ?? "bg-gray-100 text-gray-600"}`}>
                    {mode}
                  </Badge>
                  <span className="text-sm text-gray-600">{formatNumber(data.requests)} req</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{formatCost(data.costUsd)}</p>
                  <p className="text-xs text-gray-400">{formatNumber(data.inputTokens + data.outputTokens)} tokens</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Daily Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-gray-500" />
              Daily Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.byDay.length === 0 ? (
              <p className="text-sm text-gray-400">No data yet</p>
            ) : (
              <div className="overflow-auto max-h-72">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-gray-400 border-b">
                      <th className="text-left pb-2 font-medium">Date</th>
                      <th className="text-right pb-2 font-medium">Requests</th>
                      <th className="text-right pb-2 font-medium">Input Tokens</th>
                      <th className="text-right pb-2 font-medium">Output Tokens</th>
                      <th className="text-right pb-2 font-medium">Cost (USD)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {stats.byDay.map((row) => (
                      <tr key={row.date} className="hover:bg-gray-50">
                        <td className="py-2 text-gray-700 font-mono text-xs">{row.date}</td>
                        <td className="py-2 text-right text-gray-600">{formatNumber(row.requests)}</td>
                        <td className="py-2 text-right text-gray-600">{formatNumber(row.inputTokens)}</td>
                        <td className="py-2 text-right text-gray-600">{formatNumber(row.outputTokens)}</td>
                        <td className="py-2 text-right font-medium text-gray-900">{formatCost(row.costUsd)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
