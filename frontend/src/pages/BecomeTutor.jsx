import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './BecomeTutor.css';

const STATUS_MAP = {
  PENDING:  { label: '⏳ На рассмотрении', cls: 'badge-warning' },
  APPROVED: { label: '✅ Одобрено',         cls: 'badge-success' },
  REJECTED: { label: '❌ Отклонено',        cls: 'badge-danger'  },
};

export default function BecomeTutor() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    fullName: '', subject: '', education: '', experience: '', resumeText: ''
  });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (user.role === 'STUDENT') { navigate('/tutors'); return; }  // студенты — на список репетиторов
    if (user.role === 'ADMIN')   { navigate('/admin'); return; }
    // TUTOR — проверяем есть ли уже заявка
    if (user.role === 'TUTOR' && existing?.status === 'APPROVED') {
      navigate('/tutor/profile'); return;
    }
    checkExisting();
  }, [user]);

  const checkExisting = async () => {
    try {
      const data = await api.getMyApplication();
      setExisting(data);
    } catch { /* нет заявки */ }
    finally { setLoading(false); }
  };

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError('');
    try {
      await api.submitApplication(form);
      await checkExisting();
    } catch (err) { setError(err.message || 'Ошибка отправки'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="page"><div className="container"><div className="spinner" /></div></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="bt-wrapper animate-up">

          {/* Если заявка уже есть */}
          {existing ? (
            <div className="bt-status card">
              <div className="bt-status-icon">{existing.status === 'APPROVED' ? '🎓' : existing.status === 'REJECTED' ? '😞' : '📋'}</div>
              <h1 className="bt-title">Ваша заявка</h1>
              <span className={`badge ${STATUS_MAP[existing.status].cls}`} style={{fontSize:'1rem',padding:'8px 20px'}}>
                {STATUS_MAP[existing.status].label}
              </span>

              <div className="bt-info-grid">
                <div className="bt-info-item"><span className="bt-label">ФИО</span><span>{existing.fullName}</span></div>
                <div className="bt-info-item"><span className="bt-label">Предмет</span><span>{existing.subject}</span></div>
                <div className="bt-info-item"><span className="bt-label">Образование</span><span>{existing.education}</span></div>
                <div className="bt-info-item"><span className="bt-label">Опыт</span><span>{existing.experience}</span></div>
              </div>

              {existing.adminNote && (
                <div className="bt-admin-note">
                  <strong>Комментарий администратора:</strong>
                  <p>{existing.adminNote}</p>
                </div>
              )}

              {existing.status === 'APPROVED' && (
                <button className="btn btn-primary" onClick={() => navigate('/tutor/profile')}>
                  Перейти к профилю →
                </button>
              )}
            </div>
          ) : (
            /* Форма подачи заявки */
            <div className="bt-form-wrap">
              <div className="bt-hero">
                <div className="bt-hero-icon">📋</div>
                <h1 className="bt-title">Анкета репетитора</h1>
                <p className="bt-subtitle">Заполни анкету — администратор проверит её и твоя карточка появится на сайте</p>
              </div>

              <form className="bt-form card" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">ФИО *</label>
                  <input className="form-input" name="fullName" value={form.fullName}
                    onChange={handleChange} placeholder="Иванов Иван Иванович" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Предмет *</label>
                  <select className="form-input" name="subject" value={form.subject} onChange={handleChange} required>
                    <option value="">Выберите предмет</option>
                    {['Математика','Физика','Химия','Биология','История','Английский язык',
                      'Русский язык','Программирование','Информатика','Литература','География',
                      'Обществознание','Экономика','Другое'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Образование *</label>
                  <input className="form-input" name="education" value={form.education}
                    onChange={handleChange} placeholder="МГУ, факультет математики, 2018" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Опыт работы *</label>
                  <input className="form-input" name="experience" value={form.experience}
                    onChange={handleChange} placeholder="3 года преподавания в школе №5, 2 года частных уроков" required />
                </div>

                <div className="form-group">
                  <label className="form-label">О себе / Резюме <span style={{color:'var(--text-muted)'}}>(необязательно)</span></label>
                  <textarea className="form-input" name="resumeText" value={form.resumeText}
                    onChange={handleChange} rows={5}
                    placeholder="Расскажите о своём опыте, методике преподавания, достижениях студентов..." />
                </div>

                {error && <div className="alert-error">{error}</div>}

                <button className="btn btn-primary btn-full" type="submit" disabled={submitting}>
                  {submitting ? 'Отправляем...' : 'Отправить заявку'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
