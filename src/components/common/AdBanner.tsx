import React, { useEffect, useState } from "react";
import { Box, Text } from "zmp-ui";
import { adService } from "@/services/AdService";

interface AdBannerProps {
  type:
    | "ZMA_Middle"
    | "ZMA_Bottom"
    | "ZMA_Masthead"
    | "ZMA_Fullscreen"
    | "ZMA_Reward";
  className?: string;
}

/**
 * AdBanner Component
 * Automates the loading and display of Zalo Banner Ads.
 */
export const AdBanner: React.FC<AdBannerProps> = ({ type, className = "" }) => {
  const [hasAd, setHasAd] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const loadBanner = async () => {
      // Clean up previous slot if exists to avoid "duplicated slot" error
      // @ts-ignore
      if (typeof AdtimaZMA !== "undefined" && AdtimaZMA.destroy) {
        try {
          // @ts-ignore
          AdtimaZMA.destroy(type);
          console.log(`🧹 AdBanner: Destroyed slot ${type}`);
        } catch (e) {
          console.warn(`⚠️ AdBanner: Failed to destroy slot ${type}`, e);
        }
      }

      try {
        const success = await adService.load([type]);
        setHasAd(success);
        if (!success) setLoadError(true);
      } catch (error) {
        console.error(`❌ AdBanner: Error loading ${type}`, error);
        setLoadError(true);
      }
    };

    loadBanner();

    // Cleanup on unmount
    return () => {
      // @ts-ignore
      if (typeof AdtimaZMA !== "undefined" && AdtimaZMA.destroy) {
        // @ts-ignore
        AdtimaZMA.destroy(type);
      }
    };
  }, [type]);

  // If there's an error and we aren't showing the ad, don't render anything to save space
  if (loadError && !hasAd) {
    return null;
  }

  return (
    <Box className={`my-4 ${className}`}>
      {/* The ID where Zalo SDK will inject the ad content */}
      <div
        id={type}
        className="mx-auto overflow-hidden rounded-xl shadow-sm"
        style={{
          minHeight: hasAd ? "100px" : "0px",
        }}
      >
        {!hasAd && !loadError && (
          <Box className="flex items-center justify-center p-8 animate-pulse">
            <Text size="xSmall" className="text-gray-400 italic">
              Loading advertisement...
            </Text>
          </Box>
        )}
      </div>
    </Box>
  );
};
