import React from 'react';
import { OnboardingView } from './src/views/OnboardingView';
import { ToastProvider } from './src/services/ToastService';
import { Toast } from './src/views/components/Toast';

/**
 * App Component
 * Entry point of the application using MVVM architecture
 */
function App() {
  return (
    <ToastProvider>
      <OnboardingView />
      <Toast />
    </ToastProvider>
  );
}

export default App;
