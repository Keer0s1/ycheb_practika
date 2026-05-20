import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './Admin.css';

const TABS = ['Статистика', 'Пользователи', 'Репетиторы', 'Отзывы', 'Бронирования', 'Заявки', 'Изменения', 'Чат'];
const ROLE_COLORS = { STUDENT: 'badge-success', TUTOR: 'badge-accent', ADMIN: 'badge-warning' };
const STATUS_COLORS = { PENDING: 'badge-warning', APPROVED: 'badge-success', REJECTED: 'badge-danger' };
const STATUS_LABELS = { PENDING: '⏳ На рассмотрении', APPROVED: '✅ Одобрено', REJECTED: '❌ Отклонено' };

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [rejectNote, setRejectNote] = useState('');
  const [rejectId, setRejectId] = useState(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'ADMIN') { navigate('/'); return; }
    loadTab(0);
  }, [user]);

  const loadTab = async (t) => {
    setTab(t); setLoading(true); setData({});
    try {
      const loaders = [
        api.getAdminStats,
        api.getAdminUsers,
        api.getAdminTutors,
        api.getAdminReviews,
        api.getAdminBookings,
        api.getAdminApplications,
        api.getAdminProfileChanges,
        api.getAdminChat,
      ];
      const result = await loaders[t]();
      setData(result);
    } catch (e) {
      console.error('Admin loadTab error:', e);
      setData(null);
    }
    finally { setLoading(false); }
  };

  const del = async (fn, id) => {
    if (!confirm('Удалить?')) return;
    try { await fn(id); loadTab(tab); } catch (e) { alert(e.message); }
  };

  const approve = async (fn, id) => {
    try { await fn(id); loadTab(tab); } catch (e) { alert(e.message); }
  };

  const doReject = async (fn, id) => {
    const note = prompt('Причина отказа (необязательно):') ?? '';
    try { await fn(id, note); loadTab(tab); } catch (e) { alert(e.message); }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="admin-header animate-up">
          <h1 className="admin-title">🛡 Панель администратора</h1>
        </div>

        <div className="admin-tabs">
          {TABS.map((t, i) => (
            <button key={i} className={`admin-tab ${tab === i ? 'active' : ''}`} onClick={() => loadTab(i)}>
              {t}
              {/* Бейдж для ожидающих */}
              {i === 5 && typeof data?.applications === 'number' && data.applications > 0 && tab === 0 && (
                <span className="tab-badge">{data.applications}</span>
              )}
            </button>
          ))}
        </div>

        {loading ? <div className="spinner" /> : data === null ? (
          <div className="admin-empty" style={{textAlign:'center',padding:'60px 20px'}}>
            <div style={{fontSize:'2rem',marginBottom:'12px'}}>⚠️</div>
            <p style={{color:'var(--text-secondary)'}}>Не удалось загрузить данные. Проверьте консоль.</p>
            <button className="btn btn-primary btn-sm" onClick={() => loadTab(tab)} style={{marginTop:'12px'}}>🔄 Повторить</button>
          </div>
        ) : (
          <div className="admin-content animate-in">

            {/* Статистика */}
            {tab === 0 && (
              <div className="stats-grid-admin">
                {[
                  { label: 'Пользователей', value: data.users, icon: '👥' },
                  { label: 'Репетиторов', value: data.tutors, icon: '📚' },
                  { label: 'Отзывов', value: data.reviews, icon: '⭐' },
                  { label: 'Бронирований', value: data.bookings, icon: '📅' },
                  { label: 'Новых заявок', value: data.applications, icon: '📋', highlight: data.applications > 0 },
                  { label: 'Изменений профиля', value: data.changes, icon: '✏️', highlight: data.changes > 0 },
                ].map((s, i) => (
                  <div key={i} className={`admin-stat card ${s.highlight ? 'highlight' : ''}`}>
                    <div className="admin-stat-icon">{s.icon}</div>
                    <div className="admin-stat-value">{s.value ?? '—'}</div>
                    <div className="admin-stat-label">{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Пользователи */}
            {tab === 1 && (
              Array.isArray(data) && data.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>ID</th><th>Имя</th><th>Email</th><th>Роль</th><th>Дата</th><th>Действия</th></tr></thead>
                  <tbody>
                    {data.map(u => (
                      <tr key={u.id}>
                        <td>{u.id}</td>
                        <td><strong>{u.username}</strong></td>
                        <td style={{color:'var(--text-secondary)'}}>{u.email}</td>
                        <td><span className={`badge ${ROLE_COLORS[u.role]}`}>{u.role}</span></td>
                        <td style={{color:'var(--text-muted)',fontSize:'0.8rem'}}>{new Date(u.createdAt).toLocaleDateString('ru-RU')}</td>
                        <td>
                          {u.role !== 'ADMIN' && (
                            <button className="btn btn-danger btn-sm" onClick={() => del(api.deleteUser, u.id)}>Удалить</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              ) : <div className="admin-empty">👥 Нет пользователей</div>
            )}

            {/* Репетиторы */}
            {tab === 2 && (
              Array.isArray(data) && data.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>ID</th><th>ФИО</th><th>Предметы</th><th>Цена/час</th><th>Рейтинг</th><th>Действия</th></tr></thead>
                  <tbody>
                    {data.map(t => (
                      <tr key={t.id}>
                        <td>{t.id}</td>
                        <td><strong>{t.fullName || t.user?.username}</strong></td>
                        <td>{t.subjects || '—'}</td>
                        <td>{t.pricePerHour} ₽</td>
                        <td><span style={{color:'var(--warning)',fontWeight:700}}>★ {t.rating?.toFixed(1)}</span></td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => del(api.deleteTutor, t.id)}>Удалить</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              ) : <div className="admin-empty">📚 Нет репетиторов</div>
            )}

            {/* Отзывы */}
            {tab === 3 && (
              Array.isArray(data) && data.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>ID</th><th>Студент</th><th>Репетитор</th><th>Оценка</th><th>Комментарий</th><th>Действия</th></tr></thead>
                  <tbody>
                    {data.map(r => (
                      <tr key={r.id}>
                        <td>{r.id}</td>
                        <td>{r.student?.username}</td>
                        <td>{r.tutor?.user?.username}</td>
                        <td><span style={{color:'var(--warning)',fontWeight:700}}>{'★'.repeat(r.rating)}</span></td>
                        <td style={{maxWidth:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.comment || '—'}</td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => del(api.deleteAdminReview, r.id)}>Удалить</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              ) : <div className="admin-empty">⭐ Нет отзывов</div>
            )}

            {/* Бронирования */}
            {tab === 4 && (
              Array.isArray(data) && data.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>ID</th><th>Студент</th><th>Репетитор</th><th>Дата</th><th>Статус</th></tr></thead>
                  <tbody>
                    {data.map(b => (
                      <tr key={b.id}>
                        <td>{b.id}</td>
                        <td>{b.student?.username}</td>
                        <td>{b.tutor?.user?.username}</td>
                        <td style={{fontSize:'0.85rem'}}>{new Date(b.date).toLocaleString('ru-RU')}</td>
                        <td>
                          <span className={`badge ${b.status==='COMPLETED'?'badge-success':b.status==='CANCELED'?'badge-danger':'badge-warning'}`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              ) : <div className="admin-empty">📅 Нет бронирований</div>
            )}

            {/* Заявки репетиторов */}
            {tab === 5 && (
              Array.isArray(data) ? (
              <div className="admin-applications">
                {data.length === 0 ? (
                  <div className="admin-empty">📭 Нет заявок</div>
                ) : data.map(app => (
                  <div key={app.id} className="app-card card">
                    <div className="app-card-header">
                      <div>
                        <div className="app-name">{app.fullName}</div>
                        <div className="app-email">{app.user?.email}</div>
                      </div>
                      <span className={`badge ${STATUS_COLORS[app.status]}`}>{STATUS_LABELS[app.status]}</span>
                    </div>
                    <div className="app-details">
                      <div className="app-detail"><span>📚 Предмет:</span> {app.subject}</div>
                      <div className="app-detail"><span>🎓 Образование:</span> {app.education}</div>
                      <div className="app-detail"><span>⏱ Опыт:</span> {app.experience}</div>
                      {app.resumeText && (
                        <div className="app-resume"><span>📝 О себе:</span><p>{app.resumeText}</p></div>
                      )}
                    </div>
                    <div className="app-date">Подано: {new Date(app.createdAt).toLocaleString('ru-RU')}</div>
                    {app.adminNote && <div className="app-note">Причина: {app.adminNote}</div>}
                    {app.status === 'PENDING' && (
                      <div className="app-actions">
                        <button className="btn btn-success btn-sm" onClick={() => approve(api.approveApplication, app.id)}>
                          ✅ Одобрить
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => doReject(api.rejectApplication, app.id)}>
                          ❌ Отклонить
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              ) : <div className="admin-empty">📫 Не удалось загрузить заявки</div>
            )}

            {/* Изменения профиля */}
            {tab === 6 && (
              Array.isArray(data) ? (
              <div className="admin-applications">
                {data.length === 0 ? (
                  <div className="admin-empty">✅ Нет ожидающих изменений профиля</div>
                ) : data.map(ch => {
                  let changes = {};
                  try { changes = JSON.parse(ch.changes); } catch {}
                  return (
                    <div key={ch.id} className="app-card card">
                      <div className="app-card-header">
                        <div>
                          <div className="app-name">{ch.tutor?.user?.username}</div>
                          <div className="app-email">Репетитор ID#{ch.tutorId}</div>
                        </div>
                        <span className="badge badge-warning">⏳ На проверке</span>
                      </div>
                      <div className="app-details">
                        {changes.fullName     && <div className="app-detail"><span>👤 ФИО:</span> {changes.fullName}</div>}
                        {changes.subjects     && <div className="app-detail"><span>📚 Предмет:</span> {changes.subjects}</div>}
                        {changes.education    && <div className="app-detail"><span>🎓 Образование:</span> {changes.education}</div>}
                        {changes.experience   && <div className="app-detail"><span>⏱ Стаж:</span> {changes.experience} лет</div>}
                        {changes.pricePerHour && <div className="app-detail"><span>💰 Цена/час:</span> {changes.pricePerHour} ₽</div>}
                        {changes.bio          && <div className="app-resume"><span>📝 О себе:</span><p>{changes.bio}</p></div>}
                      </div>
                      <div className="app-date">Подано: {new Date(ch.createdAt).toLocaleString('ru-RU')}</div>
                      <div className="app-actions">
                        <button className="btn btn-success btn-sm" onClick={() => approve(api.approveProfileChange, ch.id)}>
                          ✅ Применить
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => doReject(api.rejectProfileChange, ch.id)}>
                          ❌ Отклонить
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              ) : <div className="admin-empty">✅ Нет изменений для проверки</div>
            )}

            {/* Чат */}
            {tab === 7 && (
              Array.isArray(data) && data.length > 0 ? (
              <div className="admin-chat-log">
                {data.map(m => (
                  <div key={m.id} className="admin-msg card">
                    <div className="admin-msg-header">
                      <span className={`badge ${m.sender?.role==='ADMIN'?'badge-warning':'badge-accent'}`}>{m.sender?.role}</span>
                      <strong>{m.sender?.username}</strong>
                      <span style={{color:'var(--text-muted)',fontSize:'0.8rem',marginLeft:'auto'}}>
                        {new Date(m.timestamp).toLocaleString('ru-RU')}
                      </span>
                    </div>
                    <p style={{marginTop:'8px',fontSize:'0.9rem',color:'var(--text-secondary)'}}>{m.message}</p>
                  </div>
                ))}
              </div>
              ) : <div className="admin-empty">💬 Нет сообщений в чате</div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}
