import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { TravelStyle } from '../types/travel';

const STYLES: TravelStyle[] = [
  '맛집 체험',
  'SNS 핫플레이스',
  '자연과 함께',
  '액티비티',
  '여유롭게 힐링',
  '가성비',
  '유흥문화',
  '쇼핑가기',
];

const AIStylePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cities = searchParams.get('cities') ?? '';

  const [selected, setSelected] = useState<TravelStyle[]>([]);

  const toggle = (style: TravelStyle) => {
    setSelected((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleNext = () => {
    if (selected.length === 0) return;
    navigate(`/ai-generate/duration?cities=${cities}&styles=${selected.join(',')}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="w-full px-12 py-4">
        <button onClick={() => navigate('/')} className="text-xl font-bold text-gray-800 opacity-30 font-gaegu hover:opacity-60 transition-opacity">여백</button>
      </header>
      <main className="flex-1 max-w-5xl mx-auto w-full px-12 py-8">

        <h1 className="font-gaegu font-bold text-8xl mb-3">여행 스타일은?</h1>
        <p className="font-gaegu text-gray-400 text-xl mb-14">
          원하는 여행 스타일을 모두 선택해 주세요
        </p>

        <div className="grid grid-cols-4 gap-4">
          {STYLES.map((style) => (
            <button
              key={style}
              onClick={() => toggle(style)}
              className={`h-24 rounded-[40px] flex items-center justify-center transition-all ${
                selected.includes(style)
                  ? 'bg-gray-300/60 ring-2 ring-gray-500'
                  : 'bg-gray-200/25 hover:bg-gray-200/50'
              }`}
            >
              <span className="font-gaegu font-bold text-2xl text-gray-500">{style}</span>
            </button>
          ))}
        </div>

      </main>

      <button
        onClick={handleNext}
        disabled={selected.length === 0}
        className="w-full py-6 bg-sky-300 font-gaegu font-bold text-2xl text-white tracking-widest hover:bg-sky-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        다음
      </button>
    </div>
  );
};

export default AIStylePage;
