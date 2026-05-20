import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Home.css';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Если пользователь уже вошёл — сразу перенаправляем на страницу репетиторов
  useEffect(() => {
    if (user) navigate('/tutors');
  }, [user]);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="container hero-content animate-up">
          <div className="hero-badge badge badge-accent">✦ Лучшая платформа для обучения</div>
          <h1 className="hero-title">
            Найди своего<br />
            <span className="gradient-text">идеального репетитора</span>
          </h1>
          <p className="hero-subtitle">
            EduMatch — платформа, которая соединяет студентов с лучшими репетиторами.<br />
            Учись у профессионалов, достигай своих целей.
          </p>
          <div className="hero-actions">
            <Link to="/tutors" className="btn btn-primary">Найти репетитора</Link>
            <Link to="/register" className="btn btn-ghost">Стать репетитором</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {[
              { value: '500+', label: 'Репетиторов' },
              { value: '2000+', label: 'Студентов' },
              { value: '15+', label: 'Предметов' },
              { value: '4.9★', label: 'Средняя оценка' },
            ].map((s, i) => (
              <div key={i} className="stat-card card animate-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Почему EduMatch?</h2>
          <div className="grid-3">
            {[
              { icon: '🎯', title: 'Лучшие репетиторы', desc: 'Все репетиторы проверены и имеют реальные отзывы от студентов.' },
              { icon: '⚡', title: 'Быстрая запись', desc: 'Запишитесь к репетитору за пару минут и начните обучение.' },
              { icon: '💬', title: 'Поддержка 24/7', desc: 'Наша команда всегда готова помочь через чат поддержки.' },
              { icon: '⭐', title: 'Система отзывов', desc: 'Честные отзывы после каждого занятия помогут сделать правильный выбор.' },
              { icon: '🔒', title: 'Безопасность', desc: 'Ваши данные защищены. Персональная информация в безопасности.' },
              { icon: '📚', title: 'Все предметы', desc: 'Математика, физика, языки, программирование и многое другое.' },
            ].map((f, i) => (
              <div key={i} className="feature-card card animate-up" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — только для незалогиненных */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card card">
            <h2>Готов начать обучение?</h2>
            <p>Зарегистрируйся бесплатно и найди своего репетитора уже сегодня.</p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to="/register" className="btn btn-primary">Зарегистрироваться</Link>
              <Link to="/tutors" className="btn btn-ghost">Смотреть репетиторов</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
