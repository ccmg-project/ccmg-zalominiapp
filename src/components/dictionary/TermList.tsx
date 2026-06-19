import { designSystem } from "@/constants/designSystem";
import { Box, Text } from "zmp-ui";
import { IDictionaryTerm } from "@/api/dictionaryApi";
import CustomButton from "@/components/common/ui/CustomButton";
import Loading from "@/components/common/ui/Loading";
import { TermCard } from "@/components/dictionary";
import { RiBookOpenLine } from "@remixicon/react";

interface TermListProps {
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
  displayedTerms: IDictionaryTerm[];
  bookmarkedIds: Set<string>;
  handleToggleBookmark: (id: string, e: React.MouseEvent) => void;
  setSelectedTerm: (term: IDictionaryTerm | null) => void;
  t: any;
}

export const TermList: React.FC<TermListProps> = ({
  loading,
  loadingMore,
  hasMore,
  loadMore,
  displayedTerms,
  bookmarkedIds,
  handleToggleBookmark,
  setSelectedTerm,
  t,
}: TermListProps) => {
  return (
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
                  {loadingMore ? t("common.loading") : t("common.viewMore")}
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
  );
};
