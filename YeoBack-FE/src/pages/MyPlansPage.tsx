import React from 'react';
import Header from '../components/layout/Header';

const MyPlansPage = () => {
  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center">
      <Header />

      <main className="w-full max-w-6xl px-6 py-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-lg">

          <h1 className="font-gaegu text-4xl tracking-widest text-center mb-12">나의 여행계획</h1>

          {/* 여행 계획 목록 - 백엔드 연동 예정 */}
          <div className="flex flex-col gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-stretch gap-6 bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden"
              >
                {/* 썸네일 자리 */}
                <div className="w-48 bg-gray-200 shrink-0" />
                {/* 내용 자리 */}
                <div className="flex-1 py-6 pr-6 flex flex-col gap-3">
                  <div className="h-6 w-1/3 bg-gray-200 rounded-full" />
                  <div className="h-4 w-1/2 bg-gray-100 rounded-full" />
                  <div className="h-4 w-2/5 bg-gray-100 rounded-full" />
                </div>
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

export default MyPlansPage;
