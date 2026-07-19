import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plane, BookOpen, User } from 'lucide-react';
import NavButton from '../NavButton';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { accessToken, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="w-full px-8 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="logo">
          <Link to="/" className="text-xl font-bold text-gray-800 opacity-30 font-gaegu">
            여백
          </Link>
        </div>

        <nav className='header-nav'>
          {accessToken ? (
            <ul className="flex items-center gap-4">
              <li><NavButton Icon={Plane} variant="header" onClick={() => navigate('/start-trip')} /></li>
              <li><NavButton Icon={BookOpen} variant="header" onClick={() => navigate('/travel-plan')} /></li>
              <li><NavButton Icon={User} variant="header" onClick={() => navigate('/mypage')} /></li>
              <li>
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-600 hover:text-black opacity-70"
                >
                  로그아웃
                </button>
              </li>
            </ul>
          ) : (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Link to="/login" className="hover:text-black opacity-70">로그인</Link>
              <span className="text-gray-300">/</span>
              <Link to="/signup" className="hover:text-black opacity-70">회원가입</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;