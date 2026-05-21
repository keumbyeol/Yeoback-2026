import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import { getMyPlans } from '../apis/travel';
import type { TravelPlan } from '../types/travel';

const MyPlansPage = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<TravelPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await getMyPlans();
        setPlans(res.data);
      } catch {
        setError('여행 목록을 불러오지 못했어요.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPlans();
  }, []);

  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center">
      <Header />

      <main className="w-full max-w-6xl px-6 py-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-lg">

          <h1 className="font-gaegu text-4xl tracking-widest text-center mb-12">나의 여행계획</h1>

          {isLoading && (
            <p className="font-gaegu text-lg text-gray-400 text-center py-12">불러오는 중...</p>
          )}

          {error && (
            <p className="font-gaegu text-lg text-red-400 text-center py-12">{error}</p>
          )}

          {!isLoading && !error && plans.length === 0 && (
            <p className="font-gaegu text-lg text-gray-400 text-center py-12">
              아직 여행 계획이 없어요
            </p>
          )}

          <div className="flex flex-col gap-6">
            {plans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => navigate(`/travel-plan?cities=${plan.cities.join(',')}&planId=${plan.id}`)}
                className="flex items-stretch gap-6 bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden hover:bg-sky-50 hover:border-sky-300 transition-colors text-left w-full"
              >
                <div className="w-48 h-32 bg-gray-200 shrink-0" />
                <div className="flex-1 py-6 pr-6 flex flex-col gap-2 justify-center">
                  <p className="font-gaegu font-bold text-xl text-gray-800">{plan.title}</p>
                  <p className="font-gaegu text-sm text-gray-500">{plan.cities.join(', ')} · {plan.duration}</p>
                  <p className="font-gaegu text-xs text-gray-400">생성일: {plan.createdAt}</p>
                </div>
              </button>
            ))}
          </div>

        </div>
      </main>
    </div>
  );
};

export default MyPlansPage;
