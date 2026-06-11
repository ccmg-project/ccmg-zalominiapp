import { atom } from "jotai";
import type { DictSelection } from "@/components/common/modals/DictionaryModal";
import { IDictionaryTerm } from "@/api/dictionaryApi";

// Atom lưu trữ trạng thái hiển thị modal chi tiết từ điển
export const dictionaryModalAtom = atom<DictSelection | null>(null);

// Atoms lưu trữ trạng thái danh sách và phân trang từ điển
export const dictionaryTermsAtom = atom<IDictionaryTerm[]>([]);
export const dictionaryPageAtom = atom<number>(1);
export const dictionaryTotalPagesAtom = atom<number>(1);

// Atoms lưu trữ trạng thái bộ lọc từ điển
export const dictionarySearchQueryAtom = atom<string>("");
export const dictionarySelectedLetterAtom = atom<string>("");
export const dictionaryShowOnlyBookmarksAtom = atom<boolean>(false);
