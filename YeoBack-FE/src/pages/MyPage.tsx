import React from 'react';
import { User } from 'lucide-react';
import Header from '../components/layout/Header';

const MyPage = () => {
  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center">
      <Header />

      <main className="w-full max-w-2xl px-6 py-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-lg flex flex-col items-center">

          {/* 프로필 아바타 */}
          <div className="w-28 h-28 bg-gray-200 rounded-full flex items-center justify-center mb-4">
            <User size={52} className="text-gray-400" />
          </div>

          <h1 className="font-gaegu text-4xl tracking-widest mb-12">마이 페이지</h1>

          {/* 프로필 정보 - 백엔드 연동 예정 */}
          <div className="w-full flex flex-col gap-5">
            {['닉네임', '이메일', '여행 횟수'].map((label) => (
              <div key={label} className="flex items-center gap-6">
                <span className="font-gaegu text-xl text-gray-500 w-28 shrink-0">{label}</span>
                <div className="flex-1 h-12 bg-white border border-gray-300 rounded-full" />
              </div>
            ))}
          </div>

        </div>
      </main>

      <footer className="mt-auto py-8">
        <span className="font-gaegu text-gray-400 tracking-[0.5em]">white space</span>
      </footer>
    </div>
  );
};

export default MyPage;
