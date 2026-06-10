import { useAtomValue } from "jotai";

import { scrollStateAtom } from "@/state/scrollState";
import { designSystem } from "@/constants/designSystem";
import CustomButton from "@/components/common/ui/CustomButton";
import { RiArrowUpLine } from "@remixicon/react";

/**
 * Global Floating Action Button for scrolling to top
 */
export const ScrollTopFAB = () => {
  const { isVisible, scrollToTop } = useAtomValue(scrollStateAtom);

  return (
    <>
      <CustomButton
        label=""
        onClick={scrollToTop}
        className={`fixed bottom-24 right-6 !w-12 !h-12 !min-w-[48px] !p-0 rounded-full shadow-lg active:scale-95 transition-all duration-500 z-50 ${
          isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-10 pointer-events-none"
        }`}
        style={{
          backgroundColor: designSystem.colors.bottomNav.selectedIcon,
          color: designSystem.colors.brand.background,
        }}
        icon={
          <div className="animate-bounce-subtle flex items-center justify-center">
            <RiArrowUpLine size={24} />
          </div>
        }
      />

      <style>{`
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .animate-bounce-subtle {
          animation: bounce-subtle 2s infinite ease-in-out;
        }
      `}</style>
    </>
  );
};
