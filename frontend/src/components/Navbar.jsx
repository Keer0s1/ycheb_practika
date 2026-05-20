import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">✦</span>
          EduMatch
        </Link>

        <div className="navbar-links">
          <Link to="/tutors" className="nav-link">Репетиторы</Link>
          {user && <Link to="/chat" className="nav-link">Поддержка</Link>}

          {/* Репетитор — управление профилем / анкета */}
          {user?.role === 'TUTOR' && (
            <Link to="/become-tutor" className="nav-link nav-link-tutor">📋 Моя анкета</Link>
          )}

          {/* Админ */}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="nav-link nav-link-admin">🛡 Админ</Link>
          )}
        </div>

        <div className="navbar-actions">
          {user ? (
            <>
              <span className="nav-user">
                <span className={`user-avatar ${user.role === 'TUTOR' ? 'tutor' : user.role === 'ADMIN' ? 'admin' : ''}`}>
                  {user.username[0].toUpperCase()}
                </span>
                {user.username}
              </span>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm">Выйти</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Войти</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Регистрация</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
