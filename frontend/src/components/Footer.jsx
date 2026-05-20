import './Footer.css';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-section">
          <h4>EduMatch</h4>
          <p>Платформа для поиска репетиторов и онлайн‑уроков. Мы соединяем студентов и профессиональных преподавателей.</p>
        </div>
        <div className="footer-section">
          <h4>Правила использования</h4>
          <ul>
            <li>Регистрация – только реальное имя.</li>
            <li>Запись на урок – только студенты.</li>
            <li>Отзывы могут оставлять только после завершённого занятия.</li>
            <li>Запрещено размещать оскорбительный контент.</li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>Контакты</h4>
          <p>support@edumatch.ru</p>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} EduMatch. Все права защищены.</div>
    </footer>
  );
}
