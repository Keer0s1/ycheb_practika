import { Link } from 'react-router-dom';
import './TutorCard.css';

const SUBJECT_COLORS = {
  'Математика':     '#6c63ff',
  'Физика':         '#3b82f6',
  'Химия':          '#10b981',
  'Биология':       '#22c55e',
  'Английский язык':'#f59e0b',
  'Русский язык':   '#ef4444',
  'Программирование':'#8b5cf6',
  'Информатика':    '#06b6d4',
  'История':        '#d97706',
  'Литература':     '#ec4899',
  'География':      '#14b8a6',
  'Обществознание': '#f97316',
  'Экономика':      '#84cc16',
};

function Stars({ rating }) {
  const r = Math.round(rating || 0);
  return (
    <div className="tc-stars">
      {[1,2,3,4,5].map(i => (
        <span key={i} className={`tc-star ${i <= r ? 'filled' : ''}`}>★</span>
      ))}
      <span className="tc-rating-num">{(rating || 0).toFixed(1)}</span>
    </div>
  );
}

export default function TutorCard({ tutor }) {
  const { id, bio, subjects, pricePerHour, rating, reviewCount, user, fullName, photoUrl, experience, education } = tutor;
  const displayName = fullName || user?.username || 'Репетитор';
  const initials = displayName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const subjectColor = SUBJECT_COLORS[subjects] || '#6c63ff';

  return (
    <Link to={`/tutors/${id}`} className="tc-card card">
      {/* Цветная полоска вверху */}
      <div className="tc-stripe" style={{ background: subjectColor }} />

      <div className="tc-body">
        {/* Аватар */}
        <div className="tc-avatar-wrap">
          {photoUrl ? (
            <img src={`http://localhost:3001${photoUrl}`} alt={displayName} className="tc-avatar-img" />
          ) : (
            <div className="tc-avatar" style={{ background: `linear-gradient(135deg, ${subjectColor}aa, ${subjectColor}44)` }}>
              {initials}
            </div>
          )}
          <div className="tc-rating-badge">★ {(rating || 0).toFixed(1)}</div>
        </div>

        {/* Инфо */}
        <div className="tc-info">
          <h3 className="tc-name">{displayName}</h3>
          {subjects && (
            <span className="tc-subject" style={{ color: subjectColor, background: `${subjectColor}18` }}>
              {subjects}
            </span>
          )}
          {bio && <p className="tc-bio">{bio.length > 90 ? bio.slice(0, 90) + '…' : bio}</p>}

          <div className="tc-meta">
            {experience > 0 && <span className="tc-meta-item">📅 {experience} {experience === 1 ? 'год' : experience < 5 ? 'года' : 'лет'}</span>}
            {education && <span className="tc-meta-item" title={education}>🎓 {education.length > 25 ? education.slice(0, 25) + '…' : education}</span>}
          </div>
        </div>

        {/* Футер */}
        <div className="tc-footer">
          <Stars rating={rating} />
          <span className="tc-reviews">{reviewCount || 0} отзывов</span>
          <div className="tc-price">
            <span className="tc-price-num">{pricePerHour.toLocaleString('ru-RU')}</span>
            <span className="tc-price-unit"> ₽/час</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
