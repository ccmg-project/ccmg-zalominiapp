import React, { useState, useEffect, useMemo } from "react";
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
import { storage, STORAGE_KEYS } from "@/utils/storage";

// Khai báo cấu trúc dữ liệu cho thuật ngữ (Đúng cấu trúc thực tế của DB)
interface IDictionaryTerm {
  _id: string;
  term: string;
  definition: string;
  autoAnnotateEnabled?: boolean;
}

// Danh sách dữ liệu mẫu từ điển đồng bộ với cấu trúc thực tế của DB
const MOCK_DICTIONARY_TERMS: IDictionaryTerm[] = [
  {
    _id: "69cbe47f270e52308bd7c2f6",
    term: "khoản 1 Điều 25 Luật Kinh doanh bất động sản 2023",
    definition:
      "Điều 25. Thanh toán trong mua bán, thuê mua nhà ở, công trình xây dựng hình thành trong tương lai\n1) Việc thanh toán trong mua bán nhà ở, công trình xây dựng, phần diện tích sàn xây dựng trong công trình xây dựng hình thành trong tương lai được thực hiện nhiều lần, lần đầu không quá 30% giá trị hợp đồng bao gồm cả tiền đặt cọc, những lần tiếp theo phải phù hợp với tiến độ xây dựng nhưng tổng số không quá 70% giá trị hợp đồng khi chưa bàn giao nhà ở, công trình xây dựng, phần diện tích sàn xây dựng trong công trình xây dựng cho bên mua; trường hợp bên bán là tổ chức kinh tế có vốn đầu tư nước ngoài quy định tại khoản 4 Điều 10 của Luật này thì tổng số không quá 50% giá trị hợp đồng.",
    autoAnnotateEnabled: true,
  },
  {
    _id: "69cbe47f270e52308bd7c2f7",
    term: "Điều 5 Luật Đất đai 2024",
    definition:
      "Người sử dụng đất\nNgười sử dụng đất được Nhà nước giao đất, cho thuê đất, công nhận quyền sử dụng đất, đang sử dụng đất ổn định, nhận chuyển quyền sử dụng đất bao gồm: tổ chức trong nước; cá nhân trong nước; hộ gia đình sử dụng đất; cộng đồng dân cư; tổ chức tôn giáo; tổ chức tôn giáo trực thuộc; người gốc Việt Nam định cư ở nước ngoài; tổ chức kinh tế có vốn đầu tư nước ngoài.",
    autoAnnotateEnabled: true,
  },
  {
    _id: "69cbe47f270e52308bd7c2f8",
    term: "khoản 2 Điều 9 Luật Nhà ở 2023",
    definition:
      "Điều 9. Công nhận quyền sở hữu nhà ở\n2) Tổ chức, cá nhân nước ngoài được sở hữu nhà ở tại Việt Nam thông qua các hình thức sau đây:\na) Đầu tư xây dựng nhà ở theo dự án tại Việt Nam theo quy định của Luật này và quy định khác của pháp luật có liên quan;\nb) Mua, thuê mua, nhận tặng cho, nhận thừa kế nhà ở thương mại bao gồm căn hộ chung cư và nhà ở riêng lẻ trong dự án đầu tư xây dựng nhà ở thương mại, trừ khu vực cần bảo đảm quốc phòng, an ninh theo quy định của Chính phủ.",
    autoAnnotateEnabled: true,
  },
  {
    _id: "69cbe47f270e52308bd7c2f9",
    term: "Điều 317 Bộ luật Dân sự 2015",
    definition:
      "Điều 317. Thế chấp tài sản\n1. Thế chấp tài sản là việc một bên (sau đây gọi là bên thế chấp) dùng tài sản thuộc sở hữu của mình để bảo đảm thực hiện nghĩa vụ và không giao tài sản đó cho bên kia (sau đây gọi là bên nhận thế chấp).\n2. Tài sản thế chấp do bên thế chấp giữ. Các bên có thể thỏa thuận giao cho người thứ ba giữ tài sản thế chấp.",
    autoAnnotateEnabled: true,
  },
  {
    _id: "69cbe47f270e52308bd7c3f0",
    term: "Chỉ giới đường đỏ",
    definition:
      "Đường ranh giới được xác định trên bản đồ quy hoạch và thực địa để phân định ranh giới giữa phần đất được xây dựng công trình và phần đất dành cho đường giao thông hoặc công trình hạ tầng kỹ thuật, không gian công cộng khác.",
    autoAnnotateEnabled: true,
  },
  {
    _id: "69cbe47f270e52308bd7c3f1",
    term: "Chỉ giới xây dựng",
    definition:
      "Đường giới hạn cho phép xây dựng công trình chính trên thửa đất.",
    autoAnnotateEnabled: true,
  },
  {
    _id: "69cbe47f270e52308bd7c3f2",
    term: "Lãi suất thả nổi",
    definition:
      "Lãi suất cho vay được điều chỉnh định kỳ theo biến động của thị trường tài chính, thường dựa trên biên độ cộng với lãi suất cơ sở tham chiếu.",
    autoAnnotateEnabled: true,
  },
];

