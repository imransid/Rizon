import { useState, useCallback, useEffect } from 'react';
import { apiService } from '../services/ApiService';
import { logger } from '../utils/logger';

/**
 * ViewModel: FeedbackViewModel
 * Manages the state and business logic for the feedback bottom sheet
 */
export const useFeedbackViewModel = (userId: string | null) => {
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    loading: boolean;
    success: boolean;
    error: string | null;
  }>({
    loading: false,
    success: false,
    error: null,
  });

  // Reset feedback when userId changes
  useEffect(() => {
    if (userId) {
      setFeedback('');
      setIsSubmitting(false);
    }
  }, [userId]);

  /**
   * Updates feedback text
   * Using useCallback to prevent re-renders
   * Added safety check to ensure text is always a string
   */
  const updateFeedback = useCallback((text: string) => {
    try {
      const safeText = typeof text === 'string' ? text : String(text || '');
      setFeedback(safeText);
    } catch (error) {
      logger.error('Error in updateFeedback:', error);
      setFeedback('');
    }
  }, []);

  /**
   * Resets feedback state
   */
  const resetFeedback = useCallback(() => {
    setFeedback('');
    setIsSubmitting(false);
    setSubmitStatus({
      loading: false,
      success: false,
      error: null,
    });
  }, []);

  /**
   * Submits feedback to the backend
   */
  const submitFeedback = useCallback(async (): Promise<boolean> => {
    if (!feedback.trim() || !userId || isSubmitting) {
      return false;
    }

    setIsSubmitting(true);
    setSubmitStatus({
      loading: true,
      success: false,
      error: null,
    });

    try {
      const data = await apiService.sendFeedback(feedback.trim(), userId);
      logger.debug('Feedback submitted successfully');
      
      setSubmitStatus({
        loading: false,
        success: true,
        error: null,
      });

      // Reset feedback text after successful submission (but keep success status)
      setFeedback('');
      return true;
    } catch (error) {
      logger.error('Error submitting feedback:', error);
      setSubmitStatus({
        loading: false,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to submit feedback',
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [feedback, userId, isSubmitting, resetFeedback]);

  /**
   * Checks if feedback can be submitted
   */
  const canSubmit = useCallback(() => {
    return feedback.trim().length > 0 && !isSubmitting && userId !== null;
  }, [feedback, isSubmitting, userId]);

  return {
    // State
    feedback,
    isSubmitting,
    submitStatus,
    
    // Methods
    updateFeedback,
    resetFeedback,
    submitFeedback,
    canSubmit,
  };
};
