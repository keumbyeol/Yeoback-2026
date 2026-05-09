import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';

const SignupPage = () => {
  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center">
      <Header />

      <main className="w-full max-w-md px-6 py-16">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-lg flex flex-col items-center gap-6">

          <h1 className="font-gaegu text-4xl tracking-widest mb-2">회원가입</h1>

          <div className="w-full flex flex-col gap-4">
            <input
              type="text"
              placeholder="아이디"
              className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg placeholder:text-gray-400"
            />
            <input
              type="text"
              placeholder="닉네임"
              className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg placeholder:text-gray-400"
            />
            <input
              type="email"
              placeholder="이메일"
              className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg placeholder:text-gray-400"
            />
            <input
              type="password"
              placeholder="비밀번호"
              className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg placeholder:text-gray-400"
            />
            <input
              type="password"
              placeholder="비밀번호 확인"
              className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg placeholder:text-gray-400"
            />
          </div>

          <button className="w-full h-12 rounded-full bg-gray-800 text-white font-gaegu text-xl tracking-widest hover:bg-black transition-colors">
            가입하기
          </button>

          <div className="flex items-center gap-2 font-gaegu text-gray-500 text-lg">
            <span>이미 계정이 있으신가요?</span>
            <Link to="/login" className="text-gray-800 underline hover:text-black transition-colors">
              로그인
            </Link>
          </div>

        </div>
      </main>

      <footer className="mt-auto py-8">
        <span className="font-gaegu text-gray-400 tracking-[0.5em]">white space</span>
      </footer>
    </div>
  );
};

export default SignupPage;
