import React, { useState, useEffect } from "react";
import { Page } from "zmp-ui";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@/i18n";
import PageHeader from "@/components/common/ui/PageHeader";
import { designSystem } from "@/constants/designSystem";
import { useDictionary } from "@/hooks/useDictionary";
import { IDictionaryTerm } from "@/api/dictionaryApi";
import {
  SearchBox,
  QuickFilterBar,
  TermList,
  DefinationSheet,
} from "@/components/dictionary";

// Trang chính hiển thị danh mục thuật ngữ
const DictionaryPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const {
    loading,
    loadingMore,
    hasMore,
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
    addRecentSearch,
  } = useDictionary(true);
  
  const [selectedTerm, setSelectedTerm] = useState<IDictionaryTerm | null>(
    null,
  );

  // Debounce add recent search
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchQuery) addRecentSearch(searchQuery);
    }, 1500);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Xử lý sự kiện click toggle bookmark từ giao diện
  const handleToggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const termToToggle =
      displayedTerms.find((t) => t._id === id) || selectedTerm;
    if (termToToggle) {
      toggleBookmark(termToToggle);
    }
  };

  return (
    <Page
      className="flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Header */}
      <PageHeader
        title={t("dictionary.pageTitle")}
        onBackClick={() => navigate(-1)}
        backgroundColor="white"
        className="shadow-sm"
      />

      {/* Tìm kiếm */}
      <SearchBox
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        t={t}
      />

      {/* Thanh chọn nhanh */}
      <QuickFilterBar
        selectedKeyword={selectedKeyword}
        setSelectedKeyword={setSelectedKeyword}
        showOnlyBookmarks={showOnlyBookmarks}
        setShowOnlyBookmarks={setShowOnlyBookmarks}
        t={t}
      />

      {/* Danh sách thẻ từ điển */}
      <TermList
        loading={loading}
        loadingMore={loadingMore}
        hasMore={hasMore}
        loadMore={loadMore}
        displayedTerms={displayedTerms}
        bookmarkedIds={bookmarkedIds}
        handleToggleBookmark={handleToggleBookmark}
        setSelectedTerm={setSelectedTerm}
        t={t}
      />

      {/* Bottom Sheet xem chi tiết giải nghĩa */}
      <DefinationSheet
        selectedTerm={selectedTerm}
        setSelectedTerm={setSelectedTerm}
        handleToggleBookmark={handleToggleBookmark}
        bookmarkedIds={bookmarkedIds}
      />
    </Page>
  );
};

export default DictionaryPage;
