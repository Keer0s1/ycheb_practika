import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Tutors from './pages/Tutors';
import TutorDetail from './pages/TutorDetail';
import Admin from './pages/Admin';
import Chat from './pages/Chat';
import BecomeTutor from './pages/BecomeTutor';
import TutorProfile from './pages/TutorProfile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/tutors" element={<Tutors />} />
          <Route path="/tutors/:id" element={<TutorDetail />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/chat" element={<Chat />} />
          {/* Анкета репетитора (только TUTOR) */}
          <Route path="/become-tutor" element={<BecomeTutor />} />
          {/* Профиль репетитора — управление после одобрения */}
          <Route path="/tutor/profile" element={<TutorProfile />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}
