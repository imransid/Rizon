import React, { forwardRef } from 'react';
import { TextInput, TextInputProps, StyleSheet, View } from 'react-native';

interface RizonInputProps extends TextInputProps {
  multiline?: boolean;
  value: string;
  onChangeText: (text: string) => void;
}

/**
 * Component: RizonInput
 * Custom Rizon-styled text input component with glass effect
 */
export const RizonInput = forwardRef<TextInput, RizonInputProps>(
  ({ multiline = false, value, onChangeText, style, ...props }, ref) => {
    return (
      <View style={styles.container}>
        <View style={styles.glassWrapper}>
          <TextInput
            ref={ref}
            style={[styles.input, multiline && styles.multilineInput, style]}
            value={value}
            onChangeText={onChangeText}
            multiline={multiline}
            textAlignVertical={multiline ? 'top' : 'center'}
            placeholderTextColor="#999999"
            underlineColorAndroid="transparent"
            {...props}
          />
        </View>
      </View>
    );
  }
);

RizonInput.displayName = 'RizonInput';

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  glassWrapper: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(229, 229, 229, 0.8)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  input: {
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#000000',
    minHeight: 52,
    width: '100%',
  },
  multilineInput: {
    minHeight: 120,
    maxHeight: 200,
    paddingTop: 16,
    paddingBottom: 16,
  },
});
