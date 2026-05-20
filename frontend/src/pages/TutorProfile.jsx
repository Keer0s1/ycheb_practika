import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './TutorProfile.css';

export default function TutorProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [hasPending, setHasPending] = useState(false);
  const [rejectedChange, setRejectedChange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'TUTOR') { navigate('/'); return; }
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await api.getTutorProfile();
      setProfile(data.tutor);
      setHasPending(data.hasPendingChange);
      setRejectedChange(data.rejectedChange);
      setForm({
        fullName:     data.tutor?.fullName || '',
        bio:          data.tutor?.bio || '',
        subjects:     data.tutor?.subjects || '',
        experience:   data.tutor?.experience || 0,
        education:    data.tutor?.education || '',
        pricePerHour: data.tutor?.pricePerHour || 0,
      });
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(''); setSuccess('');
    try {
      await api.submitProfileChange(form);
      setSuccess('Изменения отправлены на проверку администратору!');
      setEditing(false);
      setHasPending(true);
    } catch (err) { setError(err.message || 'Ошибка отправки'); }
    finally { setSubmitting(false); }
  };

  const [uploading, setUploading] = useState(false);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/api/upload/photo', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProfile(p => ({ ...p, photoUrl: data.photoUrl }));
      setSuccess('Фото обновлено!');
    } catch (err) { setError(err.message); }
    finally { setUploading(false); }
  };

  if (loading) return <div className="page"><div className="container"><div className="spinner" /></div></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="tp-wrapper animate-up">

          <div className="tp-header card">
            <div className="tp-avatar-wrap">
              {profile?.photoUrl ? (
                <img src={`http://localhost:3001${profile.photoUrl}`} alt="Фото" className="tp-avatar-img" />
              ) : (
                <div className="tp-avatar">{profile?.fullName?.[0] || user?.username?.[0] || '?'}</div>
              )}
              <label className="tp-photo-btn" title="Загрузить фото">
                {uploading ? '⏳' : '📷'}
                <input type="file" accept="image/*" style={{display:'none'}} onChange={handlePhotoUpload} />
              </label>
            </div>
            <div className="tp-meta">
              <h1 className="tp-name">{profile?.fullName || user?.username}</h1>
              <p className="tp-subject">{profile?.subjects || 'Предмет не указан'}</p>
              <div style={{display:'flex',gap:'12px',flexWrap:'wrap',marginTop:'8px'}}>
                <span className="badge badge-accent">★ {profile?.rating?.toFixed(1) || '0.0'}</span>
                <span className="badge">{profile?.reviewCount || 0} отзывов</span>
                <span className="badge">{profile?.pricePerHour || 0} ₽/час</span>
              </div>
            </div>

            {!editing && (
              <button
                className="btn btn-primary"
                onClick={() => setEditing(true)}
                disabled={hasPending}
                title={hasPending ? 'Изменения на проверке' : ''}
                style={{marginLeft:'auto'}}
              >
                {hasPending ? '⏳ На проверке' : '📝 Подать заявку'}
              </button>
            )}
          </div>

          {/* Заявка на проверке */}
          {hasPending && (
            <div className="tp-notice">
              ⏳ Ваша заявка на изменение профиля отправлена на проверку администратору. После одобрения изменения появятся на сайте.
            </div>
          )}

          {/* Заявка отклонена */}
          {!hasPending && rejectedChange && (
            <div className="tp-rejected">
              <div className="tp-rejected-title">❌ Ваша последняя заявка была отклонена</div>
              {rejectedChange.adminNote && (
                <div className="tp-rejected-note">Причина: {rejectedChange.adminNote}</div>
              )}
              <div className="tp-rejected-hint">Вы можете подать новую заявку с исправлениями.</div>
            </div>
          )}

          {success && <div className="tp-success">{success}</div>}
          {error   && <div className="tp-error">{error}</div>}

          {editing ? (
            <form className="tp-form card" onSubmit={handleSubmit}>
              <h2 className="tp-form-title">📝 Заявка на изменение профиля</h2>
              <p className="tp-form-hint">Изменения будут опубликованы на сайте после проверки администратором</p>

              <div className="form-group">
                <label className="form-label">ФИО</label>
                <input className="form-input" value={form.fullName}
                  onChange={e => setForm(f => ({...f, fullName: e.target.value}))} placeholder="Иванов Иван Иванович" />
              </div>
              <div className="form-group">
                <label className="form-label">Предмет</label>
                <input className="form-input" value={form.subjects}
                  onChange={e => setForm(f => ({...f, subjects: e.target.value}))} placeholder="Математика, Физика" />
              </div>
              <div className="form-group">
                <label className="form-label">О себе</label>
                <textarea className="form-input" rows={4} value={form.bio}
                  onChange={e => setForm(f => ({...f, bio: e.target.value}))} placeholder="Расскажите о себе..." />
              </div>
              <div className="tp-form-row">
                <div className="form-group">
                  <label className="form-label">Стаж (лет)</label>
                  <input className="form-input" type="number" min={0} value={form.experience}
                    onChange={e => setForm(f => ({...f, experience: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Цена / час (₽)</label>
                  <input className="form-input" type="number" min={0} value={form.pricePerHour}
                    onChange={e => setForm(f => ({...f, pricePerHour: e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Образование</label>
                <input className="form-input" value={form.education}
                  onChange={e => setForm(f => ({...f, education: e.target.value}))} placeholder="МГУ, математический факультет" />
              </div>

              <div className="tp-form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Отмена</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Отправляем...' : '📝 Подать заявку'}
                </button>
              </div>
            </form>
          ) : (
            <div className="tp-info-grid">
              {[
                { label: '📚 Предмет',      value: profile?.subjects   || '—' },
                { label: '🎓 Образование',  value: profile?.education  || '—' },
                { label: '⏱ Стаж',          value: profile?.experience ? `${profile.experience} лет` : '—' },
                { label: '💰 Цена/час',     value: profile?.pricePerHour ? `${profile.pricePerHour} ₽` : '—' },
              ].map((i, idx) => (
                <div key={idx} className="tp-info-card card">
                  <div className="tp-info-label">{i.label}</div>
                  <div className="tp-info-value">{i.value}</div>
                </div>
              ))}
              {profile?.bio && (
                <div className="tp-bio card">
                  <div className="tp-info-label">📝 О себе</div>
                  <p style={{color:'var(--text-secondary)',lineHeight:1.7,marginTop:'8px'}}>{profile.bio}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
