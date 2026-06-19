import { RiCloseLine, RiSearchLine } from "@remixicon/react";
import { useRef } from "react";
import { Box, Input } from "zmp-ui";

interface SearchBoxProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  t: any;
}

export const SearchBox: React.FC<SearchBoxProps> = ({
  searchQuery,
  setSearchQuery,
  t,
}) => {
  const inputRef = useRef<any>(null);

  return (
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
  );
};
