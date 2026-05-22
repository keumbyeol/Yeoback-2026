import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainPage from './pages/MainPage';
import StartTripPage from './pages/StartTripPage';
import MyPlansPage from './pages/MyPlansPage';
import MyPage from './pages/MyPage';
import AIGeneratePage from './pages/AIGeneratePage';
import AIStylePage from './pages/AIStylePage';
import AIDurationPage from './pages/AIDurationPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import OAuthCallbackPage from './pages/OAuthCallbackPage';
import TravelPlanPage from './pages/TravelPlanPage';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/start-trip" element={<StartTripPage />} />
            <Route path="/my-plans" element={<MyPlansPage />} />
            <Route path="/mypage" element={<MyPage />} />
            <Route path="/ai-generate" element={<AIGeneratePage />} />
            <Route path="/ai-generate/style" element={<AIStylePage />} />
            <Route path="/ai-generate/duration" element={<AIDurationPage />} />
            <Route path="/travel-plan" element={<TravelPlanPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App
