import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export function useTutors(initialParams = {}) {
  const [tutors, setTutors] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTutors = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const query = new URLSearchParams({
        page: params.page || 1,
        limit: params.limit || 12,
        ...(params.subject ? { subject: params.subject } : {}),
        ...(params.minPrice ? { minPrice: params.minPrice } : {}),
        ...(params.maxPrice ? { maxPrice: params.maxPrice } : {}),
      }).toString();

      const data = await api.getTutors(query);
      setTutors(data.tutors);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      setError(err.message || 'Ошибка загрузки репетиторов');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTutors(initialParams);
  }, []);

  return { tutors, total, pages, loading, error, fetchTutors };
}
