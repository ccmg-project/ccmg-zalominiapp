import React, { CSSProperties } from "react";
import { useImageViewer } from "@/hooks/useImageViewer";
import SmoothImageViewer from "@/components/common/ui/SmoothImageViewer";

interface ZoomableImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  /** Bật tính năng phóng to khi click. Mặc định: true */
  enableZoom?: boolean;
  /** Tùy chỉnh CSS inline cho lớp mask của viewer */
  maskStyle?: CSSProperties;
  /** Tùy chỉnh CSS class cho lớp mask của viewer */
  maskClassName?: string;
}

/**
 * Component bọc thẻ img chuẩn, cho phép click vào để hiển thị SmoothImageViewer (Zoom mượt)
 * Sử dụng GPU-Acceleration cho hiệu suất 60fps
 */
export const ZoomableImage: React.FC<ZoomableImageProps> = ({
  src,
  alt,
  enableZoom = true,
  className,
  onClick,
  maskStyle,
  maskClassName,
  ...props
}) => {
  const { viewerProps, openViewer } = useImageViewer();

  const handleClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (onClick) {
      onClick(e);
    }

    if (enableZoom && src) {
      openViewer(0);
    }
  };

  if (!src) return null;

  const interactiveClassName = enableZoom
    ? "cursor-pointer active:opacity-80 transition-opacity"
    : "";

  return (
    <>
      <img
        src={src}
        alt={alt}
        className={`${className || ""} ${interactiveClassName}`.trim()}
        onClick={handleClick}
        loading={props.loading || "lazy"}
        {...props}
      />

      {enableZoom && (
        <SmoothImageViewer
          {...viewerProps}
          maskStyle={{ backgroundColor: "rgba(0, 0, 0, 1)", ...maskStyle }}
          maskClassName={maskClassName}
          images={[{ src, alt: alt || "Image Preview" }]}
        />
      )}
    </>
  );
};

export default ZoomableImage;
