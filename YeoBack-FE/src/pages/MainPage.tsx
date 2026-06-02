import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import NavButton from '../components/NavButton';
import AIGenerateModal from '../components/AIGenerateModal';
import { Plane, BookOpen, User, Search } from 'lucide-react';

const MainPage = () => {
  const navigate = useNavigate();
  const [showAIModal, setShowAIModal] = useState(false);

  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center">
      {showAIModal && (
        <AIGenerateModal
          onClose={() => setShowAIModal(false)}
          onGenerated={(days, meta) => {
            navigate(
              `/travel-plan?cities=${encodeURIComponent(meta?.cities.join(',') ?? '')}`,
              { state: { generatedDays: days } }
            );
          }}
        />
      )}
      <Header />
      
      <main className="w-full max-w-6xl px-6 py-3">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg flex flex-col items-center">

          {/* 1. 검색바 영역 */}
          <div className="w-full max-w-2xl relative mb-6">
            <input
              type="text"
              placeholder="어디로 떠나고 싶으신가요?"
              className="w-full h-11 px-6 rounded-full border border-gray-300 bg-white/50 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all placeholder:font-gaegu"
            />
            <Search className="absolute right-6 top-3 text-gray-400" size={20} />
          </div>

          {/* 2. 메인 네비게이션 버튼 */}
          <div className="flex justify-center gap-14 mb-8">
            <NavButton Icon={Plane} label="여행 시작하기" variant="main" to="/start-trip" />
            <NavButton Icon={BookOpen} label="나의 여행 계획" variant="main" to="/travel-plan" />
            <NavButton Icon={User} label="마이 페이지" variant="main" to="/mypage" />
          </div>

          {/* 3. 실시간 여행지 섹션 */}
          <div className="w-full flex flex-col items-center">
             <div className="flex items-center gap-4 w-full mb-4">
                <div className="flex-1 h-[1px] bg-gray-200"></div>
                <h2 className="font-gaegu text-xl text-gray-600 tracking-widest">실시간 여행지</h2>
                <div className="flex-1 h-[1px] bg-gray-200"></div>
             </div>

             <div className="grid grid-cols-4 gap-3 w-full h-[220px]">
                <div className="bg-gray-200 rounded-2xl col-span-1 h-full"></div>
                <div className="col-span-2 flex flex-col gap-3">
                    <div className="bg-gray-200 rounded-2xl h-1/3"></div>
                    <div className="bg-gray-200 rounded-2xl flex-1"></div>
                </div>
                <div className="bg-gray-200 rounded-2xl col-span-1 h-full"></div>
             </div>
          </div>

          {/* 4. 하단 AI 일정 생성 버튼 */}
          <button onClick={() => setShowAIModal(true)} className="mt-6 group">
            <span className="font-gaegu text-lg text-gray-500 border-b border-gray-400 group-hover:text-black transition-colors">
              AI 일정 생성하기
            </span>
          </button>
        </div>
      </main>
      

    </div>
  );
};

export default MainPage;