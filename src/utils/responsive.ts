import { useWindowDimensions } from 'react-native';

export interface ResponsiveMetrics {
  width: number;
  height: number;
  isSmallPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  contentMaxWidth: number;
  horizontalPadding: number;
  cardRadius: number;
  scale: (size: number) => number;
}

export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();

  const isSmallPhone = width < 365;
  const isTablet = width >= 700 && width < 1024;
  const isDesktop = width >= 1024;

  const contentMaxWidth = isDesktop ? 560 : isTablet ? 540 : 480;
  const horizontalPadding = isSmallPhone ? 14 : isTablet || isDesktop ? 24 : 18;
  const cardRadius = isSmallPhone ? 18 : 22;

  const scaleFactor = isSmallPhone ? 0.92 : isTablet || isDesktop ? 1.04 : 1;
  const scale = (size: number) => Math.round(size * scaleFactor);

  return {
    width,
    height,
    isSmallPhone,
    isTablet,
    isDesktop,
    contentMaxWidth,
    horizontalPadding,
    cardRadius,
    scale,
  };
}
