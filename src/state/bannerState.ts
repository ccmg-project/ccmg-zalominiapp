import { atomWithStorage } from "jotai/utils";
import { Banner } from "@/types/Banner";

// Atom lưu trữ danh sách banners
export const bannersAtom = atomWithStorage<Banner[]>("app_banners_cache", []);
