import { Platform, useWindowDimensions } from "react-native";
import { useZoom } from "@/context/ZoomContext";

export function useAppLayout() {
  const { width: rawWidth, height: rawHeight } = useWindowDimensions();
  const { zoom } = useZoom();
  const zoomFactor = zoom / 100;

  const isWeb = Platform.OS === "web";
  const isNative = Platform.OS !== "web";

  // Effective CSS viewport width inside the zoomed workspace
  const width = isWeb ? Math.round(rawWidth / zoomFactor) : rawWidth;
  const height = isWeb ? Math.round(rawHeight / zoomFactor) : rawHeight;

  // Keep isMobile tied to physical viewport width so the desktop sidebar doesn't disappear on zoom
  const isMobile = rawWidth < 768;
  const isTablet = !isMobile && width < 1100;
  const isDesktop = isWeb && width >= 1100;
  const isLargeDesktop = isWeb && width >= 1440;

  const pagePadding = isLargeDesktop ? 32 : isDesktop ? 28 : isTablet ? 20 : 14;
  const contentMaxWidth = isLargeDesktop
    ? 1500
    : isDesktop
    ? 1320
    : isTablet
    ? 1000
    : 700;

  const columns = isLargeDesktop ? 3 : isDesktop ? 2 : 1;

  return {
    width,
    height,
    rawWidth,
    rawHeight,
    zoom,
    isWeb,
    isNative,
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop,
    pagePadding,
    contentMaxWidth,
    columns,
  };
}