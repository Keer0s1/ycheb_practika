import { useState } from 'react';
import { api } from '../services/api';

export function useBooking() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const book = async (tutorId, date) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.createBooking({ tutorId, date });
      setSuccess('Запись оформлена успешно!');
      return true;
    } catch (err) {
      setError(err.message || 'Ошибка при записи');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { book, loading, error, success };
}
