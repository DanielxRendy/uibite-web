import AdminAuthAPI from "@/api/admin/auth/api";
import { TSubcategoryRes } from "@/api/admin/subcategory/type";
import UserAppAPI from "@/api/user/app/api";
import AppLikeAPI from "@/api/user/appLike/api";
import UserAuthAPI from "@/api/user/auth/api";
import CategoryAPI from "@/api/user/category/api";
import { TCategoryRes } from "@/api/user/category/type";
import ScreenAPI from "@/api/user/screen/api";
import SubcategoryAPI from "@/api/user/subcategory/api";
import { useToast } from "@/hooks/use-toast";
import { useAppDispatch, useTypedSelector } from "@/hooks/use-typed-selector";
import { useFavorites } from "@/hooks/useFavorites";
import { useDebounce } from "@/hooks/useDebounce";
import { useCompareActions } from "@/hooks/useCompareActions";
import { useIsPro } from "@/hooks/useIsPro";
import { AnalyticsEvent, trackEvent } from "@/lib/analytics";
import { logout, setCredentials } from "@/provider/slices/authSlice";
import { setShowCompare, setShowCompareMaxModal } from "@/provider/slices/compareSlice";
import { RootState } from "@/provider/store";
import { TItemMenuFilter, TMenuFilter } from "@/types/filter";
import { adapterListAppBEToFEPublic } from "@/utils/adapterBEToFE";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TSelect } from "@/types";
import { set } from "date-fns";

export interface ScreenPublic {
  id: string;
  name: string;
  category?: {
    name: string;
    _id: string;
  };
  image: string;
  description: string;
  tags: string[];
  appName: string;
  modul: string;
  modulDetail?: {
    name: string;
    _id: string;
  };
  order?: number;
  aiAnalysis?: {
    uxGoal: string | null;
    funnelStage: string | null;
    designPatterns: string[];
    weaknesses: string[];
    psychologyPrinciples: string[];
    conversionRisk: string | null;
    accessibilityIssues: string[];
    generatedAt: string | null;
  } | null;
}

export interface AppPublic {
  id: string;
  name: string;
  category: {
    _id: string;
    name: string;
  };
  subcategory: {
    _id: string;
    name: string;
  };
  platform: "iOS" | "Android" | "Both";
  image: string;
  screenshots: string[];
  screens: ScreenPublic[];
  description: string;
  downloads: string;
  rating: number;
  tags: string[];
  color: string;
  isLiked: boolean;
  featured: boolean;
  trending: boolean;
  company: string;
  lastUpdated: string;
  createdAt: string;
  countries?: string[];
  linkPlayStore?: string;
  linkAppStore?: string;
  linkWebsite?: string;
  competitors?: Array<{
    id: string;
    name: string;
    image: string;
  }>;
  aiInsights?: {
    coreStrength?: string;
    coreWeakness?: string;
    positioning?: string;
    strategicInsight?: string;
    finalSummary?: string;
    keyMarkets?: string[];
    uxPrinciples?: string[];
    monetizationModel?: string[];
    strategicTakeaways?: string[];
    marketReality?: {
      metrics?: string;
      behavioralInsight?: string;
      insight?: string;
    };
    marketingSystem?: {
      branding?: string;
      growth?: string;
      monetizationApproach?: string;
      distribution?: string;
    };
    uxProblems?: Array<{
      name: string;
      description: string;
      impact: string;
    }>;
    marketSpecificInsight?: string;
  };
}

const MENU_FILTER_SORT_BY: TMenuFilter = {
  label: "Sort by",
  items: [
    {
      label: "Featured",
      value: "featured",
    },
    {
      label: "Newest",
      value: "newest",
    },
    {
      label: "Oldest",
      value: "oldest",
    },
    {
      label: "A-Z",
      value: "a-z",
    },
    {
      label: "Z-A",
      value: "z-a",
    },
  ],
  value: "featured", // Default - single selection
  multiSelect: false,
};
const MENU_FILTER_CATEGORIES: TMenuFilter = {
  label: "Categories",
  items: [], // Empty because the data come from API
  value: ["All"], // Default - multiple selection
  multiSelect: true,
};
const MENU_FILTER_SUB_CATEGORIES: TMenuFilter = {
  label: "Sub Categories",
  items: [], // Empty because the data come from API
  value: ["All"], // Default - multiple selection
  multiSelect: true,
};
const MENU_FILTER_MARKET: TMenuFilter = {
  label: "Market",
  items: [], // Empty because the data result from calculate
  value: ["All"], // Default - multiple selection
  multiSelect: true,
};
const ITEMS_PER_PAGE = 20;

