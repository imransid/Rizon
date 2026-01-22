import React from 'react';
import { View, StyleSheet } from 'react-native';

interface PaginationDotsProps {
  totalSlides: number;
  currentIndex: number;
}

/**
 * View: PaginationDots
 * Renders pagination indicators
 */
export const PaginationDots: React.FC<PaginationDotsProps> = ({
  totalSlides,
  currentIndex,
}) => {
  return (
    <View style={styles.paginationContainer}>
      <View style={styles.paginationGlass}>
        <View style={styles.pagination}>
          {Array.from({ length: totalSlides }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                currentIndex === index && styles.paginationDotActive,
                { marginRight: index < totalSlides - 1 ? 8 : 0 },
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  paginationContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  paginationGlass: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: '#FFFFFF',
  },
});
