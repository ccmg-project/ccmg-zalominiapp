import React, { useState, useRef, useEffect } from "react";
import { Page, Box, Text, Input, Sheet } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import {
  RiSearchLine,
  RiBookmarkLine,
  RiBookmarkFill,
  RiBookOpenLine,
  RiCloseLine,
} from "@remixicon/react";

import { useTranslation } from "@/i18n";
import PageHeader from "@/components/common/ui/PageHeader";
import { designSystem } from "@/constants/designSystem";
import { useDictionary, HOT_KEYWORDS } from "@/hooks/useDictionary";
import { IDictionaryTerm } from "@/api/dictionaryApi";
import { TermCard } from "@/components/dictionary/TermCard";
import Loading from "@/components/common/ui/Loading";
import CustomButton from "@/components/common/ui/CustomButton";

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
  const inputRef = useRef<any>(null);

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
    const termToToggle = displayedTerms.find(t => t._id === id) || selectedTerm;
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
      <Box className="px-4 pt-4 pb-3 bg-white relative">
        <Box
          className="flex items-center px-3 py-2 bg-gray-50 rounded-2xl border border-gray-100"
          style={{ height: "46px" }}
        >
          <RiSearchLine size={20} className="text-gray-400 mr-2 shrink-0" />
          <Input
            ref={inputRef}
            placeholder={t("dictionary.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="!border-none !bg-transparent p-0 w-full focus:outline-none text-sm text-[#202244]"
          />
          {searchQuery && (
            <Box
              onClick={() => setSearchQuery("")}
              className="p-1 rounded-full bg-gray-200 active:bg-gray-300 transition-colors cursor-pointer shrink-0"
            >
              <RiCloseLine size={14} className="text-gray-600" />
            </Box>
          )}
        </Box>
        
      </Box>

      {/* Thanh chọn nhanh */}
      <Box
        className="py-2.5 px-4 overflow-x-auto no-scrollbar flex gap-3 shrink-0"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          borderBottom: `1px solid ${designSystem.colors.gray[100]}`,
        }}
      >
        <Box
          onClick={() => setSelectedKeyword("")}
          className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
          style={{
            backgroundColor: !selectedKeyword
              ? designSystem.colors.brand.blue
              : designSystem.colors.gray[100],
            color: !selectedKeyword
              ? designSystem.colors.text.white
              : designSystem.colors.text.primary,
          }}
        >
          {t("common.all")}
        </Box>
        <Box
          onClick={() => setShowOnlyBookmarks(!showOnlyBookmarks)}
          className="px-3 py-1.5 flex items-center justify-center gap-1 rounded-full text-xs font-semibold transition-all active:scale-95 cursor-pointer shrink-0"
          style={{
            backgroundColor: showOnlyBookmarks
              ? designSystem.colors.brand.blue
              : designSystem.colors.gray[100],
            color: showOnlyBookmarks
              ? designSystem.colors.text.white
              : designSystem.colors.text.primary,
          }}
        >
          {showOnlyBookmarks ? (
            <RiBookmarkFill size={14} />
          ) : (
            <RiBookmarkLine size={14} />
          )}
          <span>Đã lưu</span>
        </Box>
        {HOT_KEYWORDS.map((keyword) => {
          const isSelected = selectedKeyword === keyword;
          return (
            <Box
              key={keyword}
              onClick={() => setSelectedKeyword(isSelected ? "" : keyword)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              style={{
                backgroundColor: isSelected
                  ? designSystem.colors.brand.blue
                  : designSystem.colors.gray[100],
                color: isSelected
                  ? designSystem.colors.text.white
                  : designSystem.colors.text.primary,
              }}
            >
              {keyword}
            </Box>
          );
        })}
      </Box>

      {/* Danh sách thẻ từ điển */}
      <Box className="flex-1 overflow-y-auto px-4 pt-3 pb-24 no-scrollbar">
        {loading ? (
          <Box className="flex items-center justify-center py-20">
            <Loading />
          </Box>
        ) : displayedTerms.length > 0 ? (
          <>
            {displayedTerms.map((term) => (
              <TermCard
                key={term._id}
                term={term}
                isBookmarked={bookmarkedIds.has(term._id)}
                onToggleBookmark={handleToggleBookmark}
                onClick={() => setSelectedTerm(term)}
              />
            ))}
            {hasMore && (
              <Box className="flex justify-center pt-4 pb-8">
                <CustomButton
                  onClick={loadMore}
                  label=""
                  loading={loadingMore}
                  className="!w-auto !h-auto px-8 py-2.5 !bg-white border border-gray-100 shadow hover:shadow-md transition-all"
                  style={{
                    color: designSystem.colors.brand.blue,
                  }}
                >
                  <span className="text-[14px] font-bold">
                    {loadingMore ? "Đang tải..." : t("common.viewMore")}
                  </span>
                </CustomButton>
              </Box>
            )}
          </>
        ) : (
          <Box className="flex flex-col items-center justify-center py-20 text-center">
            <Box
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
              style={{ backgroundColor: designSystem.colors.brand.blueLight }}
            >
              <RiBookOpenLine
                size={32}
                style={{ color: designSystem.colors.brand.secondary }}
              />
            </Box>
            <Text
              className="font-bold text-[16px] mb-1"
              style={{ color: designSystem.colors.text.primary }}
            >
              {t("dictionary.noResultsTitle")}
            </Text>
            <Text
              className="text-sm max-w-[250px]"
              style={{ color: designSystem.colors.text.muted }}
            >
              {t("dictionary.noResultsDesc")}
            </Text>
          </Box>
        )}
      </Box>

      {/* Bottom Sheet xem chi tiết giải nghĩa */}
      <Sheet
        visible={!!selectedTerm}
        onClose={() => setSelectedTerm(null)}
        mask
        handler
        swipeToClose
        height="auto"
      >
        {selectedTerm && (
          <Box className="p-5 pb-12 flex flex-col max-h-[80vh] overflow-y-auto">
            {/* Header của Sheet */}
            <Box
              className="flex items-center justify-end pb-3 mb-4"
              style={{
                borderBottom: `1px solid ${designSystem.colors.gray[100]}`,
              }}
            >
              <Box
                onClick={(e) => handleToggleBookmark(selectedTerm._id, e)}
                className="p-1 rounded-full active:opacity-60 cursor-pointer"
              >
                {bookmarkedIds.has(selectedTerm._id) ? (
                  <RiBookmarkFill
                    size={22}
                    style={{ color: designSystem.colors.brand.star }}
                  />
                ) : (
                  <RiBookmarkLine
                    size={22}
                    style={{ color: designSystem.colors.gray[500] }}
                  />
                )}
              </Box>
            </Box>

            {/* Thuật ngữ */}
            <Text.Title
              className="font-extrabold text-[22px] mb-3 leading-tight"
              style={{ color: designSystem.colors.text.primary }}
            >
              {selectedTerm.term}
            </Text.Title>

            {/* Định nghĩa */}
            <Box
              className="p-4 rounded-2xl mb-2"
              style={{
                backgroundColor: designSystem.colors.brand.background,
                border: `1px solid ${designSystem.colors.brand.accent}60`,
              }}
            >
              <Text
                className="text-[15px] leading-relaxed whitespace-pre-line"
                style={{ color: designSystem.colors.text.secondary }}
              >
                {selectedTerm.definition}
              </Text>
            </Box>
          </Box>
        )}
      </Sheet>
    </Page>
  );
};

export default DictionaryPage;
