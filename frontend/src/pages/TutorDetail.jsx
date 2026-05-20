import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './TutorDetail.css';

function Stars({ rating, interactive, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="stars">
      {[1,2,3,4,5].map(i => (
        <span key={i}
          className={`star ${i <= (interactive ? (hover || rating) : rating) ? 'filled' : ''}`}
          onMouseEnter={() => interactive && setHover(i)}
          onMouseLeave={() => interactive && setHover(0)}
          onClick={() => interactive && onRate && onRate(i)}>★</span>
      ))}
    </div>
  );
}

export default function TutorDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [tutor, setTutor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.getTutor(id).then(setTutor).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    try {
      await api.createBooking({ tutorId: id, date: bookingDate });
      setMsg('✅ Запись оформлена успешно!');
      setShowBooking(false);
    } catch (err) { setMsg('❌ ' + err.message); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    try {
      await api.createReview({ tutorId: id, rating: review.rating, comment: review.comment });
      setMsg('✅ Отзыв добавлен!');
      setShowReview(false);
      const data = await api.getTutor(id);
      setTutor(data);
    } catch (err) { setMsg('❌ ' + err.message); }
  };

  if (loading) return <div className="spinner" />;
  if (!tutor) return <div className="page"><div className="container"><p>Репетитор не найден</p></div></div>;

  const { user: tutorUser, bio, subjects, pricePerHour, rating, reviewCount, reviews, fullName, photoUrl, experience, education } = tutor;
  const displayName = fullName || tutorUser?.username || 'Репетитор';

  return (
    <div className="page">
      <div className="container">
        {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        <div className="tutor-detail animate-up">
          {/* Профиль */}
          <div className="detail-card card">
            <div className="detail-header">
              {photoUrl ? (
                <img src={`http://localhost:3001${photoUrl}`} alt={displayName} className="detail-avatar-img" />
              ) : (
                <div className="detail-avatar">{displayName[0]?.toUpperCase()}</div>
              )}
              <div>
                <h1 className="detail-name">{displayName}</h1>
                {subjects && <span className="badge badge-accent">{subjects}</span>}
                {education && <div style={{fontSize:'0.82rem',color:'var(--text-muted)',marginTop:'4px'}}>🎓 {education}</div>}
                {experience > 0 && <div style={{fontSize:'0.82rem',color:'var(--text-muted)'}}>📅 Стаж: {experience} лет</div>}
              </div>
            </div>

            <div className="detail-stats">
              <div className="detail-stat">
                <span className="ds-value">{rating?.toFixed(1) || '—'}</span>
                <span className="ds-label">Рейтинг</span>
              </div>
              <div className="detail-stat">
                <span className="ds-value">{reviewCount || 0}</span>
                <span className="ds-label">Отзывов</span>
              </div>
              <div className="detail-stat">
                <span className="ds-value">{pricePerHour} ₽</span>
                <span className="ds-label">за час</span>
              </div>
            </div>

            {bio && <p className="detail-bio">{bio}</p>}

            <div className="detail-actions">
              {/* Сам репетитор смотрит свой профиль */}
              {user?.role === 'TUTOR' && tutor.userId === user.id ? (
                <button className="btn btn-primary" onClick={() => navigate('/tutor/profile')}>
                  ✏️ Редактировать профиль
                </button>
              ) : user?.role === 'ADMIN' ? (
                <span style={{color:'var(--text-muted)',fontSize:'0.9rem'}}>Просмотр как администратор</span>
              ) : (
                /* Студент или незарегистрированный */
                <>
                  {(user?.role === 'STUDENT' || !user) && (
                    <button className="btn btn-primary" onClick={() => user ? setShowBooking(true) : navigate('/login')}>
                      📅 Записаться
                    </button>
                  )}
                  {user?.role === 'STUDENT' && (
                    <button className="btn btn-ghost" onClick={() => setShowReview(true)}>
                      ⭐ Оставить отзыв
                    </button>
                  )}
                  {!user && (
                    <span style={{fontSize:'0.82rem',color:'var(--text-muted)'}}>
                      Нужна <a href="/login" style={{color:'var(--accent)'}}>авторизация</a>
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Отзывы */}
          <div className="reviews-section">
            <h2 className="reviews-title">Отзывы ({reviews?.length || 0})</h2>
            {reviews?.length === 0 ? (
              <div className="card" style={{padding:'32px',textAlign:'center',color:'var(--text-secondary)'}}>
                Пока нет отзывов. Будьте первым!
              </div>
            ) : (
              <div className="reviews-list">
                {reviews?.map(r => (
                  <div key={r.id} className="review-card card">
                    <div className="review-header">
                      <div className="review-avatar">{r.student?.username?.[0]?.toUpperCase()}</div>
                      <div>
                        <strong>{r.student?.username}</strong>
                        <div style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>
                          {new Date(r.createdAt).toLocaleDateString('ru-RU')}
                        </div>
                      </div>
                      <div className="review-stars">
                        <Stars rating={r.rating} />
                      </div>
                    </div>
                    {r.comment && <p className="review-comment">{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal: Запись */}
        {showBooking && (
          <div className="modal-overlay" onClick={() => setShowBooking(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2 style={{marginBottom:'20px',fontWeight:'800'}}>Записаться на занятие</h2>
              <form onSubmit={handleBook} style={{display:'flex',flexDirection:'column',gap:'16px'}}>
                <div className="form-group">
                  <label>Дата и время</label>
                  <input className="form-input" type="datetime-local" value={bookingDate}
                    onChange={e => setBookingDate(e.target.value)} required />
                </div>
                <div style={{display:'flex',gap:'12px'}}>
                  <button className="btn btn-primary" type="submit">Записаться</button>
                  <button className="btn btn-ghost" type="button" onClick={() => setShowBooking(false)}>Отмена</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Отзыв */}
        {showReview && (
          <div className="modal-overlay" onClick={() => setShowReview(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2 style={{marginBottom:'20px',fontWeight:'800'}}>Оставить отзыв</h2>
              <form onSubmit={handleReview} style={{display:'flex',flexDirection:'column',gap:'16px'}}>
                <div className="form-group">
                  <label>Оценка</label>
                  <Stars rating={review.rating} interactive onRate={r => setReview({...review, rating: r})} />
                </div>
                <div className="form-group">
                  <label>Комментарий</label>
                  <textarea className="form-input" rows={4} placeholder="Расскажите о занятии..."
                    value={review.comment} onChange={e => setReview({...review, comment: e.target.value})}
                    style={{resize:'vertical'}} />
                </div>
                <div style={{display:'flex',gap:'12px'}}>
                  <button className="btn btn-primary" type="submit">Отправить</button>
                  <button className="btn btn-ghost" type="button" onClick={() => setShowReview(false)}>Отмена</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
