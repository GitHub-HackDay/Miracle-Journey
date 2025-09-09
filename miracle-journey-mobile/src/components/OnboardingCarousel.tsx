import { useState, useRef, useEffect } from "react";
import * as React from 'react';
import {
  View,
  ScrollView,
  Dimensions,
  StyleSheet,
  Image,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { Text } from "./StyledComponents";
import { COLORS, SPACING, FONT_SIZES } from "../styles/theme";

const { width: screenWidth } = Dimensions.get("window");

interface CarouselSlide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: any;
}

const slides: CarouselSlide[] = [
  {
    id: "1",
    title: "Your Personalized AI Guides",
    subtitle: "Four Specialized Spiritual Companions",
    description:
      "Meet The Luminary, Aura, Chrono, and Eos - your personalized team of AI guides powered by Vedic astrology.",
    image: require("../../assets/favicon.png"), // Using the available icon.png
  },
  {
    id: "2",
    title: "Cosmic Precision",
    subtitle: "Sidereal Vedic Astrology",
    description:
      "Experience unparalleled accuracy with our time-tested Sidereal system, ensuring your chart reflects your true celestial blueprint.",
    image: require("../../assets/favicon.png"),
  },
  {
    id: "3",
    title: "Life's Rhythms Unveiled",
    subtitle: "Complete Dasha System",
    description:
      "Navigate your destiny with confidence. Discover key periods for growth, transformation, and major life events.",
    image: require("../../assets/favicon.png"),
  },
  {
    id: "4",
    title: "Holistic Blueprint",
    subtitle: "Integrated Spiritual Journey",
    description:
      "A complete view that integrates your unique astrology with daily habits, relationships, and emotional well-being.",
    image: require("../../assets/favicon.png"),
  },
];

interface OnboardingCarouselProps {
  onSlideChange?: (index: number) => void;
}

export const OnboardingCarousel: React.FC<OnboardingCarouselProps> = ({
  onSlideChange,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollInterval = useRef<ReturnType<typeof setInterval>>();
  const isScrolling = useRef(false);

  useEffect(() => {
    startAutoScroll();
    return () => {
      if (scrollInterval.current) {
        clearInterval(scrollInterval.current);
      }
    };
  }, []);

  const startAutoScroll = () => {
    if (scrollInterval.current) {
      clearInterval(scrollInterval.current);
    }
    
    scrollInterval.current = setInterval(() => {
      if (!isScrolling.current) {
        const nextIndex = (currentIndex + 1) % slides.length;
        scrollToIndex(nextIndex);
      }
    }, 7000); // 7 seconds interval
  };

  const scrollToIndex = (index: number) => {
    if (scrollViewRef.current) {
      setCurrentIndex(index);
      onSlideChange?.(index);
      scrollViewRef.current.scrollTo({
        x: index * screenWidth,
        animated: true,
      });
    }
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffset = event.nativeEvent.contentOffset;
    const viewSize = event.nativeEvent.layoutMeasurement;
    const pageNum = Math.floor(contentOffset.x / viewSize.width + 0.5);
    
    if (pageNum !== currentIndex) {
      setCurrentIndex(pageNum);
      onSlideChange?.(pageNum);
    }
  };

  const handleScrollBeginDrag = () => {
    isScrolling.current = true;
  };

  const handleScrollEndDrag = () => {
    isScrolling.current = false;
    startAutoScroll();
  };

  const renderSlide = (slide: CarouselSlide, index: number) => (
    <View key={slide.id} style={styles.slide}>
      <View style={styles.imageContainer}>
        <Image source={slide.image} style={styles.image} resizeMode="contain" />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>
        <Text style={styles.description}>{slide.description}</Text>
      </View>
    </View>
  );

  const renderPagination = () => (
    <View style={styles.pagination}>
      {slides.map((_, index) => (
        <View
          key={index}
          style={[
            styles.paginationDot,
            index === currentIndex && styles.paginationDotActive,
          ]}
        />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        onMomentumScrollEnd={handleScrollEndDrag}
        scrollEventThrottle={16}
        style={styles.scrollView}
        decelerationRate="fast"
      >
        {slides.map((slide, index) => (
          <View key={slide.id} style={styles.slide}>
            <View style={styles.imageContainer}>
              <Image source={slide.image} style={styles.image} resizeMode="contain" />
            </View>
            <View style={styles.textContainer}>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.subtitle}>{slide.subtitle}</Text>
              <Text style={styles.description}>{slide.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      {renderPagination()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  slide: {
    width: screenWidth,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
  },
  imageContainer: {
    flex: 0.4,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  image: {
    width: 200,
    height: 200,
  },
  textContainer: {
    flex: 0.6,
    alignItems: "center",
    paddingHorizontal: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: SPACING.sm,
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: SPACING.md,
    color: COLORS.text,
  },
  description: {
    fontSize: FONT_SIZES.md,
    textAlign: "center",
    color: COLORS.textSecondary,
    lineHeight: 24,
    paddingHorizontal: SPACING.sm,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: SPACING.lg,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.textTertiary,
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: COLORS.primary,
    width: 24,
  },
});
