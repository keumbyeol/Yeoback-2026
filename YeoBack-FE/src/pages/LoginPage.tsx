import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    try {
      await login({ loginId, password });
      navigate('/');
    } catch {
      alert('아이디 또는 비밀번호가 올바르지 않습니다.');
    }
  };

 
const handleSocialLogin = (provider: 'google' | 'kakao' | 'naver') => {
    const baseUrl = import.meta.env.VITE_API_URL;

    if (!baseUrl) {
      console.error("환경 변수 VITE_API_URL이 설정되지 않았습니다.");
      return;
    }
    
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;

    window.location.href = `${cleanBaseUrl}/oauth2/authorization/${provider}`;
  };
  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center">
      <Header />

      <main className="w-full max-w-md px-6 py-16">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-lg flex flex-col items-center gap-6">

          <h1 className="font-gaegu text-4xl tracking-widest mb-2">로그인</h1>

          <div className="w-full flex flex-col gap-4">
            <input
              type="text"
              placeholder="아이디"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg placeholder:text-gray-400"
            />
            <input
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg placeholder:text-gray-400"
            />
          </div>

          <button
            onClick={handleLogin}
            className="w-full h-12 rounded-full bg-gray-800 text-white font-gaegu text-xl tracking-widest hover:bg-black transition-colors"
          >
            로그인
          </button>

          
          <div className="w-full flex flex-col items-center gap-3 mt-2">
            <span className="font-gaegu text-gray-400 text-sm">소셜 계정으로 로그인</span>
            
          
            <div className="flex items-center justify-center gap-6">
              
              {/* 구글 버튼 */}
              <button
                onClick={() => handleSocialLogin('google')}
                className="w-12 h-12 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
                title="구글 로그인"
              >
                <span className="font-sans font-bold text-lg text-gray-600">G</span>
              </button>

              {/* 카카오 버튼 */}
              <button
                onClick={() => handleSocialLogin('kakao')}
                className="w-12 h-12 rounded-full bg-[#FEE500] flex items-center justify-center hover:scale-105 transition-transform"
                title="카카오 로그인"
              >
                <span className="font-sans font-bold text-lg text-[#191919]">K</span>
              </button>

              {/* 네이버 버튼 */}
              <button
                onClick={() => handleSocialLogin('naver')}
                className="w-12 h-12 rounded-full bg-[#03C75A] flex items-center justify-center hover:scale-105 transition-transform"
                title="네이버 로그인"
              >
                <span className="font-sans font-bold text-lg text-white">N</span>
              </button>

            </div>
          </div>
        

          <div className="flex items-center gap-2 font-gaegu text-gray-500 text-lg mt-2">
            <span>계정이 없으신가요?</span>
            <Link to="/signup" className="text-gray-800 underline hover:text-black transition-colors">
              회원가입
            </Link>
          </div>

        </div>
      </main>

    </div>
  );
};

export default LoginPage;