import React, { useState } from 'react';

const japanCities = ['도쿄', '후쿠오카', '오사카', '시즈오카', '나고야', '삿포로'];
const chinaCities = ['가오슝', '칭다오', '홍콩', '타이베이', '상하이', '베이징'];

const AIGeneratePage = () => {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (city: string) => {
    setSelected((prev) =>
      prev.includes(city)
        ? prev.filter((c) => c !== city)
        : prev.length < 3
        ? [...prev, city]
        : prev
    );
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="flex-1 max-w-5xl mx-auto w-full px-12 py-16">

        <h1 className="font-gaegu font-bold text-8xl mb-3">떠나고 싶은 도시는?</h1>
        <p className="font-gaegu text-gray-400 text-xl mb-14">
          도시는 최대 3곳까지만 선택가능해요( 한 국가에서 최대 3곳 )
        </p>

        {/* 일본 */}
        <section className="mb-12">
          <h2 className="font-gaegu font-bold text-3xl mb-5">일본</h2>
          <div className="grid grid-cols-3 gap-4">
            {japanCities.map((city) => (
              <button
                key={city}
                onClick={() => toggle(city)}
                className={`h-24 rounded-[40px] flex items-center justify-center transition-all ${
                  selected.includes(city)
                    ? 'bg-gray-300/60 ring-2 ring-gray-500'
                    : 'bg-gray-200/25 hover:bg-gray-200/50'
                }`}
              >
                <span className="font-gaegu font-bold text-4xl text-gray-500">{city}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 중국 */}
        <section className="mb-12">
          <h2 className="font-gaegu font-bold text-3xl mb-5">중국</h2>
          <div className="grid grid-cols-3 gap-4">
            {chinaCities.map((city) => (
              <button
                key={city}
                onClick={() => toggle(city)}
                className={`h-24 rounded-[40px] flex items-center justify-center transition-all ${
                  selected.includes(city)
                    ? 'bg-gray-300/60 ring-2 ring-gray-500'
                    : 'bg-gray-200/25 hover:bg-gray-200/50'
                }`}
              >
                <span className="font-gaegu font-bold text-4xl text-gray-500">{city}</span>
              </button>
            ))}
          </div>
        </section>

      </main>

      {/* 다음 버튼 */}
      <button className="w-full py-6 bg-sky-300 font-gaegu font-bold text-2xl text-white tracking-widest hover:bg-sky-400 transition-colors">
        다음
      </button>
    </div>
  );
};

export default AIGeneratePage;
