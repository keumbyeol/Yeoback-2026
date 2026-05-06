import React from 'react';
import { Link } from 'react-router-dom'; // 1. Link 컴포넌트 임포트
import { Plane, BookOpen, User } from 'lucide-react';
import NavButton from '../NavButton';

const Header = () => {
  return (
    <header className="w-full px-8 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="logo">
          {/* 2. href -> to로 변경하여 라우터 적용 */}
          <Link to="/" className="text-xl font-bold text-gray-800 opacity-30 font-gaegu">
            여백
          </Link>
        </div>
        
        <nav className='header-nav'>
          {/* 로그인 전 스타일 */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/login" className="hover:text-black opacity-70">로그인</Link>
            <span className="text-gray-300">/</span>
            <Link to="/signup" className="hover:text-black opacity-70">회원가입</Link>
          </div>

          {/* 로그인 후 - NavButton에도 to 속성을 추가하면 좋습니다 */}
          <ul className="hidden flex items-center gap-4">
            <li><NavButton Icon={Plane} variant="header" onClick={() => {/* 이동 로직 */}} /></li>
            <li><NavButton Icon={BookOpen} variant="header" onClick={() => {/* 이동 로직 */}} /></li>
            <li><NavButton Icon={User} variant="header" onClick={() => {/* 이동 로직 */}} /></li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;