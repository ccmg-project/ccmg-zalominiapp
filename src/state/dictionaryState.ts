import { atom } from "jotai";
import type { DictSelection } from "@/components/common/DictionaryModal";

export const dictionaryModalAtom = atom<DictSelection | null>(null);
