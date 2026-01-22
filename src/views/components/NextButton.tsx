import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

interface NextButtonProps {
  onPress: () => void;
  isLastSlide: boolean;
}

/**
 * View: NextButton
 * Renders the next/get started button
 */
export const NextButton: React.FC<NextButtonProps> = ({
  onPress,
  isLastSlide,
}) => {
  return (
    <View style={styles.buttonContainer}>
      <TouchableOpacity
        style={styles.nextButton}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View style={styles.nextButtonGlass}>
          <Text style={styles.nextButtonText}>
            {isLastSlide ? 'Get Started' : 'Next'}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    paddingHorizontal: 40,
    paddingBottom: 40,
  },
  nextButton: {
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  nextButtonGlass: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  nextButtonText: {
    color: '#1a1a1a',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
