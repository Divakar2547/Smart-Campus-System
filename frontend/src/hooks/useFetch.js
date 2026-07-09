import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

/**
 * Generic data-fetching hook.
 * @param {Function} fetchFn  - API function to call (returns axios promise)
 * @param {Array}    deps     - Re-fetch when these values change
 * @param {boolean}  immediate - Whether to fetch on mount (default: true)
 */
const useFetch = (fetchFn, deps = [], immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFn(...args);
      setData(res.data);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Something went wrong';
      setError(msg);
      toast.error(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    if (immediate) execute();
  }, [execute]);

  return { data, loading, error, refetch: execute };
};

export default useFetch;
