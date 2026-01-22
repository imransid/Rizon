/**
 * Model: OnboardingSlide
 * Represents the data structure for an onboarding slide
 */
export interface OnboardingSlide {
  title: string;
  description: string;
  icon: string;
}

/**
 * Onboarding data model
 */
export const onboardingData: OnboardingSlide[] = [
  {
    title: 'Welcome to Rizon',
    description: 'Discover amazing features and unlock our potential with our intuitive platform.',
    icon: '✨',
  },
  {
    title: 'Stay Connected',
    description: 'Connect with people around the world and share our experiences seamlessly.',
    icon: '🌐',
  },
  {
    title: 'Get Started',
    description: 'Join thousands of users who are already enjoying our premium experience.',
    icon: '🚀',
  },
];
