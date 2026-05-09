import React from 'react';
import { Link } from 'react-router-dom'; // Link 임포트
import Header from '../components/layout/Header';
import NavButton from '../components/NavButton';
import { Plane, BookOpen, User, Search } from 'lucide-react';

const MainPage = () => {
  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center">
      <Header />
      
      <main className="w-full max-w-6xl px-6 py-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-lg flex flex-col items-center">
          
          {/* 1. 검색바 영역 */}
          <div className="w-full max-w-2xl relative mb-12">
            <input 
              type="text" 
              placeholder="어디로 떠나고 싶으신가요?"
              className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/50 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all placeholder:font-gaegu"
            />
            <Search className="absolute right-6 top-3 text-gray-400" size={24} />
          </div>

          {/* 2. 메인 네비게이션 버튼 (to props 추가) */}
          <div className="flex justify-center gap-24 mb-16">
            <NavButton Icon={Plane} label="여행 시작하기" variant="main" to="/start-trip" />
            <NavButton Icon={BookOpen} label="나의 여행 계획" variant="main" to="/my-plans" />
            <NavButton Icon={User} label="마이 페이지" variant="main" to="/mypage" />
          </div>

          {/* 3. 실시간 여행지 섹션 */}
          <div className="w-full flex flex-col items-center">
             <div className="flex items-center gap-4 w-full mb-8">
                <div className="flex-1 h-[1px] bg-gray-200"></div>
                <h2 className="font-gaegu text-2xl text-gray-600 tracking-widest">실시간 여행지</h2>
                <div className="flex-1 h-[1px] bg-gray-200"></div>
             </div>

             <div className="grid grid-cols-4 gap-4 w-full h-[400px]">
                <div className="bg-gray-200 rounded-2xl col-span-1 h-full"></div>
                <div className="col-span-2 flex flex-col gap-4">
                    <div className="bg-gray-200 rounded-2xl h-1/3"></div>
                    <div className="bg-gray-200 rounded-2xl flex-1"></div>
                </div>
                <div className="bg-gray-200 rounded-2xl col-span-1 h-full"></div>
             </div>
          </div>

          {/* 4. 하단 AI 일정 생성 버튼 (Link로 변경) */}
          <Link to="/ai-generate" className="mt-12 group">
            <span className="font-gaegu text-xl text-gray-500 border-b border-gray-400 group-hover:text-black transition-colors">
                AI 일정 생성하기
            </span>
          </Link>
        </div>
      </main>
      
      <footer className="mt-auto py-8">
        <span className="font-gaegu text-gray-400 tracking-[0.5em]">white space</span>
      </footer>
    </div>
  );
};

export default MainPage;