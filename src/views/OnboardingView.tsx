import React from 'react';
import {
  ImageBackground,
  StatusBar,
  StyleSheet,
  View,
  Dimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useAnimatedScrollHandler,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import { useOnboardingViewModel } from '../viewmodels/OnboardingViewModel';
import { OnboardingSlide } from './components/OnboardingSlide';
import { PaginationDots } from './components/PaginationDots';
import { NextButton } from './components/NextButton';
import { OnboardingBottomSheet } from './components/OnboardingBottomSheet';

const backgroundImage = require('../../assets/images/background.webp');
const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * View: OnboardingView
 * Main onboarding screen view component
 */
export const OnboardingView: React.FC = () => {
  const {
    currentIndex,
    slides,
    scrollViewRef,
    scrollX,
    glassOpacity,
    darkOverlayOpacity,
    handleNext,
    handleScroll,
    showBottomSheet,
    onboardingUserData,
    handleCloseBottomSheet,
    resetAppState,
  } = useOnboardingViewModel();

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      handleScroll(event.contentOffset.x);
    },
  });

  // Shared value for content visibility
  const contentOpacityValue = useSharedValue(1);
  const [isReviewSheetVisible, setIsReviewSheetVisible] = React.useState(false);

  // Update content opacity when bottom sheet visibility changes or review sheet is visible
  React.useEffect(() => {
    const shouldHide = showBottomSheet || isReviewSheetVisible;
    contentOpacityValue.value = withTiming(shouldHide ? 0 : 1, {
      duration: 300,
    });
  }, [showBottomSheet, isReviewSheetVisible]);

  // Glass overlay animated style
  const glassOverlayStyle = useAnimatedStyle(() => {
    return {
      opacity: glassOpacity.value,
    };
  });

  // Dark overlay animated style
  const darkOverlayStyle = useAnimatedStyle(() => {
    return {
      opacity: darkOverlayOpacity.value,
    };
  });

  // Hide onboarding content when bottom sheet is visible
  const contentOpacity = useAnimatedStyle(() => {
    return {
      opacity: contentOpacityValue.value,
    };
  });

  const isLastSlide = currentIndex === slides.length - 1;

  return (
    <>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <ImageBackground
          source={backgroundImage}
          style={styles.backgroundImage}
          resizeMode="cover"
        >
          {/* Dark overlay for depth */}
          <Animated.View style={[styles.darkOverlay, darkOverlayStyle]} />
          
          {/* Animated glass overlay */}
          <Animated.View style={[styles.glassOverlay, glassOverlayStyle]} />

          {/* Onboarding content - hidden when bottom sheet or review sheet is visible */}
          <Animated.View 
            style={[styles.container, contentOpacity]}
            pointerEvents={showBottomSheet || isReviewSheetVisible ? 'none' : 'auto'}
          >
            <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
              {/* Slides */}
              <Animated.ScrollView
                ref={scrollViewRef as any}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={scrollHandler}
                scrollEventThrottle={16}
                style={styles.scrollView}
                bounces={false}
              >
                {slides.map((item, index) => (
                  <OnboardingSlide
                    key={index}
                    item={item}
                    index={index}
                    scrollX={scrollX}
                  />
                ))}
              </Animated.ScrollView>

              {/* Pagination with glass effect */}
              <PaginationDots
                totalSlides={slides.length}
                currentIndex={currentIndex}
              />

              {/* Action Button with glass effect */}
              <NextButton
                onPress={handleNext}
                isLastSlide={isLastSlide}
              />
            </SafeAreaView>
          </Animated.View>
        </ImageBackground>
      </SafeAreaProvider>

      {/* Onboarding Bottom Sheet - Outside SafeAreaProvider for proper Modal rendering */}
      <OnboardingBottomSheet
        visible={showBottomSheet}
        onClose={handleCloseBottomSheet}
        userData={onboardingUserData || undefined}
        onResetApp={resetAppState}
        onFadeOutContent={() => setIsReviewSheetVisible(true)}
        onReviewSheetClose={() => setIsReviewSheetVisible(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  darkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  glassOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  scrollView: {
    flex: 1,
  },
});
