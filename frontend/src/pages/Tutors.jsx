import { useState, useEffect } from 'react';
import TutorCard from '../components/TutorCard';
import { api } from '../services/api';
import './Tutors.css';

const SUBJECTS = ['Все', 'Математика', 'Физика', 'Английский', 'Программирование', 'Химия', 'Биология', 'История', 'Русский язык'];

export default function Tutors() {
  const [tutors, setTutors] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('');
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (subject) params.set('subject', subject);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      const data = await api.getTutors(params.toString());
      setTutors(data.tutors);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, subject]);

  const handleFilter = (e) => { e.preventDefault(); setPage(1); load(); };

  return (
    <div className="page">
      <div className="container">
        <div className="tutors-header animate-up">
          <div>
            <h1 className="tutors-title">Репетиторы</h1>
            <p className="tutors-subtitle">Найдено: <strong>{total}</strong> специалистов</p>
          </div>
        </div>

        {/* Фильтры по предметам */}
        <div className="subject-filters animate-up">
          {SUBJECTS.map(s => (
            <button key={s}
              className={`subject-btn ${subject === (s === 'Все' ? '' : s) ? 'active' : ''}`}
              onClick={() => { setSubject(s === 'Все' ? '' : s); setPage(1); }}>
              {s}
            </button>
          ))}
        </div>

        {/* Фильтр по цене */}
        <form className="price-filter card animate-up" onSubmit={handleFilter}>
          <div className="price-inputs">
            <input className="form-input" type="number" placeholder="Цена от" value={minPrice}
              onChange={e => setMinPrice(e.target.value)} />
            <input className="form-input" type="number" placeholder="Цена до" value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)} />
            <button className="btn btn-primary" type="submit">Найти</button>
            <button className="btn btn-ghost" type="button" onClick={() => { setMinPrice(''); setMaxPrice(''); setSubject(''); setPage(1); setTimeout(load, 0); }}>
              Сбросить
            </button>
          </div>
        </form>

        {/* Карточки */}
        {loading ? (
          <div className="spinner" />
        ) : tutors.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>Репетиторы не найдены</h3>
            <p>Попробуйте изменить фильтры</p>
          </div>
        ) : (
          <div className="grid-3 animate-in">
            {tutors.map(t => <TutorCard key={t.id} tutor={t} />)}
          </div>
        )}

        {/* Пагинация */}
        {pages > 1 && (
          <div className="pagination">
            {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
              <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