// Danh sách bảng chữ cái để lọc nhanh
const ALPHABET_LIST = [
  "A",
  "B",
  "C",
  "D",
  "Đ",
  "G",
  "H",
  "K",
  "L",
  "M",
  "N",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "V",
  "X",
];

// Xác định chữ cái bắt đầu để phân loại A-Z (loại bỏ các từ định danh điều khoản nếu có)
const getFirstLetter = (termText: string): string => {
  const cleaned = termText
    .trim()
    .replace(/^(khoản\s+\d+|điều\s+\d+|điểm\s+[a-z]|\d+)\s*/i, "")
    .trim();
  if (!cleaned) return termText.trim().charAt(0).toUpperCase();
  const firstChar = cleaned.charAt(0).toUpperCase();
  return firstChar === "Đ" ? "Đ" : firstChar;
};

// Component hiển thị từng thẻ thuật ngữ
interface TermCardProps {
  term: IDictionaryTerm;
  isBookmarked: boolean;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
  onClick: () => void;
}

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

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLetter, setSelectedLetter] = useState<string>("");
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [selectedTerm, setSelectedTerm] = useState<IDictionaryTerm | null>(
    null,
  );
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useState(false);

  // Tải danh sách thuật ngữ đã bookmark từ bộ nhớ lưu trữ khi mount
  useEffect(() => {
    const saved = storage.getItem<string[]>(
      STORAGE_KEYS.BOOKMARKED_DICTIONARY_TERMS,
    );
    if (saved) {
      setBookmarkedIds(new Set(saved));
    }
  }, []);

  // Lưu trạng thái bookmark khi thay đổi
  const handleToggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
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

  // Hàm lọc thuật ngữ dựa trên truy vấn tìm kiếm, chữ cái bắt đầu và bookmark
  const filteredTerms = useMemo(() => {
    return MOCK_DICTIONARY_TERMS.filter((item) => {
      // Lọc theo tìm kiếm
      const matchesSearch =
        item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.definition.toLowerCase().includes(searchQuery.toLowerCase());

      // Lọc theo chữ cái bắt đầu
      const termLetter = getFirstLetter(item.term);
      const matchesLetter = !selectedLetter || termLetter === selectedLetter;

      // Lọc theo bookmark
      const matchesBookmark = !showOnlyBookmarks || bookmarkedIds.has(item._id);

      return matchesSearch && matchesLetter && matchesBookmark;
    });
  }, [searchQuery, selectedLetter, showOnlyBookmarks, bookmarkedIds]);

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
        right={
          <Box
            onClick={() => setShowOnlyBookmarks(!showOnlyBookmarks)}
            className="p-2 cursor-pointer rounded-full active:bg-gray-100 transition-colors"
          >
            {showOnlyBookmarks ? (
              <RiBookmarkFill
                size={24}
                className="text-yellow-500 animate-pulse"
              />
            ) : (
              <RiBookmarkLine size={24} className="text-gray-500" />
            )}
          </Box>
        }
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
          className="px-2.5 py-1 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
          style={{
            backgroundColor: !selectedLetter
              ? designSystem.colors.gray[200]
              : "transparent",
            color: !selectedLetter
              ? designSystem.colors.text.primary
              : designSystem.colors.gray[400],
          }}
        >
          A-Z
        </Box>
        {ALPHABET_LIST.map((letter) => {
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
        {filteredTerms.length > 0 ? (
          filteredTerms.map((term) => (
            <TermCard
              key={term._id}
              term={term}
              isBookmarked={bookmarkedIds.has(term._id)}
              onToggleBookmark={handleToggleBookmark}
              onClick={() => setSelectedTerm(term)}
            />
          ))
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
              Không tìm thấy kết quả
            </Text>
            <Text
              className="text-sm max-w-[250px]"
              style={{ color: designSystem.colors.text.muted }}
            >
              Vui lòng thay đổi từ khóa tìm kiếm hoặc nhãn bộ lọc và thử lại.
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
