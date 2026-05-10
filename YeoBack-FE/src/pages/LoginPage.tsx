import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    try {
      await login({ username, password });
      navigate('/');
    } catch {
      alert('아이디 또는 비밀번호가 올바르지 않습니다.');
    }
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
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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

          <div className="flex items-center gap-2 font-gaegu text-gray-500 text-lg">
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
