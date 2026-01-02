import { useEffect, useState } from 'react';
import ErrorPage from '../pages/ErrorPage';

export default function OfflineDetector({ children }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOnline) {
    return (
      <ErrorPage
        title="No Internet Connection"
        message="You are currently offline. Please check your internet connection and try again."
        showHomeButton={false}
      />
    );
  }

  return children;
}
