import { Box } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { ZoomableImage } from "../common";
import { BANNERIMAGES } from "@/mock/data";

interface BannerExamImageProps {
  bannerUrl: string;
  exam: any;
  bannerLoaded: boolean;
  setBannerLoaded: (bannerLoaded: boolean) => void;
}

export const BannerExamImage: React.FC<BannerExamImageProps> = ({
  bannerUrl,
  exam,
  bannerLoaded,
  setBannerLoaded,
}) => {
  return (
    <Box className="px-4 my-4">
      <Box
        className="w-full aspect-video h-auto rounded-[20px] flex items-center justify-center relative overflow-hidden shadow-lg shadow-gray-200"
        style={{
          background: `linear-gradient(135deg, ${designSystem.colors.brand.info.blue.bg} 0%, ${designSystem.colors.background.secondary} 100%)`,
        }}
      >
        {/* Skeleton/Placeholder */}
        {!bannerLoaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 animate-pulse" />
        )}

        <ZoomableImage
          src={bannerUrl || BANNERIMAGES[0]}
          alt={exam?.name || "Exam Banner"}
          className={`w-full h-full object-cover transition-opacity duration-700 ${
            bannerLoaded ? "opacity-100" : "opacity-0"
          }`}
          onLoad={() => setBannerLoaded(true)}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: `${designSystem.colors.brand.info.blue.icon}0D`,
          }}
        />
      </Box>
    </Box>
  );
};
