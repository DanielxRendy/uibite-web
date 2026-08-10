import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SEO from "@/components/SEO";
import { Header, Footer } from "@/components/molecules";
import { AuthModal } from "@/components/AuthModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ImageWithFallback from "@/components/ui/ImageWithFallback";
import { getImageUrl } from "@/utils";
import SmartSearchAPI from "@/api/user/search/api";
import {
  TSearchMode,
  TSearchModuleResult,
  TSearchScreenResult,
} from "@/api/user/search/type";
import { adapterListAppBEToFEPublic } from "@/utils/adapterBEToFE";
import { AppPublic } from "@/pages/Home/useController";
import { Loader2, Search as SearchIcon, Sparkles } from "lucide-react";
import { useTypedSelector } from "@/hooks/use-typed-selector";
import { RootState } from "@/provider/store";

const MODE_LABEL: Record<TSearchMode, string> = {
  apps: "Apps",
  screens: "Screens",
  modules: "Modules",
};

const SmartSearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const user = useTypedSelector((state: RootState) => state.auth.user);

  const mode = (searchParams.get("mode") as TSearchMode) || "apps";
  const initialQuery = searchParams.get("q") ?? "";

  const [inputValue, setInputValue] = useState(initialQuery);
  const [isOpenAuth, setIsOpenAuth] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [interpreted, setInterpreted] = useState<string[]>([]);
  const [appResults, setAppResults] = useState<AppPublic[]>([]);
  const [screenResults, setScreenResults] = useState<TSearchScreenResult[]>([]);
  const [moduleResults, setModuleResults] = useState<TSearchModuleResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const query = searchParams.get("q") ?? "";

  useEffect(() => {
    if (!user) navigate("/", { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    setInputValue(query);
  }, [query]);

  useEffect(() => {
    if (!query.trim()) return;

    let cancelled = false;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await SmartSearchAPI.smartSearch({ query, mode });
        if (cancelled) return;
        if (res.success) {
          setInterpreted(res.data.interpreted ?? []);
          if (mode === "apps") {
            setAppResults(adapterListAppBEToFEPublic(res.data.results ?? []));
          } else if (mode === "screens") {
            setScreenResults(res.data.results ?? []);
          } else {
            setModuleResults(res.data.results ?? []);
          }
        } else {
          setError(res.message || "Search failed");
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(
            err?.response?.data?.message ||
              "Couldn't complete that search right now. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          setHasSearched(true);
        }
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [query, mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setSearchParams({ mode, q: trimmed });
  };

  const handleModeChange = (newMode: TSearchMode) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("mode", newMode);
      return next;
    });
  };

  const noResults =
    hasSearched &&
    !isLoading &&
    !error &&
    ((mode === "apps" && appResults.length === 0) ||
      (mode === "screens" && screenResults.length === 0) ||
      (mode === "modules" && moduleResults.length === 0));

  return (
    <>
      <SEO
        title="Smart Search (Beta)"
        description="Smart Search (Beta) app, screen, and flow library using natural language."
      />

      <Header
        scrolled={false}
        transparentBg={false}
        onOpenAuthModal={() => setIsOpenAuth(true)}
      />

      <div className="min-h-screen bg-[#F8F8FB] pt-24 pb-16">
        <div className="w-full flex justify-center px-4 md:px-0">
          <div className="w-full max-w-[900px] flex flex-col gap-6">
            <div className="flex items-center gap-2 text-purple-600">
              <Sparkles className="w-5 h-5" />
              <h1 className="font-secondary font-extrabold text-[24px] text-[#0F0F0F]">
                Smart Search
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <Select
                value={mode}
                onValueChange={(v: TSearchMode) => handleModeChange(v)}
              >
                <SelectTrigger className="w-[130px] h-11 rounded-xl shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apps">Apps</SelectItem>
                  <SelectItem value="screens">Screens</SelectItem>
                  <SelectItem value="modules">Modules</SelectItem>
                </SelectContent>
              </Select>

              <div className="relative flex-1">
                <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={`Describe what you're looking for in ${MODE_LABEL[mode].toLowerCase()}…`}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E5E5E5] bg-white text-[14px] outline-none focus:border-purple-400 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="h-11 px-5 rounded-xl bg-purple-600 text-white font-secondary font-semibold text-[13px] hover:bg-purple-700 transition-colors shrink-0"
              >
                Search
              </button>
            </form>

            {isLoading && (
              <div className="flex items-center justify-center py-16 gap-2 text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="font-secondary text-[13px]">Thinking…</span>
              </div>
            )}

            {!isLoading && error && (
              <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-4 py-3 font-secondary text-[13px]">
                {error}
              </div>
            )}

            {!isLoading && !error && interpreted.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-secondary text-purple-700 bg-purple-50 border border-purple-100 rounded-xl px-4 py-2.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="font-semibold">AI understood:</span>
                <span className="text-purple-600">
                  {interpreted.join(" · ")}
                </span>
              </div>
            )}

            {!isLoading && !error && noResults && (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-2">
                <p className="font-secondary font-semibold text-[15px] text-[#333]">
                  No matches for that query
                </p>
                <p className="font-secondary text-[13px] text-[#999] max-w-[360px]">
                  Try describing it differently, or switch modes — not every
                  query maps to something in our library yet.
                </p>
              </div>
            )}

            {!isLoading &&
              !error &&
              mode === "apps" &&
              appResults.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {appResults.map((app) => (
                    <button
                      key={app.id}
                      onClick={() => navigate(`/app/${app.id}`)}
                      className="flex flex-col gap-2 text-left bg-white rounded-2xl border border-[#EBEBEB] p-4 hover:border-purple-300 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#F5F5F5] shrink-0">
                          <ImageWithFallback
                            src={app.image}
                            fallbackSrc={app.image}
                            alt={app.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-secondary font-semibold text-[13px] text-[#0F0F0F] truncate">
                            {app.name}
                          </p>
                          <p className="font-secondary text-[11px] text-[#999] truncate">
                            {app.category?.name}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

            {!isLoading &&
              !error &&
              mode === "screens" &&
              screenResults.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {screenResults.map((screen) => (
                    <button
                      key={screen._id}
                      onClick={() =>
                        screen.app?._id && navigate(`/app/${screen.app._id}`)
                      }
                      className="flex flex-col gap-2 text-left group"
                    >
                      <div className="rounded-xl overflow-hidden border border-[#EBEBEB] bg-[#F5F5F5] aspect-[9/16]">
                        <ImageWithFallback
                          src={getImageUrl(screen.image)}
                          fallbackSrc={getImageUrl(screen.image)}
                          alt={screen.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                        />
                      </div>
                      <p className="font-secondary text-[12px] font-medium text-[#0F0F0F] truncate">
                        {screen.name || "Screen"}
                      </p>
                      <p className="font-secondary text-[11px] text-[#999] truncate">
                        {screen.app?.name}
                      </p>
                    </button>
                  ))}
                </div>
              )}

            {!isLoading &&
              !error &&
              mode === "modules" &&
              moduleResults.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {moduleResults.map((modul) => (
                    <div
                      key={modul._id}
                      className="flex flex-col gap-1.5 bg-white rounded-2xl border border-[#EBEBEB] p-5"
                    >
                      <p className="font-secondary font-semibold text-[14px] text-[#0F0F0F]">
                        {modul.name}
                      </p>
                      {modul.flowType && (
                        <span className="inline-flex w-fit px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 text-[11px] font-secondary font-medium">
                          {modul.flowType}
                        </span>
                      )}
                      {modul.description && (
                        <p className="font-secondary text-[12px] text-[#777] mt-1 line-clamp-2">
                          {modul.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>
      </div>

      <Footer />
      <AuthModal isOpen={isOpenAuth} onClose={() => setIsOpenAuth(false)} />
    </>
  );
};

export default SmartSearchPage;
