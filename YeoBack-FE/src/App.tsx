import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainPage from './pages/MainPage';
import StartTripPage from './pages/StartTripPage';
import MyPlansPage from './pages/MyPlansPage';
import MyPage from './pages/MyPage';
import AIGeneratePage from './pages/AIGeneratePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/start-trip" element={<StartTripPage />} />
        <Route path="/my-plans" element={<MyPlansPage />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/ai-generate" element={<AIGeneratePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
