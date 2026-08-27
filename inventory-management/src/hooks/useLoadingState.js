import { useCallback, useState } from 'react';

export const useLoadingState = () => {
  const [isLoading, setIsLoading] = useState(false);

  const run = useCallback(async (fn, { errorMessage, fallback, rethrow = false } = {}) => {
    setIsLoading(true);
    try {
      return await fn();
    } catch (error) {
      if (errorMessage) console.error(errorMessage, error);
      if (rethrow) throw error;
      return fallback;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { isLoading, run };
};
