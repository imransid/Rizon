/**
 * @format
 * Unit tests for ToastService
 */

import React from 'react';
import { renderHook, act } from '@testing-library/react-hooks';
import { ToastProvider, useToast } from '../../src/services/ToastService';

describe('ToastService', () => {
  describe('ToastProvider', () => {
    it('should provide toast context', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ToastProvider>{children}</ToastProvider>
      );

      const { result } = renderHook(() => useToast(), { wrapper });

      expect(result.current).toHaveProperty('showToast');
      expect(result.current).toHaveProperty('hideToast');
      expect(result.current).toHaveProperty('toasts');
    });

    it('should throw error when used outside provider', () => {
      // Suppress console.error for this test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      const { result } = renderHook(() => useToast());

      expect(result.error).toBeDefined();
      expect(result.error?.message).toBe('useToast must be used within ToastProvider');
      
      consoleSpy.mockRestore();
    });
  });

  describe('showToast', () => {
    it('should add toast to list', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ToastProvider>{children}</ToastProvider>
      );

      const { result } = renderHook(() => useToast(), { wrapper });

      act(() => {
        result.current.showToast('Test message', 'info');
      });

      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0].message).toBe('Test message');
      expect(result.current.toasts[0].type).toBe('info');
    });

    it('should use default type info when not specified', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ToastProvider>{children}</ToastProvider>
      );

      const { result } = renderHook(() => useToast(), { wrapper });

      act(() => {
        result.current.showToast('Test message');
      });

      expect(result.current.toasts[0].type).toBe('info');
    });

    it('should support different toast types', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ToastProvider>{children}</ToastProvider>
      );

      const { result } = renderHook(() => useToast(), { wrapper });

      act(() => {
        result.current.showToast('Success', 'success');
        result.current.showToast('Error', 'error');
        result.current.showToast('Info', 'info');
      });

      expect(result.current.toasts).toHaveLength(3);
      expect(result.current.toasts[0].type).toBe('success');
      expect(result.current.toasts[1].type).toBe('error');
      expect(result.current.toasts[2].type).toBe('info');
    });

    it('should auto-hide toast after duration', () => {
      jest.useFakeTimers();
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ToastProvider>{children}</ToastProvider>
      );

      const { result } = renderHook(() => useToast(), { wrapper });

      act(() => {
        result.current.showToast('Test message', 'info', 1000);
      });

      expect(result.current.toasts).toHaveLength(1);

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(result.current.toasts).toHaveLength(0);
      jest.useRealTimers();
    });

    it('should not auto-hide if duration is 0', () => {
      jest.useFakeTimers();
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ToastProvider>{children}</ToastProvider>
      );

      const { result } = renderHook(() => useToast(), { wrapper });

      act(() => {
        result.current.showToast('Test message', 'info', 0);
      });

      expect(result.current.toasts).toHaveLength(1);

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(result.current.toasts).toHaveLength(1);
      jest.useRealTimers();
    });
  });

  describe('hideToast', () => {
    it('should remove toast by id', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ToastProvider>{children}</ToastProvider>
      );

      const { result } = renderHook(() => useToast(), { wrapper });

      act(() => {
        result.current.showToast('Test message 1');
        result.current.showToast('Test message 2');
      });

      expect(result.current.toasts).toHaveLength(2);
      const toastId = result.current.toasts[0].id;

      act(() => {
        result.current.hideToast(toastId);
      });

      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0].message).toBe('Test message 2');
    });
  });
});
