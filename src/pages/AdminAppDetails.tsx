import AppAPI from "@/api/admin/app/api";
import { App } from "@/components/AdminAppManager";
import { AdminScreenshotManager } from "@/components/AdminScreenshotManager";
import CModalDialogLoading from "@/components/modal-dialog-loading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ImageWithFallback from "@/components/ui/ImageWithFallback";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { adapterSingleAppBEToFE } from "@/utils/adapterBEToFE";
import { COUNTRIES } from "@/utils/country";
import {
  ArrowLeft,
  Building,
  Calendar,
  Copy,
  Download,
  ExternalLink,
  GitCompare,
  Globe,
  Loader2,
  Sparkles,
  Smartphone,
  Star,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const AdminAppDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loadingGet, setLoadingGet] = useState(true);
  const [app, setApp] = useState<App | undefined>();
  const [isGeneratingComparison, setIsGeneratingComparison] = useState(false);
  const [comparisonData, setComparisonData] = useState<App["aiComparison"]>(null);

  const getData = async () => {
    setLoadingGet(true);
    try {
      const res = await AppAPI.getDetail(id);
      const data = adapterSingleAppBEToFE(res.data);
      setApp(data);
      if (data.aiComparison?.generatedAt) setComparisonData(data.aiComparison);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || error.response?.data?.message,
        variant: "destructive",
      });
    } finally {
      setLoadingGet(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  if (loadingGet) return <CModalDialogLoading isOpen onClose={undefined} />;

  if (!app) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            App Not Found
          </h2>
          <Button onClick={() => navigate("/admin#apps")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Admin
          </Button>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${app.name}?`)) {
      toast({
        title: "App Deleted",
        description: `${app.name} has been deleted successfully.`,
      });
      navigate("/admin");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => navigate("/admin/apps")}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Admin
          </Button>

          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-xl">
                  <ImageWithFallback
                    src={
                      app?.image ?? "https://source.unsplash.com/400x300?game"
                    }
                    fallbackSrc="https://placehold.co/400"
                    alt={app.name}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div
                  className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full border-4 border-white shadow-lg"
                  style={{ backgroundColor: app.color }}
                />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {app.name}
                </h1>
                <div className="flex items-center space-x-3 mb-3">
                  <Badge
                    variant="secondary"
                    className="flex items-center space-x-1"
                  >
                    <Smartphone className="h-3 w-3" />
                    <span>{app.platform}</span>
                  </Badge>
                  <Badge variant="outline">{app.category?.name ?? "-"}</Badge>
                  <Badge variant="outline">
                    {app.subcategory?.name ?? "-"}
                  </Badge>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Building className="h-4 w-4" />
                    <span>{app.company}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>
                      Updated {new Date(app.lastUpdated).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                {app.countries && app.countries.length > 0 && (
                  <div className="flex items-start gap-2 mt-3">
                    <Globe className="h-4 w-4 text-gray-600 mt-0.5" />
                    <div className="flex flex-wrap gap-1.5">
                      {app.countries.map((countryName) => {
                        const country = COUNTRIES.find(
                          (c) => c.name === countryName
                        );
                        if (!country) return null;
                        return (
                          <div
                            key={countryName}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 rounded-md text-xs"
                          >
                            <span className="text-base">{country.flag}</span>
                            <span className="text-gray-700">
                              {country.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
            {/* <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => navigate(`/admin/app/${app.id}/edit`)}
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Edit App
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div> */}
          </div>
        </div>

        {/* App Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <Star className="h-8 w-8 text-yellow-500 mx-auto mb-3" />
              <div className="font-bold text-2xl text-gray-900">
                {app.rating}
              </div>
              <div className="text-sm text-gray-600">App Rating</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Download className="h-8 w-8 text-green-500 mx-auto mb-3" />
              <div className="font-bold text-2xl text-gray-900">
                {app.downloads}
              </div>
              <div className="text-sm text-gray-600">Downloads</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="font-bold text-2xl text-gray-900">
                {app?.screens?.length ?? 0}
              </div>
              <div className="text-sm text-gray-600">Screenshots</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div
                className="w-8 h-8 rounded-full mx-auto mb-3 border-2 border-white shadow-lg"
                style={{ backgroundColor: app.color }}
              />
              <div className="font-bold text-sm text-gray-900">Brand</div>
              <div className="text-sm text-gray-600">Identity</div>
            </CardContent>
          </Card>
        </div>

        {/* App Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row w-full justify-between items-center">
                <CardTitle>App Information</CardTitle>
                {(() => {
                  const publicLink = `${window.location.origin}/app/${id}`;
                  return (
                    <div className="flex items-center gap-2 text-sm">
                      <a
                        href={publicLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Public Link
                      </a>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(publicLink);
                          toast({
                            title: "Link copied!",
                            description:
                              "Public link has been copied to clipboard.",
                          });
                        }}
                        className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
                        title="Copy link"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })()}
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Description
                  </h4>
                  <p className="text-gray-700">{app.description}</p>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {app.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {app.packageName && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">
                        Android Package Name
                      </h4>
                      <p className="text-gray-700 font-mono text-sm">
                        {app.packageName}
                      </p>
                    </div>
                  </>
                )}

                {(app.linkPlayStore || app.linkAppStore || app.linkWebsite) && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">
                        Links
                      </h4>
                      <div className="space-y-2">
                        {app.linkPlayStore && (
                          <a
                            href={app.linkPlayStore}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            <ExternalLink className="h-4 w-4" />
                            <span>Google Play Store</span>
                          </a>
                        )}
                        {app.linkAppStore && (
                          <a
                            href={app.linkAppStore}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            <ExternalLink className="h-4 w-4" />
                            <span>Apple App Store</span>
                          </a>
                        )}
                        {app.linkWebsite && (
                          <a
                            href={app.linkWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            <ExternalLink className="h-4 w-4" />
                            <span>Website</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* <div>
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Screenshot
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit Details
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete App
                </Button>
              </CardContent>
            </Card>
          </div> */}
        </div>

        {/* AI Comparison Card */}
        <div className="mt-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <GitCompare className="h-4 w-4 text-purple-500" />
                <CardTitle className="text-base">vs Competitors (AI)</CardTitle>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="border-purple-300 text-purple-600 hover:bg-purple-50"
                disabled={isGeneratingComparison || !app?.competitors?.length}
                onClick={async () => {
                  setIsGeneratingComparison(true);
                  try {
                    const res = await AppAPI.compareApp(id!);
                    if (res?.data) setComparisonData(res.data);
                    toast({ title: "Comparison generated successfully" });
                  } catch (error: any) {
                    toast({
                      title: "Failed",
                      description: error?.response?.data?.message || "AI generation failed",
                      variant: "destructive",
                    });
                  } finally {
                    setIsGeneratingComparison(false);
                  }
                }}
              >
                {isGeneratingComparison ? (
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                )}
                {comparisonData ? "Re-generate" : "Generate"}
              </Button>
            </CardHeader>
            <CardContent>
              {!app?.competitors?.length && (
                <p className="text-sm text-gray-400 italic">
                  No competitors found. Generate App Insights first to populate competitors.
                </p>
              )}

              {isGeneratingComparison && !comparisonData && (
                <div className="flex flex-col gap-2 py-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-3 rounded bg-gray-100 animate-pulse" style={{ width: `${50 + (i % 3) * 18}%` }} />
                  ))}
                </div>
              )}

              {comparisonData && (
                <div className="flex flex-col gap-5">
                  {comparisonData.verdict && (
                    <p className="text-sm text-gray-700 leading-relaxed">{comparisonData.verdict}</p>
                  )}

                  {comparisonData.marketPosition && (
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Market Position</p>
                      <p className="text-sm font-semibold text-gray-800">{comparisonData.marketPosition}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {comparisonData.competitiveAdvantages?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Where We Win</p>
                        <ul className="space-y-1">
                          {comparisonData.competitiveAdvantages.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <span className="text-green-500 font-bold shrink-0">↑</span>{item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {comparisonData.competitiveWeaknesses?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Where Competitors Win</p>
                        <ul className="space-y-1">
                          {comparisonData.competitiveWeaknesses.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <span className="text-red-500 font-bold shrink-0">↓</span>{item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {comparisonData.uniqueDifferentiators?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Unique Differentiators</p>
                      <div className="flex flex-wrap gap-2">
                        {comparisonData.uniqueDifferentiators.map((item, i) => (
                          <Badge key={i} variant="secondary" className="bg-purple-50 text-purple-700 border-purple-200">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {comparisonData.opportunities?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Opportunities</p>
                        <ul className="space-y-1">
                          {comparisonData.opportunities.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <span className="text-teal-500 shrink-0">◆</span>{item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {comparisonData.threats?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Threats</p>
                        <ul className="space-y-1">
                          {comparisonData.threats.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <span className="text-orange-500 shrink-0">⚠</span>{item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {comparisonData.competitorInsights?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Per-Competitor Breakdown</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {comparisonData.competitorInsights.map((ci, i) => (
                          <div key={i} className="rounded-lg border border-gray-200 bg-gray-50 p-3 flex flex-col gap-2">
                            <p className="font-semibold text-sm text-gray-800 truncate">{ci.name}</p>
                            <div className="flex items-start gap-1.5 text-xs text-gray-500">
                              <span className="text-red-500 shrink-0 mt-0.5">↓</span>
                              <span>{ci.advantage}</span>
                            </div>
                            <div className="flex items-start gap-1.5 text-xs text-gray-500">
                              <span className="text-green-500 shrink-0 mt-0.5">↑</span>
                              <span>{ci.weakness}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {comparisonData.generatedAt && (
                    <p className="text-xs text-gray-400">
                      Generated {new Date(comparisonData.generatedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Screenshots Section */}
        <div className="mt-8">
          <AdminScreenshotManager
            filterOnlyShowIfHasModul
            isHideCategory
            appId={String(app.id)}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminAppDetails;
