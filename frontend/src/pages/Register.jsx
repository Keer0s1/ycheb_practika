import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './Auth.css';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', role: 'STUDENT' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.username) e.username = 'Введите имя';
    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = 'Некорректный email';
    if (!form.password || form.password.length < 6) e.password = 'Минимум 6 символов';
    if (form.password !== form.confirm) e.confirm = 'Пароли не совпадают';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await api.register({ username: form.username, email: form.email, password: form.password, role: form.role });
      login(data.token, data.user);
      // Репетитор → на страницу анкеты, студент → на список репетиторов
      navigate(data.user.role === 'TUTOR' ? '/become-tutor' : '/tutors');
    } catch (err) {
      setErrors({ server: err.message });
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="auth-page">
      <div className="auth-card card animate-up">
        <div className="auth-logo">✦ EduMatch</div>
        <h1 className="auth-title">Создать аккаунт</h1>
        <p className="auth-subtitle">Присоединяйтесь к EduMatch</p>

        {errors.server && <div className="alert alert-error">{errors.server}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Имя пользователя</label>
            <input className="form-input" placeholder="Ваше имя" value={form.username} onChange={set('username')} />
            {errors.username && <span className="form-error">{errors.username}</span>}
          </div>
          <div className="form-group">
            <label>Email</label>
            <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>
          <div className="form-group">
            <label>Пароль</label>
            <input className="form-input" type="password" placeholder="Минимум 6 символов" value={form.password} onChange={set('password')} />
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>
          <div className="form-group">
            <label>Подтвердите пароль</label>
            <input className="form-input" type="password" placeholder="••••••••" value={form.confirm} onChange={set('confirm')} />
            {errors.confirm && <span className="form-error">{errors.confirm}</span>}
          </div>
          <div className="form-group">
            <label>Я хочу</label>
            <div className="role-toggle">
              <button type="button" className={`role-btn ${form.role === 'STUDENT' ? 'active' : ''}`}
                onClick={() => setForm({...form, role:'STUDENT'})}>🎓 Учиться</button>
              <button type="button" className={`role-btn ${form.role === 'TUTOR' ? 'active' : ''}`}
                onClick={() => setForm({...form, role:'TUTOR'})}>📚 Преподавать</button>
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{width:'100%',justifyContent:'center'}}>
            {loading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
          </button>
        </form>

        <p className="auth-footer">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
}
