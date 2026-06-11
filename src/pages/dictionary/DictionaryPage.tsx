import React, { useState } from "react";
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
import { useDictionary } from "@/hooks/useDictionary";
import { IDictionaryTerm } from "@/api/dictionaryApi";
import Loading from "@/components/common/ui/Loading";

interface TermCardProps {
  term: IDictionaryTerm;
  isBookmarked: boolean;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
  onClick: () => void;
}

// Thẻ hiển thị một thuật ngữ riêng biệt
const TermCard: React.FC<TermCardProps> = React.memo(
  ({ term, isBookmarked, onToggleBookmark, onClick }) => {
    return (
      <Box
        onClick={onClick}
        className="p-4 mb-3 rounded-2xl flex flex-col justify-between active:scale-[0.99] transition-all cursor-pointer"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          boxShadow: designSystem.elevation.sm,
          border: `1px solid ${designSystem.colors.brand.accent}40`,
        }}
      >
        <Box className="flex items-start justify-between mb-2">
          <Box className="flex-1 pr-2">
            <Text
              className="font-bold text-[16px] leading-snug"
              style={{ color: designSystem.colors.text.primary }}
            >
              {term.term}
            </Text>
          </Box>
          <Box
            onClick={(e) => onToggleBookmark(term._id, e)}
            className="p-1 -mr-1 rounded-full active:opacity-60 transition-opacity"
          >
            {isBookmarked ? (
              <RiBookmarkFill
                size={20}
                style={{ color: designSystem.colors.brand.star }}
              />
            ) : (
              <RiBookmarkLine
                size={20}
                style={{ color: designSystem.colors.gray[400] }}
              />
            )}
          </Box>
        </Box>

        <Text
          className="text-[13px] leading-relaxed line-clamp-2"
          style={{ color: designSystem.colors.text.secondary }}
        >
          {term.definition}
        </Text>
      </Box>
    );
  },
);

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
    selectedLetter,
    setSelectedLetter,
    bookmarkedIds,
    toggleBookmark,
    showOnlyBookmarks,
    setShowOnlyBookmarks,
    activeLetters,
    filteredTerms,
  } = useDictionary(true);

  const [selectedTerm, setSelectedTerm] = useState<IDictionaryTerm | null>(
    null,
  );

  // Xử lý sự kiện click toggle bookmark từ giao diện
  const handleToggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleBookmark(id);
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
      <Box className="px-4 pt-4 pb-3 bg-white">
        <Box
          className="flex items-center px-3 py-2 bg-gray-50 rounded-2xl border border-gray-100"
          style={{ height: "46px" }}
        >
          <RiSearchLine size={20} className="text-gray-400 mr-2 shrink-0" />
          <Input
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

      {/* Thanh chọn nhanh chữ cái A-Z */}
      <Box
        className="py-2.5 px-4 overflow-x-auto no-scrollbar flex gap-3 shrink-0"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          borderBottom: `1px solid ${designSystem.colors.gray[100]}`,
        }}
      >
        <Box
          onClick={() => setSelectedLetter("")}
          className="px-2.5 py-1 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
          style={{
            backgroundColor: !selectedLetter
              ? designSystem.colors.brand.blue
              : "transparent",
            color: !selectedLetter
              ? designSystem.colors.text.white
              : designSystem.colors.gray[400],
          }}
        >
          A-Z
        </Box>
        <Box
          onClick={() => setShowOnlyBookmarks(!showOnlyBookmarks)}
          className="w-6 h-6 flex items-center justify-center rounded-lg transition-all active:scale-95 cursor-pointer shrink-0"
          style={{
            backgroundColor: showOnlyBookmarks
              ? designSystem.colors.brand.blue
              : "transparent",
            color: showOnlyBookmarks
              ? designSystem.colors.text.white
              : designSystem.colors.gray[400],
          }}
        >
          {showOnlyBookmarks ? (
            <RiBookmarkFill size={18} />
          ) : (
            <RiBookmarkLine size={18} />
          )}
        </Box>
        {activeLetters.map((letter) => {
          const isSelected = selectedLetter === letter;
          return (
            <Box
              key={letter}
              onClick={() => setSelectedLetter(isSelected ? "" : letter)}
              className="w-6 h-6 flex items-center justify-center rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer shrink-0"
              style={{
                backgroundColor: isSelected
                  ? designSystem.colors.brand.blue
                  : "transparent",
                color: isSelected
                  ? designSystem.colors.text.white
                  : designSystem.colors.gray[400],
              }}
            >
              {letter}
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
        ) : filteredTerms.length > 0 ? (
          <>
            {filteredTerms.map((term) => (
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
                <Box
                  onClick={loadMore}
                  className="px-8 py-2.5 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all duration-300 hover:shadow active:scale-95"
                  style={{
                    backgroundColor: designSystem.colors.brand.blueLight,
                    color: designSystem.colors.brand.blue,
                  }}
                >
                  <span className="text-[14px] font-bold">
                    {loadingMore ? t("common.loading") : t("common.viewMore")}
                  </span>
                </Box>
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
