import { useState, useEffect, useMemo } from "react";
import { useAtom } from "jotai";
import {
  dictionaryModalAtom,
  dictionaryTermsAtom,
  dictionaryPageAtom,
  dictionaryTotalPagesAtom,
  dictionarySearchQueryAtom,
  dictionarySelectedLetterAtom,
  dictionaryShowOnlyBookmarksAtom,
} from "@/state/dictionaryState";
import { dictionaryApi } from "@/api/dictionaryApi";
import { storage, STORAGE_KEYS } from "@/utils/storage";
import { t } from "@/i18n";

// Xác định chữ cái bắt đầu để phân loại A-Z (loại bỏ các từ định danh điều khoản nếu có)
export const getFirstLetter = (termText: string): string => {
  const cleaned = termText
    .trim()
    .replace(
      /^(khoản\s+\d+|điều\s+\d+|điểm\s+[a-zđăâêôơư]|\d+)\s*[,.:;]?\s*/i,
      "",
    )
    .trim();
  if (!cleaned) return termText.trim().charAt(0).toUpperCase();
  const firstChar = cleaned.charAt(0).toUpperCase();
  return firstChar === "Đ" ? "Đ" : firstChar;
};

// Hook useDictionary để dùng chung cho trang từ điển và trình phân tích văn bản
export const useDictionary = (shouldFetchList = true) => {
  const [terms, setTerms] = useAtom(dictionaryTermsAtom);
  const [page, setPage] = useAtom(dictionaryPageAtom);
  const [totalPages, setTotalPages] = useAtom(dictionaryTotalPagesAtom);
  const [searchQuery, setSearchQuery] = useAtom(dictionarySearchQueryAtom);
  const [selectedLetter, setSelectedLetter] = useAtom(
    dictionarySelectedLetterAtom,
  );
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useAtom(
    dictionaryShowOnlyBookmarksAtom,
  );

  const [loading, setLoading] = useState(shouldFetchList && terms.length === 0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [selectedDict, setSelectedDict] = useAtom(dictionaryModalAtom);

  // Tải danh sách thuật ngữ từ API server theo trang hiện tại
  useEffect(() => {
    if (!shouldFetchList) return;

    // Nếu đã tải dữ liệu của trang hiện tại rồi thì không gọi API nữa
    if (terms.length > 0 && terms.length >= page * 20) {
      setLoading(false);
      return;
    }

    let active = true;
    const fetchTerms = async () => {
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const res = await dictionaryApi.getTerms(page, 20);
      if (active) {
        if (res && res.data) {
          setTerms((prev) => {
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
  }, [page, shouldFetchList]);

  // Đồng bộ danh sách terms, page, totalPages vào localStorage mỗi khi thay đổi
  useEffect(() => {
    if (!shouldFetchList || terms.length === 0) return;
    storage.setItem(STORAGE_KEYS.DICTIONARY_CACHE, { terms, page, totalPages });
  }, [terms, page, totalPages, shouldFetchList]);

  // Khôi phục danh sách bookmark từ local storage
  useEffect(() => {
    const saved = storage.getItem<string[]>(
      STORAGE_KEYS.BOOKMARKED_DICTIONARY_TERMS,
    );
    if (saved) {
      setBookmarkedIds(new Set(saved));
    }
  }, []);

  // Thay đổi trạng thái bookmark
  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      storage.setItem(
        STORAGE_KEYS.BOOKMARKED_DICTIONARY_TERMS,
        Array.from(next),
      );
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

  // Lọc nhanh danh sách chữ cái có chứa dữ liệu
  const activeLetters = useMemo(() => {
    if (!shouldFetchList) return [];
    const letters = terms.map((item) => getFirstLetter(item.term));
    return Array.from(new Set(letters)).sort((a, b) =>
      a.localeCompare(b, "vi"),
    );
  }, [terms, shouldFetchList]);

  // Bộ lọc danh sách thuật ngữ dựa trên từ khóa tìm kiếm và bookmark
  const filteredTerms = useMemo(() => {
    if (!shouldFetchList) return [];
    return terms.filter((item) => {
      const matchesSearch =
        item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.definition.toLowerCase().includes(searchQuery.toLowerCase());

      const termLetter = getFirstLetter(item.term);
      const matchesLetter = !selectedLetter || termLetter === selectedLetter;

      const matchesBookmark = !showOnlyBookmarks || bookmarkedIds.has(item._id);

      return matchesSearch && matchesLetter && matchesBookmark;
    });
  }, [
    terms,
    searchQuery,
    selectedLetter,
    showOnlyBookmarks,
    bookmarkedIds,
    shouldFetchList,
  ]);

  // Hàm tải thêm dữ liệu trang tiếp theo
  const loadMore = () => {
    if (page < totalPages && !loading && !loadingMore) {
      setPage((prev) => prev + 1);
    }
  };

  return {
    terms,
    loading,
    loadingMore,
    hasMore: page < totalPages,
    loadMore,
    searchQuery,
    setSearchQuery,
    selectedLetter,
    setSelectedLetter,
    bookmarkedIds,
    toggleBookmark,
    showOnlyBookmarks,
    setShowOnlyBookmarks,
    activeLetters,
    filteredTerms,
    selectedDict,
    setSelectedDict,
    showDetailTerm,
  };
};