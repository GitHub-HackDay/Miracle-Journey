/**
 * Theme Context Provider
 * Provides theme and dark mode support throughout the app
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { Appearance, ColorSchemeName, useWindowDimensions } from "react-native";
import { theme, Theme, BREAKPOINTS } from "../styles/theme";

// Extended theme interface with responsive utilities
interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  colorScheme: ColorSchemeName;
  toggleTheme: () => void;
  setColorScheme: (scheme: ColorSchemeName) => void;

  // Responsive utilities
  screenData: {
    width: number;
    height: number;
    isTablet: boolean;
    isDesktop: boolean;
    isLandscape: boolean;
    breakpoint: "mobile" | "tablet" | "desktop";
  };
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  initialColorScheme?: ColorSchemeName;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  initialColorScheme,
}) => {
  const [colorScheme, setColorScheme] = useState<ColorSchemeName>(
    initialColorScheme ?? Appearance.getColorScheme()
  );
  const { width, height } = useWindowDimensions();

  // Listen for system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(
      ({ colorScheme: newColorScheme }) => {
        setColorScheme(newColorScheme);
      }
    );

    return () => subscription.remove();
  }, []);

  // Calculate responsive values
  const screenData = React.useMemo(() => {
    const isTablet = width >= BREAKPOINTS.tablet;
    const isDesktop = width >= BREAKPOINTS.desktop;
    const isLandscape = width > height;

    let breakpoint: "mobile" | "tablet" | "desktop" = "mobile";
    if (width >= BREAKPOINTS.desktop) breakpoint = "desktop";
    else if (width >= BREAKPOINTS.tablet) breakpoint = "tablet";

    return {
      width,
      height,
      isTablet,
      isDesktop,
      isLandscape,
      breakpoint,
    };
  }, [width, height]);

  const isDark = colorScheme === "dark";

  const toggleTheme = () => {
    setColorScheme(isDark ? "light" : "dark");
  };

  const contextValue: ThemeContextType = {
    theme,
    isDark,
    colorScheme,
    toggleTheme,
    setColorScheme,
    screenData,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use theme
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

// Utility hooks for common use cases
export const useScreenData = () => {
  const { screenData } = useTheme();
  return screenData;
};

export const useResponsive = () => {
  const { screenData } = useTheme();

  // Helper function to get responsive values
  const responsive = <T,>(values: {
    mobile: T;
    tablet?: T;
    desktop?: T;
  }): T => {
    if (screenData.isDesktop && values.desktop !== undefined) {
      return values.desktop;
    }
    if (screenData.isTablet && values.tablet !== undefined) {
      return values.tablet;
    }
    return values.mobile;
  };

  return {
    ...screenData,
    responsive,
  };
};

// Hook for dynamic styles based on theme and screen size
export const useThemedStyles = () => {
  const { theme, isDark } = useTheme();
  const responsive = useResponsive();

  return {
    theme,
    isDark,
    responsive,
    // Helper to create conditional styles
    createStyle: <T,>(lightStyle: T, darkStyle?: T): T => {
      return isDark && darkStyle ? darkStyle : lightStyle;
    },
  };
};
