import { useState, useEffect, useMemo } from "react";
import { useAtom } from "jotai";
import {
  dictionaryModalAtom,
  dictionaryTermsAtom,
  dictionaryPageAtom,
  dictionaryTotalPagesAtom,
  dictionarySearchQueryAtom,
  dictionarySelectedKeywordAtom,
  dictionaryShowOnlyBookmarksAtom,
  dictionaryRecentSearchesAtom,
} from "@/state/dictionaryState";
import { dictionaryApi, IDictionaryTerm } from "@/api/dictionaryApi";
import { storage, STORAGE_KEYS } from "@/utils/storage";
import { t } from "@/i18n";

export const HOT_KEYWORDS = [
  "Đất đai",
  "Nhà ở",
  "Hợp đồng",
  "Chủ đầu tư",
  "Thuế",
  "Dự án",
];

// Hook useDictionary để dùng chung cho trang từ điển và trình phân tích văn bản
export const useDictionary = (shouldFetchList = true) => {
  const [terms, setTerms] = useAtom(dictionaryTermsAtom);
  const [page, setPage] = useAtom(dictionaryPageAtom);
  const [totalPages, setTotalPages] = useAtom(dictionaryTotalPagesAtom);
  const [searchQuery, setSearchQuery] = useAtom(dictionarySearchQueryAtom);
  const [selectedKeyword, setSelectedKeyword] = useAtom(
    dictionarySelectedKeywordAtom,
  );
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useAtom(
    dictionaryShowOnlyBookmarksAtom,
  );
  const [recentSearches, setRecentSearches] = useAtom(
    dictionaryRecentSearchesAtom,
  );

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [loading, setLoading] = useState(shouldFetchList && terms.length === 0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [bookmarkedTerms, setBookmarkedTerms] = useState<IDictionaryTerm[]>([]);
  const [selectedDict, setSelectedDict] = useAtom(dictionaryModalAtom);

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedKeyword]);

  // Fetch dữ liệu từ API Server (Server-side Pagination)
  useEffect(() => {
    if (!shouldFetchList) return;

    let active = true;
    const fetchTerms = async () => {
      if (page === 1) setLoading(true);
      else setLoadingMore(true);

      // Ưu tiên selectedKeyword (Tag), nếu không có thì dùng text search
      const keywordToSearch = selectedKeyword || debouncedSearch;

      const res = await dictionaryApi.getTerms(page, 20, keywordToSearch);
      if (active) {
        if (res && res.data) {
          setTerms((prev) => {
            if (page === 1) return res.data;
            const prevIds = new Set(prev.map((t) => t._id));
            const newTerms = res.data.filter((t) => !prevIds.has(t._id));
            return [...prev, ...newTerms];
          });
          if (res.pagination) {
            setTotalPages(res.pagination.totalPages || 1);
          }
        }
        setLoading(false);
        setLoadingMore(false);
      }
    };
    fetchTerms();
    return () => {
      active = false;
    };
  }, [page, debouncedSearch, selectedKeyword, shouldFetchList]);

  // Đồng bộ danh sách terms vào localStorage mỗi khi thay đổi
  useEffect(() => {
    if (!shouldFetchList || terms.length === 0) return;
    storage.setItem(STORAGE_KEYS.DICTIONARY_CACHE, { terms, page, totalPages });
  }, [terms, page, totalPages, shouldFetchList]);

  // Khôi phục danh sách bookmark (full object) từ local storage
  useEffect(() => {
    const saved = storage.getItem<IDictionaryTerm[]>(
      STORAGE_KEYS.DICTIONARY_BOOKMARKS,
    );
    if (saved && Array.isArray(saved)) {
      setBookmarkedTerms(saved);
    }
  }, []);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarkedTerms.map((t) => t._id)),
    [bookmarkedTerms]
  );

  // Thay đổi trạng thái bookmark
  const toggleBookmark = (term: IDictionaryTerm) => {
    setBookmarkedTerms((prev) => {
      const isBookmarked = prev.some((t) => t._id === term._id);
      let next: IDictionaryTerm[];
      if (isBookmarked) {
        next = prev.filter((t) => t._id !== term._id);
      } else {
        next = [term, ...prev];
      }
      storage.setItem(STORAGE_KEYS.DICTIONARY_BOOKMARKS, next);
      return next;
    });
  };

  // Hiển thị chi tiết một thuật ngữ lên Bottom Sheet / Modal
  const showDetailTerm = async (id: string, fallbackTerm: string) => {
    setSelectedDict({
      term: fallbackTerm,
      definition: t("common.loading"),
    });

    const data = await dictionaryApi.getTermById(id);
    if (data) {
      setSelectedDict({
        term: data.term,
        definition: data.definition,
      });
    } else {
      setSelectedDict({
        term: fallbackTerm,
        definition: t("dictionary.notFound"),
      });
    }
  };

  // Cắt mảng hiển thị (Mảng từ backend HOẶC mảng bookmark local)
  const displayedTerms = useMemo(() => {
    if (!shouldFetchList) return [];
    
    // Nếu đang ở tab Bookmark, lọc trên danh sách Bookmark Local
    if (showOnlyBookmarks) {
      return bookmarkedTerms.filter((item) => {
        const q = debouncedSearch.toLowerCase().trim();
        const matchesSearch = !q || item.term.toLowerCase().includes(q) || item.definition.toLowerCase().includes(q);
        const kw = selectedKeyword ? selectedKeyword.toLowerCase() : "";
        const matchesKeyword = !kw || item.term.toLowerCase().includes(kw) || item.definition.toLowerCase().includes(kw);
        return matchesSearch && matchesKeyword;
      });
    }

    return terms;
  }, [terms, bookmarkedTerms, showOnlyBookmarks, debouncedSearch, selectedKeyword, shouldFetchList]);

  // Hàm tải thêm dữ liệu trang tiếp theo
  const loadMore = () => {
    if (page < totalPages && !loading && !loadingMore) {
      setPage((prev) => prev + 1);
    }
  };

  // Hàm thêm lịch sử tìm kiếm
  const addRecentSearch = (keyword: string) => {
    const k = keyword.trim();
    if (!k) return;
    setRecentSearches((prev) => {
      const next = [k, ...prev.filter((i) => i !== k)].slice(0, 5);
      storage.setItem(STORAGE_KEYS.DICTIONARY_RECENT_SEARCHES, next);
      return next;
    });
  };

  return {
    terms,
    loading,
    loadingMore,
    hasMore: showOnlyBookmarks ? false : page < totalPages,
    loadMore,
    searchQuery,
    setSearchQuery,
    selectedKeyword,
    setSelectedKeyword,
    bookmarkedIds,
    toggleBookmark,
    showOnlyBookmarks,
    setShowOnlyBookmarks,
    displayedTerms,
    recentSearches,
    addRecentSearch,
    selectedDict,
    setSelectedDict,
    showDetailTerm,
  };
};
