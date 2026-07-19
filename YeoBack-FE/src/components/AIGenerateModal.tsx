import { useState } from 'react';
import { X } from 'lucide-react';
import type { TravelStyle, TripDuration, TravelBudget, DayPlan } from '../types/travel';
import { generateAIPlan, convertAIResponseToDays } from '../apis/travel';

const JAPAN_CITIES = ['도쿄', '후쿠오카', '오사카', '시즈오카', '나고야', '삿포로'];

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

const DURATIONS: TripDuration[] = [
  '당일치기',
  '1박 2일',
  '2박 3일',
  '3박 4일',
  '4박 5일',
  '5박 6일',
];

const BUDGETS: TravelBudget[] = ['50만원 이하', '50~100만원', '100~200만원', '200만원 이상'];

const STEP_LABELS = ['도시 선택', '여행 스타일', '예산', '여행 기간'];

interface Props {
  onClose: () => void;
  onGenerated: (days: DayPlan[], meta?: { cities: string[] }) => void;
}

const AIGenerateModal = ({ onClose, onGenerated }: Props) => {
  const [step, setStep] = useState(0);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<TravelStyle[]>([]);
  const [selectedBudget, setSelectedBudget] = useState<TravelBudget | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<TripDuration | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleCity = (city: string) => {
    setSelectedCities((prev) =>
      prev.includes(city)
        ? prev.filter((c) => c !== city)
        : prev.length < 3
        ? [...prev, city]
        : prev
    );
  };

  const toggleStyle = (style: TravelStyle) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleNext = () => {
    if (step < 3) setStep((s) => s + 1);
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => s - 1);
  };

  const handleGenerate = async () => {
    if (!selectedDuration) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await generateAIPlan({ cities: selectedCities, styles: selectedStyles, duration: selectedDuration,budgetRange: selectedBudget ?? '', });
      console.log('[AI 응답 원본]', res.data);
      const days = convertAIResponseToDays(res.data);
      onGenerated(days, { cities: selectedCities });
      onClose();
    } catch (err: unknown) {
      console.error('[AI 일정 생성 실패]', err);
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 403 || status === 401) {
        setError('로그인이 필요해요. 다시 로그인해 주세요.');
      } else {
        setError('일정 생성에 실패했어요. 다시 시도해 주세요.');
      }
      setIsLoading(false);
    }
  };

  const canProceed =
    (step === 0 && selectedCities.length > 0) ||
    (step === 1 && selectedStyles.length > 0) ||
    (step === 2 && selectedBudget !== null) ||
    (step === 3 && selectedDuration !== null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={isLoading ? undefined : onClose} />

      {/* dialog */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl mx-4 flex flex-col max-h-[90vh] overflow-hidden">

        {/* 헤더 */}
        <div className="flex items-center justify-between px-8 pt-7 pb-4 shrink-0">
          <div>
            <h2 className="font-gaegu font-bold text-3xl text-gray-800">AI 일정 생성</h2>
            <p className="font-gaegu text-gray-400 text-sm mt-0.5">
              {isLoading && 'AI가 최적의 여행 일정을 만들고 있어요'}
              {!isLoading && step === 0 && '도시는 최대 3곳까지 선택 가능해요'}
              {!isLoading && step === 1 && '원하는 여행 스타일을 모두 선택해 주세요'}
              {!isLoading && step === 2 && '예산 범위를 선택해 주세요'}
              {!isLoading && step === 3 && '여행 기간을 선택해 주세요'}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className={`p-2 hover:bg-gray-100 rounded-full transition-colors ${isLoading ? 'opacity-0 pointer-events-none' : ''}`}
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* 스텝 인디케이터 */}
        {!isLoading && (
          <div className="flex items-center gap-2 px-8 pb-5 shrink-0">
            {STEP_LABELS.map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-gaegu font-bold transition-colors ${
                      i <= step ? 'bg-[#759AD2] text-white' : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {i + 1}
                  </div>
                  <span className={`font-gaegu text-sm ${i === step ? 'text-[#759AD2] font-bold' : 'text-gray-400'}`}>
                    {label}
                  </span>
                </div>
                {i < STEP_LABELS.length - 1 && (
                  <div className={`w-8 h-px ${i < step ? 'bg-[#759AD2]' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        )}

        <div className="w-full h-px bg-gray-100 shrink-0" />

        {/* 콘텐츠 */}
        <div className="flex-1 overflow-y-auto px-8 py-6">

          {/* 로딩 화면 */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center gap-8 py-10">
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 rounded-full border-4 border-[#759AD2]/20" />
                <div className="absolute inset-0 rounded-full border-4 border-[#759AD2] border-t-transparent animate-spin" />
                <div className="absolute inset-3 rounded-full border-4 border-sky-300/30 border-b-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
              </div>
              <div className="text-center">
                <p className="font-gaegu font-bold text-2xl text-gray-800 mb-1">AI가 일정을 짜고 있어요</p>
                <p className="font-gaegu text-gray-400 text-base">맞춤 여행 일정을 생성 중이에요. 잠깐만 기다려 주세요!</p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {selectedCities.map((c) => (
                  <span key={c} className="px-4 py-1.5 bg-[#759AD2]/20 text-[#3561FF] rounded-full font-gaegu text-sm font-bold">{c}</span>
                ))}
                {selectedBudget && (
                  <span className="px-4 py-1.5 bg-emerald-50 text-emerald-500 rounded-full font-gaegu text-sm">{selectedBudget}</span>
                )}
                {selectedDuration && (
                  <span className="px-4 py-1.5 bg-gray-100 text-gray-500 rounded-full font-gaegu text-sm">{selectedDuration}</span>
                )}
                {selectedStyles.slice(0, 3).map((s) => (
                  <span key={s} className="px-4 py-1.5 bg-sky-50 text-sky-500 rounded-full font-gaegu text-sm">{s}</span>
                ))}
                {selectedStyles.length > 3 && (
                  <span className="px-4 py-1.5 bg-sky-50 text-sky-500 rounded-full font-gaegu text-sm">+{selectedStyles.length - 3}개</span>
                )}
              </div>
            </div>
          )}

          {/* Step 0: 도시 선택 */}
          {!isLoading && step === 0 && (
            <div className="flex flex-col gap-6">
              <div>
                <p className="font-gaegu font-bold text-lg text-gray-600 mb-3">일본</p>
                <div className="grid grid-cols-3 gap-3">
                  {JAPAN_CITIES.map((city) => (
                    <button
                      key={city}
                      onClick={() => toggleCity(city)}
                      className={`h-16 rounded-2xl flex items-center justify-center transition-all font-gaegu font-bold text-2xl ${
                        selectedCities.includes(city)
                          ? 'bg-[#759AD2]/30 ring-2 ring-[#759AD2] text-[#3561FF]'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>
              
              {selectedCities.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {selectedCities.map((c) => (
                    <span key={c} className="px-3 py-1 bg-[#759AD2]/20 text-[#3561FF] rounded-full font-gaegu text-sm">
                      {c}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <span className="text-sm">⚠️</span>
                <p className="font-gaegu text-amber-500 text-sm">카테고리를 많이 선택할수록 일정 생성 시간이 길어질 수 있어요</p>
              </div>
            </div>
          )}

          {/* Step 1: 스타일 선택 */}
          {!isLoading && step === 1 && (
            <div className="grid grid-cols-4 gap-3">
              {STYLES.slice(0, 4).map((style) => (
                <button
                  key={style}
                  onClick={() => toggleStyle(style)}
                  className={`h-20 rounded-2xl flex items-center justify-center transition-all font-gaegu font-bold text-base ${
                    selectedStyles.includes(style)
                      ? 'bg-[#759AD2]/30 ring-2 ring-[#759AD2] text-[#3561FF]'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {style}
                </button>
              ))}
              {STYLES.slice(4).map((style) => (
                <button
                  key={style}
                  onClick={() => toggleStyle(style)}
                  className={`h-20 rounded-2xl flex items-center justify-center transition-all font-gaegu font-bold text-base ${
                    selectedStyles.includes(style)
                      ? 'bg-[#759AD2]/30 ring-2 ring-[#759AD2] text-[#3561FF]'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          )}

          {/* Step 2: 예산 선택 */}
          {!isLoading && step === 2 && (
            <div className="grid grid-cols-2 gap-3">
              {BUDGETS.map((budget) => (
                <button
                  key={budget}
                  onClick={() => setSelectedBudget(budget)}
                  className={`h-20 rounded-2xl flex items-center justify-center transition-all font-gaegu font-bold text-xl ${
                    selectedBudget === budget
                      ? 'bg-[#759AD2]/30 ring-2 ring-[#759AD2] text-[#3561FF]'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {budget}
                </button>
              ))}
            </div>
          )}

          {/* Step 3: 기간 선택 */}
          {!isLoading && step === 3 && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-3">
                {DURATIONS.map((duration) => (
                  <button
                    key={duration}
                    onClick={() => setSelectedDuration(duration)}
                    className={`h-16 rounded-2xl flex items-center justify-center transition-all font-gaegu font-bold text-xl ${
                      selectedDuration === duration
                        ? 'bg-[#759AD2]/30 ring-2 ring-[#759AD2] text-[#3561FF]'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {duration}
                  </button>
                ))}
              </div>
              {error && (
                <p className="font-gaegu text-red-400 text-sm text-center">{error}</p>
              )}
            </div>
          )}
        </div>

        {/* 푸터 버튼 */}
        {!isLoading && (
          <div className="flex items-center justify-between px-8 py-5 border-t border-gray-100 shrink-0">
            <button
              onClick={step === 0 ? onClose : handleBack}
              className="px-6 py-2.5 rounded-full font-gaegu text-gray-500 hover:bg-gray-100 transition-colors"
            >
              {step === 0 ? '취소' : '이전'}
            </button>
            {step < 3 ? (
              <button
                onClick={handleNext}
                disabled={!canProceed}
                className="px-8 py-2.5 bg-[#759AD2] text-white rounded-full font-gaegu font-bold hover:bg-[#5a80c0] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                다음
              </button>
            ) : (
              <button
                onClick={handleGenerate}
                disabled={!canProceed}
                className="px-8 py-2.5 bg-sky-400 text-white rounded-full font-gaegu font-bold hover:bg-sky-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                AI 일정 생성하기
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIGenerateModal;
