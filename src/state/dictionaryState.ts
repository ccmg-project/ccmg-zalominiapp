import { atom } from "jotai";
import { IDictionaryTerm } from "@/api/dictionaryApi";
import { storage, STORAGE_KEYS } from "@/utils/storage";

// Định nghĩa giao diện cho thông tin thuật ngữ được chọn
export interface DictSelection {
  term: string;
  definition: string;
}

// Kiểu dữ liệu bộ đệm từ điển
interface DictionaryCache {
  terms: IDictionaryTerm[];
  page: number;
  totalPages: number;
}

// Hàm phụ trợ lấy dữ liệu cache ban đầu
const getInitialCache = (): DictionaryCache => {
  try {
    const cache = storage.getItem<DictionaryCache>(
      STORAGE_KEYS.DICTIONARY_CACHE,
    );
    if (cache && Array.isArray(cache.terms) && cache.terms.length > 0) {
      return cache;
    }
  } catch (e) {
    console.error("Lỗi khi đọc initial dictionary cache:", e);
  }
  return { terms: [], page: 1, totalPages: 1 };
};

const initialCache = getInitialCache();

// Atom lưu trữ trạng thái hiển thị modal chi tiết từ điển
export const dictionaryModalAtom = atom<DictSelection | null>(null);

// Atom lưu trữ trạng thái danh sách và phân trang từ điển (khởi tạo từ cache)
export const dictionaryTermsAtom = atom<IDictionaryTerm[]>(initialCache.terms);
export const dictionaryPageAtom = atom<number>(initialCache.page);
export const dictionaryTotalPagesAtom = atom<number>(initialCache.totalPages);

// Atoms lưu trữ trạng thái bộ lọc từ điển
export const dictionarySearchQueryAtom = atom<string>("");
export const dictionarySelectedKeywordAtom = atom<string>("");
export const dictionaryShowOnlyBookmarksAtom = atom<boolean>(false);

// Atom lưu trữ danh sách tìm kiếm gần đây
const getInitialRecentSearches = (): string[] => {
  try {
    const saved = storage.getItem<string[]>("ccmg_recent_searches");
    if (saved && Array.isArray(saved)) return saved;
  } catch (e) {
    // ignore
  }
  return [];
};
export const dictionaryRecentSearchesAtom = atom<string[]>(getInitialRecentSearches());
