import React from 'react';
import ErrorPage from '../pages/ErrorPage';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // Check if it's a network error
      const isNetworkError = 
        this.state.error?.message?.includes('fetch') ||
        this.state.error?.message?.includes('network') ||
        this.state.error?.message?.includes('Failed to fetch');

      return (
        <ErrorPage
          title={isNetworkError ? "Connection Error" : "Something went wrong"}
          message={
            isNetworkError 
              ? "We're having trouble connecting to our servers. Please check your internet connection and try again."
              : "An unexpected error occurred. Please try again later."
          }
          showHomeButton={true}
        />
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
