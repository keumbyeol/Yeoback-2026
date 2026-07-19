import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { TravelStyle, TripDuration } from '../types/travel';
import { generateAIPlan } from '../apis/travel';

const DURATIONS: TripDuration[] = [
  '당일치기',
  '1박 2일',
  '2박 3일',
  '3박 4일',
  '4박 5일',
  '5박 6일',
];

const AIDurationPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const cities = (searchParams.get('cities') ?? '').split(',').filter(Boolean);
  const styles = (searchParams.get('styles') ?? '').split(',').filter(Boolean) as TravelStyle[];

  const [selected, setSelected] = useState<TripDuration | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!selected) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await generateAIPlan({ cities, styles, duration: selected,budgetRange: '' });
      navigate(`/travel-plan?cities=${cities.join(',')}&planId=${res.data.id}&duration=${encodeURIComponent(selected)}&styles=${styles.join(',')}`);
    } catch {
      setError('일정 생성에 실패했어요. 다시 시도해 주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="w-full px-12 py-4">
        <button onClick={() => navigate('/')} className="text-xl font-bold text-gray-800 opacity-30 font-gaegu hover:opacity-60 transition-opacity">여백</button>
      </header>
      <main className="flex-1 max-w-5xl mx-auto w-full px-12 py-8">

        <h1 className="font-gaegu font-bold text-8xl mb-3">여행 기간은?</h1>
        <p className="font-gaegu text-gray-400 text-xl mb-14">
          여행 일정을 선택해 주세요
        </p>

        <div className="grid grid-cols-3 gap-4">
          {DURATIONS.map((duration) => (
            <button
              key={duration}
              onClick={() => setSelected(duration)}
              className={`h-24 rounded-[40px] flex items-center justify-center transition-all ${
                selected === duration
                  ? 'bg-gray-300/60 ring-2 ring-gray-500'
                  : 'bg-gray-200/25 hover:bg-gray-200/50'
              }`}
            >
              <span className="font-gaegu font-bold text-4xl text-gray-500">{duration}</span>
            </button>
          ))}
        </div>

        {error && (
          <p className="font-gaegu text-red-400 text-lg mt-8 text-center">{error}</p>
        )}

      </main>

      <button
        onClick={handleGenerate}
        disabled={!selected || isLoading}
        className="w-full py-6 bg-sky-300 font-gaegu font-bold text-2xl text-white tracking-widest hover:bg-sky-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isLoading ? '일정 생성 중...' : 'AI 일정 생성하기'}
      </button>
    </div>
  );
};

export default AIDurationPage;