const useController = () => {
  const [searchParams] = useSearchParams();
  const [listApp, setListApp] = useState<AppPublic[]>([]);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") ?? "");
  const [searchTermHeader, setSearchTermHeader] = useState(
    searchParams.get("q") ?? ""
  );
  const [selectedCategory, setSelectedCategory] = useState<TCategoryRes>();
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedScreen, setSelectedScreen] = useState<ScreenPublic | null>(
    null
  );
  const [showFavorites, setShowFavorites] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrolledSearch, setScrolledSearch] = useState(false);
  const [scrolledCategories, setScrolledCategories] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOpenAuth, setIsOpenAuth] = useState(false);
  const [isLoadingGetCategory, setIsLoadingGetCategory] = useState(true);
  const [isLoadingGetApp, setIsLoadingGetApp] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadBlocked, setDownloadBlocked] = useState(false);
  const isPro = useIsPro();
  const [top10Apps, setTop10Apps] = useState<AppPublic[]>([]);
  const [isLoadingTop10, setIsLoadingTop10] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const user = useTypedSelector((state: RootState) => state.auth.user);
  const dispatch = useAppDispatch();
  const { favorites: favoriteScreens, toggleFavorite } = useFavorites();
  const {
    compareApps,
    handleAddToCompare: addToCompareWithAPI,
    handleRemoveFromCompare: removeFromCompareWithAPI,
  } = useCompareActions();
  const { toast } = useToast();
  const onCloseOpenAuth = useCallback(() => {
    setIsOpenAuth(false);
  }, []);
  const navigate = useNavigate();
  const [categories, setCategories] = useState<TCategoryRes[]>([]);
  const [subCategories, setSubCategories] = useState<TSubcategoryRes[]>([]);
  const [filterSortBy, setFilterSortBy] =
    useState<TMenuFilter>(MENU_FILTER_SORT_BY);
  const [filterCategories, setFilterCategories] = useState<TMenuFilter>(
    MENU_FILTER_CATEGORIES
  );
  const [filterSubCategories, setFilterSubCategories] = useState<TMenuFilter>(
    MENU_FILTER_SUB_CATEGORIES
  );
  const [filterMarket, setFilterMarket] =
    useState<TMenuFilter>(MENU_FILTER_MARKET);
  const [optionsFilterMarket, setOptionsFilterMarket] = useState<TSelect[]>([]);
  const containerMainRef = useRef<HTMLDivElement>(null);
  const [scrolledFilterMenu, setScrolledFilterMenu] = useState(false);
  const appsContainerRef = useRef<HTMLDivElement>(null);
  const fetchRequestIdRef = useRef(0);
  // Debounce search term untuk performa lebih baik
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const debouncedSearchTermHeader = useDebounce(searchTermHeader, 500);

  // Server-side fetch with search + pagination
  const fetchData = useCallback(
    async (pageNum: number, append: boolean) => {
      const requestId = ++fetchRequestIdRef.current;
      try {
        setIsLoadingGetApp(true);
        const q = (debouncedSearchTerm || debouncedSearchTermHeader).trim();
        const categoryIds = (Array.isArray(filterCategories.value) ? filterCategories.value : [])
          .filter((v) => v !== "All").join(",");
        const subcategoryIds = (Array.isArray(filterSubCategories.value) ? filterSubCategories.value : [])
          .filter((v) => v !== "All").join(",");
        const countriesStr = (Array.isArray(filterMarket.value) ? filterMarket.value : [])
          .filter((v) => v !== "All").join(",");
        const sort = filterSortBy.value as string;

        const res = await UserAppAPI.getList({
          q: q || undefined,
          page: pageNum,
          limit: ITEMS_PER_PAGE,
          category: categoryIds || undefined,
          subcategory: subcategoryIds || undefined,
          countries: countriesStr || undefined,
          sort: sort || undefined,
        });

        if (requestId !== fetchRequestIdRef.current) return;

        const apps = adapterListAppBEToFEPublic(res.data.apps);
        if (append) {
          setListApp((prev) => [...prev, ...apps]);
        } else {
          setListApp(apps);
        }
        setHasMore(res.data.pagination.hasMore);
      } catch (err: any) {
        if (requestId !== fetchRequestIdRef.current) return;
        toast({ title: "Error", description: err.message ?? err.response?.data?.message, variant: "destructive" });
      } finally {
        if (requestId === fetchRequestIdRef.current) {
          setIsLoadingGetApp(false);
        }
      }
    },
    [
      debouncedSearchTerm,
      debouncedSearchTermHeader,
      filterCategories.value,
      filterSubCategories.value,
      filterMarket.value,
      filterSortBy.value,
    ]
  );

  // Reset + re-fetch when filters/search change
  useEffect(() => {
    setPage(1);
    setListApp([]);
    setHasMore(false);
    fetchData(1, false);
  }, [fetchData]);

  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    setSearchTermHeader(q);
    setSearchTerm(q);
    if (q) {
      setTimeout(() => {
        appsContainerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 300);
    }
  }, [searchParams]);

  // Server-side paginated results = listApp (accumulated)
  const filteredApps = listApp;
  const allFilteredApps = listApp;

  const loadMoreItems = useCallback(() => {
    if (!hasMore || isLoadingGetApp) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchData(nextPage, true);
  }, [hasMore, isLoadingGetApp, page, fetchData]);

  const hasMoreItems = hasMore;

  const handleLike = async (appId: string, isLike: boolean) => {
    try {
      if (user) {
        const currentIndex = listApp.findIndex((s) => s.id === appId);
        const listAppAny: any = listApp;
        if (isLike) {
          await AppLikeAPI.dislike({ appId: appId });
          dispatch(
            setCredentials({
              token: user.token,
              user: {
                ...user,
                appLikes: user.appLikes.filter((d) => d !== appId),
              },
            })
          );
          trackEvent(AnalyticsEvent.APP_UNFAVORITE, {
            app_id: appId,
            app_name: listAppAny[currentIndex]?.name,
          });
        } else {
          await AppLikeAPI.like({ appId: appId });
          dispatch(
            setCredentials({
              token: user.token,
              user: {
                ...user,
                appLikes: [...user.appLikes, appId],
              },
            })
          );
          trackEvent(AnalyticsEvent.APP_FAVORITE, {
            app_id: appId,
            app_name: listAppAny[currentIndex]?.name,
          });
        }

        setListApp([
          ...listAppAny.slice(0, currentIndex),
          {
            ...listAppAny[currentIndex],
            isLiked: !isLike,
          },
          ...listAppAny.slice(currentIndex + 1, listAppAny.length),
        ]);
        toast({
          title: listAppAny[currentIndex]?.isLiked
            ? "Removed from favorites"
            : "Added to favorites",
          description: `${listAppAny[currentIndex]?.name} has been ${
            listAppAny[currentIndex]?.isLiked ? "removed from" : "added to"
          } your favorites.`,
        });
      } else {
        setIsOpenAuth(true);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || error.message,
        variant: "destructive",
      });
    }
  };

  const [selectedApp, setSelectedApp] = useState<AppPublic | null>(null);

  const handleAddToCompare = (app: AppPublic) => {
    const alreadyIn = compareApps.some((a) => a.id === app.id);
    if (!alreadyIn) {
      trackEvent(AnalyticsEvent.APP_COMPARE, {
        app_id: app.id,
        app_name: app.name,
        compare_count: compareApps.length + 1,
      });
    }
    addToCompareWithAPI(app);
  };

  const handleRemoveFromCompare = (appId: string) => {
    removeFromCompareWithAPI(appId);
  };

  const handleLogout = async () => {
    try {
      let res;
      if (user.userType === "administrator") {
        res = await AdminAuthAPI.logout();
      } else {
        res = await UserAuthAPI.logout();
      }
      if (res.success) {
        dispatch(logout());
        window.location.reload();
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message,
      });
    }
  };

  const gotoDetail = useCallback(
    (id: string) => {
      const app = listApp.find((a) => a.id === id);
      trackEvent(AnalyticsEvent.APP_VIEW, {
        app_id: id,
        app_name: app?.name,
        source: "home",
      });
      UserAppAPI.trackView(id).catch(() => {});
      navigate(`/app/${id}`);
    },
    [listApp]
  );

  const getListData = async (callbackGetListCategory?: boolean) => {
    try {
      // Fetch countries for the market filter dropdown (separate from paginated list)
      const countriesRes = await UserAppAPI.getCountries();
      const listCountries: string[] = countriesRes.data ?? [];

      if (callbackGetListCategory) {
        getListDataCategory([]);
      }

      const itemsFilterMarket: TItemMenuFilter[] = [
        { label: "All", value: "All" },
        ...Array.from(new Set(listCountries)).map((c) => ({ label: c, value: c })),
      ];

      setFilterMarket({
        ...filterMarket,
        items: itemsFilterMarket,
        value: ["All"],
      });
      setOptionsFilterMarket(itemsFilterMarket);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message ?? err.response?.data?.message,
        variant: "destructive",
      });
    }
  };

  const getListDataCategory = async (apps: AppPublic[]) => {
    try {
      setIsLoadingGetCategory(true);
      const res = await Promise.all([
        CategoryAPI.getAll(),
        SubcategoryAPI.getAll(),
      ]);
      const dataCategory: TCategoryRes[] = res[0]?.data ?? [];
      const dataSubCategory: TSubcategoryRes[] = res[1]?.data ?? [];
      const itemsFilterCategory: TItemMenuFilter[] = [
        {
          label: "All",
          value: "All",
        },
      ];
      const itemsFilterSubCategory: TItemMenuFilter[] = [
        {
          label: "All",
          value: "All",
        },
      ];
      dataCategory.map((d) => {
        const countApp = apps.filter(
          (app) => app?.category?._id === d?._id
        ).length;
        itemsFilterCategory.push({
          label: `${d.name} (${countApp})`,
          value: d._id,
        });
      });
      dataSubCategory.map((d) => {
        const countApp = apps.filter(
          (app) => app?.subcategory?._id === d?._id
        ).length;
        itemsFilterSubCategory.push({
          label: `${d.name} (${countApp})`,
          value: d._id,
        });
      });
      setCategories(dataCategory);
      setSubCategories(dataSubCategory);
      setFilterCategories({
        ...filterCategories,
        items: itemsFilterCategory,
        value: ["All"],
      });
      setFilterSubCategories({
        ...filterSubCategories,
        items: itemsFilterSubCategory,
        value: ["All"],
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || error.response?.data?.message,
        variant: "destructive",
      });
    } finally {
      setIsLoadingGetCategory(false);
    }
  };

  const handleChangeCategory = useCallback(
    (id: string) => {
      if (id === selectedCategory?._id) {
        setSelectedCategory(null);
      } else {
        if (id !== "All") {
          const temp = categories.find((d) => d._id === id);
          setSelectedCategory(temp);
        } else {
          setSelectedCategory(null);
        }
      }
    },
    [categories, selectedCategory]
  );

  const handleOpenAuthModal = useCallback(() => {
    if (user) return;
    setIsOpenAuth(true);
  }, [user]);

  const handleDownloadScreens = async () => {
    if (!isPro) {
      setDownloadBlocked(true);
      return;
    }
    try {
      setIsDownloading(true);

      // Download by category if selected, otherwise prompt user
      if (selectedCategory) {
        await ScreenAPI.download({ category: selectedCategory._id });
        toast({
          title: "Download Started",
          description: `Downloading screens from ${selectedCategory.name} category...`,
        });
      } else {
        toast({
          title: "Select a Category",
          description: "Please select a category first to download screens.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Download Failed",
        description: error.message || "Failed to download screens",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  // With server-side filtering, show all categories from the API
  const getListCategoryFiltered = useMemo(() => categories, [categories]);

  const handleChangeFilterSortBy = useCallback(
    (value: string) => {
      const newFilter: TMenuFilter = {
        ...filterSortBy,
        value: value === filterSortBy.value ? "" : value,
      };
      setFilterSortBy(newFilter);
      handleScrollTop();
    },
    [filterSortBy]
  );

  const handleChangeFilterCategories = useCallback(
    (value: string) => {
      const currentValues = Array.isArray(filterCategories.value)
        ? filterCategories.value
        : [];

      let newValue: string[];

      if (value === "All") {
        // Jika memilih "All", set hanya "All" atau toggle off jika sudah ada
        newValue = currentValues.includes("All") ? [] : ["All"];
      } else {
        // Jika memilih selain "All"
        if (currentValues.includes(value)) {
          // Jika value sudah ada, hapus value tersebut
          newValue = currentValues.filter((v) => v !== value);
        } else {
          // Jika value belum ada, tambahkan dan hapus "All" jika ada
          newValue = [...currentValues.filter((v) => v !== "All"), value];
        }
      }

      const newFilterCategories: TMenuFilter = {
        ...filterCategories,
        value: newValue,
      };

      // Update subcategories based on selected categories
      const categoryValuesFiltered = newValue.filter((v) => v !== "All");
      const newItemsFilterSubCategory: TItemMenuFilter[] = [
        {
          label: "All",
          value: "All",
        },
        ...subCategories
          .filter((d) =>
            categoryValuesFiltered.length === 0
              ? true
              : categoryValuesFiltered.includes(d.categoryId._id)
          )
          .map((d) => {
            const countApp = listApp.filter(
              (app) => app?.subcategory?._id === d._id
            ).length;
            return {
              label: `${d.name} (${countApp})`,
              value: d._id,
              countApp: countApp,
            };
          }),
      ];

      setFilterCategories(newFilterCategories);

      // Update subcategories filter
      const currentSubValues = Array.isArray(filterSubCategories.value)
        ? filterSubCategories.value
        : [];
      const validSubValues = currentSubValues.filter((subValue) =>
        newItemsFilterSubCategory.some((item) => item.value === subValue)
      );

      setFilterSubCategories({
        ...filterSubCategories,
        items: newItemsFilterSubCategory,
        value: validSubValues,
      });
      handleScrollTop();
    },
    [filterCategories, filterSubCategories, subCategories]
  );

  const handleChangeFilterSubCategories = useCallback(
    (value: string) => {
      const currentValues = Array.isArray(filterSubCategories.value)
        ? filterSubCategories.value
        : [];

      let newValue: string[];

      if (value === "All") {
        // Jika memilih "All", set hanya "All" atau toggle off jika sudah ada
        newValue = currentValues.includes("All") ? [] : ["All"];
      } else {
        // Jika memilih selain "All"
        if (currentValues.includes(value)) {
          // Jika value sudah ada, hapus value tersebut
          newValue = currentValues.filter((v) => v !== value);
        } else {
          // Jika value belum ada, tambahkan dan hapus "All" jika ada
          newValue = [...currentValues.filter((v) => v !== "All"), value];
        }
      }

      const newFilterSubCategories: TMenuFilter = {
        ...filterSubCategories,
        value: newValue,
      };
      setFilterMarket({
        ...filterMarket,
        value: ["All"],
      });
      setFilterSubCategories(newFilterSubCategories);
      handleScrollTop();
    },
    [filterSubCategories, filterMarket]
  );

  const handleChangeFilterMarket = useCallback(
    (value: string) => {
      const currentValues = Array.isArray(filterMarket.value)
        ? filterMarket.value
        : [];

      let newValue: string[];

      if (value === "All") {
        // Jika memilih "All", set hanya "All" atau toggle off jika sudah ada
        newValue = currentValues.includes("All") ? [] : ["All"];
      } else {
        // Jika memilih selain "All"
        if (currentValues.includes(value)) {
          // Jika value sudah ada, hapus value tersebut
          newValue = currentValues.filter((v) => v !== value);
        } else {
          // Jika value belum ada, tambahkan dan hapus "All" jika ada
          newValue = [...currentValues.filter((v) => v !== "All"), value];
        }
      }

      const newFilterMarket: TMenuFilter = {
        ...filterMarket,
        value: newValue,
      };
      setFilterMarket(newFilterMarket);
      handleScrollTop();
    },
    [filterMarket]
  );

  const handleScrollTop = useCallback(() => {
    appsContainerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [appsContainerRef]);

  const handleChangeSearch = useCallback((value: string) => {
    setSearchTerm(value);
    // handleScrollTop();
  }, []);

  const handleChangeSearchHeader = useCallback((value: string) => {
    setSearchTermHeader(value);
    if (value.trim()) {
      handleScrollTop();
    }
  }, [handleScrollTop]);

  const getOptionsCategoryItemFiltered: TItemMenuFilter[] = useMemo(() => {
    if (listApp.length === 0) return [];
    if (filterCategories.items.length === 0) return [];

    // Ambil semua category._id yang digunakan di listApp
    const usedCategoryIds = new Set(listApp.map((app) => app?.category?._id));

    // Filter filterCategories.items, keep "All" dan category yang digunakan
    // Recompute count dari listApp agar label selalu akurat
    return filterCategories.items
      .filter((item) => item.value === "All" || usedCategoryIds.has(item.value))
      .map((item) => {
        if (item.value === "All") return item;
        const countApp = listApp.filter(
          (app) => app?.category?._id === item.value
        ).length;
        const nameWithoutCount = item.label.replace(/\s*\(\d+\)$/, "");
        return {
          ...item,
          label: `${nameWithoutCount} (${countApp})`,
        };
      });
  }, [listApp, filterCategories.items]);

  const getOptionsSubCategoryItemFiltered: TItemMenuFilter[] = useMemo(() => {
    if (listApp.length === 0) return [];
    if (subCategories.length === 0) return [];

    const items: TItemMenuFilter[] = [];
    subCategories.map((d) => {
      const countApp = listApp.filter(
        (app) =>
          app?.subcategory?._id === d._id &&
          filterCategories.value.includes(app?.category?._id)
      ).length;
      if (countApp > 0) {
        items.push({
          label: `${d.name} (${countApp})`,
          value: d._id,
        });
      }
    });
    return items;
  }, [listApp, subCategories, filterCategories.value]);

  const getOptionsMarketItemFiltered: TItemMenuFilter[] = useMemo(() => {
    if (listApp.length === 0) return [];
    if (optionsFilterMarket.length === 0) return [];

    // Filter filterMarket.items, keep "All" dan category yang digunakan
    const allMarketListApp: string[] = [
      ...new Set(listApp.flatMap((d) => d.countries ?? [])),
    ];
    // const countApp = listApp.filter((app) =>
    //   app.countries.includes(value)
    // ).length;

    // const options = optionsFilterMarket.filter((f) => {})
    const items: TItemMenuFilter[] = [];

    optionsFilterMarket.forEach((d) => {
      const countApp = listApp.filter((app) => {
        let countriesFilter = app.countries?.includes(d.value);
        let subCategoriesFilter =
          filterSubCategories.value.includes("All") ||
          filterSubCategories.value.length === 0
            ? true
            : filterSubCategories.value.includes(app?.subcategory?._id);
        let categoriesFilter =
          filterCategories.value.includes("All") ||
          filterCategories.value.length === 0
            ? true
            : filterCategories.value.includes(app?.category?._id);
        return countriesFilter && categoriesFilter && subCategoriesFilter;
      });

      if (countApp.length > 0) {
        items.push({
          label: `${d.label} (${countApp.length})`,
          value: d.value,
        });
      }
    });
    return items;
  }, [
    listApp,
    optionsFilterMarket,
    filterCategories.value,
    filterSubCategories.value,
  ]);

  const callbackAuth = useCallback(() => {
    setFilterSortBy({
      ...filterSortBy,
      value: "featured",
    });
    setFilterCategories({
      ...filterCategories,
      value: ["All"],
    });
    setFilterSubCategories({
      ...filterSubCategories,
      value: ["All"],
    });
    setFilterMarket({
      ...filterMarket,
      value: ["All"],
    });
    getListData();
  }, [filterSortBy, filterCategories, filterSubCategories, filterMarket]);

  useEffect(() => {
    getListData(true);
    getTop10Apps();
  }, [user]);

  const getTop10Apps = async () => {
    try {
      setIsLoadingTop10(true);
      const res = await UserAppAPI.getTop10Month();
      const dataAdpt = adapterListAppBEToFEPublic(res.data ?? []);
      setTop10Apps(dataAdpt);
    } catch {
      // silently fail — Top10 is non-critical
    } finally {
      setIsLoadingTop10(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const isMobile = window.innerWidth <= 375;

      const shouldFixMenu =
        containerMainRef?.current?.getBoundingClientRect().top <= 85;
      setScrolledFilterMenu(shouldFixMenu);

      setScrolled(isMobile ? window.scrollY > 80 : window.scrollY > 80);
      setScrolledSearch(isMobile ? window.scrollY > 400 : window.scrollY > 680);
      setScrolledCategories(
        isMobile ? window.scrollY > 500 : window.scrollY > 680
      );
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track search event (debounced)
  useEffect(() => {
    if (!debouncedSearchTerm || !debouncedSearchTermHeader) return;
    trackEvent(AnalyticsEvent.APP_SEARCH, {
      search_term: `${debouncedSearchTerm} || ${debouncedSearchTermHeader}`,
      results_count: allFilteredApps.length,
    });
  }, [debouncedSearchTerm, debouncedSearchTermHeader]);


  // useEffect(() => {
  //   if (scrolledFilterMenu) {
  //     setSearchTermHeader(searchTerm);
  //   } else {
  //     setSearchTerm(searchTermHeader);
  //   }
  // }, [scrolledFilterMenu]);

  return {
    listApp,
    searchTerm,
    handleChangeSearch,
    selectedCategory,
    selectedCountries,
    setSelectedCountries,
    viewMode,
    setViewMode,
    showFilters,
    setShowFilters,
    selectedScreen,
    setSelectedScreen,
    showFavorites,
    setShowFavorites,
    scrolled,
    scrolledSearch,
    scrolledCategories,
    mobileMenuOpen,
    setMobileMenuOpen,
    isOpenAuth,
    setIsOpenAuth,
    isLoadingGetCategory,
    isLoadingGetApp,
    isDownloading,
    downloadBlocked,
    setDownloadBlocked,
    selectedApp,
    setSelectedApp,
    categories,
    user,
    compareApps,
    favoriteScreens,
    toggleFavorite,
    onCloseOpenAuth,
    filteredApps,
    allFilteredApps,
    loadMoreItems,
    hasMoreItems,
    getListCategoryFiltered,
    handleLike,
    handleAddToCompare,
    handleRemoveFromCompare,
    handleLogout,
    gotoDetail,
    handleChangeCategory,
    handleOpenAuthModal,
    handleDownloadScreens,
    filterCategories,
    filterSubCategories,
    filterSortBy,
    filterMarket,
    handleChangeFilterSortBy,
    handleChangeFilterCategories,
    handleChangeFilterSubCategories,
    handleChangeFilterMarket,
    containerMainRef,
    scrolledFilterMenu,
    getListData,
    appsContainerRef,
    getOptionsCategoryItemFiltered,
    callbackAuth,
    getOptionsSubCategoryItemFiltered,
    getOptionsMarketItemFiltered,
    top10Apps,
    isLoadingTop10,
    searchTermHeader,
    handleChangeSearchHeader,
  };
};

export default useController;

// DESC (terbaru dulu): B, A, C
// ASC (terlama dulu): C, A, B
const sortByDate = <T extends { createdAt: string }>(
  data: T[],
  order: "asc" | "desc" = "desc"
): T[] => {
  return data.sort((a, b) =>
    order === "desc"
      ? b.createdAt.localeCompare(a.createdAt)
      : a.createdAt.localeCompare(b.createdAt)
  );
};

// Sort by name alphabetically
// ASC (A-Z): A, B, C
// DESC (Z-A): Z, Y, X
const sortByName = <T extends { name: string }>(
  data: T[],
  order: "asc" | "desc" = "asc"
): T[] => {
  return data.sort((a, b) =>
    order === "asc"
      ? a.name.localeCompare(b.name)
      : b.name.localeCompare(a.name)
  );
};
