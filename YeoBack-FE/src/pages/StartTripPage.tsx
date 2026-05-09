import React, { useState } from 'react';
import { Calendar, Users } from 'lucide-react';
import type { DateRange } from 'react-day-picker';
import Header from '../components/layout/Header';
import DateRangePicker from '../components/DateRangePicker';

type TabType = '항공권' | '숙소' | '관광지';

const ACCOMMODATION_TYPES = ['전체', '호텔', '모텔', '펜션', '게스트하우스', '리조트'];
const ATTRACTION_CATEGORIES = ['전체', '자연', '문화', '체험', '쇼핑', '맛집'];

const StartTripPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>('항공권');

  // 공통 필터
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [people, setPeople] = useState('');

  // 항공권 필터
  const [flightFrom, setFlightFrom] = useState('');
  const [flightTo, setFlightTo] = useState('');
  const [flightBudgetMin, setFlightBudgetMin] = useState('');
  const [flightBudgetMax, setFlightBudgetMax] = useState('');

  // 숙소 필터
  const [accRegion, setAccRegion] = useState('');
  const [accType, setAccType] = useState('전체');
  const [accBudgetMin, setAccBudgetMin] = useState('');
  const [accBudgetMax, setAccBudgetMax] = useState('');

  // 관광지 필터
  const [attrRegion, setAttrRegion] = useState('');
  const [attrCategory, setAttrCategory] = useState('전체');
  const [attrBudgetMin, setAttrBudgetMin] = useState('');
  const [attrBudgetMax, setAttrBudgetMax] = useState('');

  const inputCls = 'flex-1 font-gaegu text-xl text-gray-700 bg-transparent outline-none placeholder-gray-300 min-w-0';
  const selectCls = 'flex-1 font-gaegu text-xl text-gray-700 bg-transparent outline-none cursor-pointer min-w-0';
  const dividerCls = 'w-px h-6 bg-gray-200 mx-4 shrink-0';

  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center">
      <Header />

      <main className="w-full max-w-6xl px-6 py-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-lg flex flex-col">

          {/* 날짜 · 인원수 필터 바 */}
          <div className="w-full flex items-center border border-gray-300 rounded-full bg-white px-6 py-3 mb-6">
            <Calendar size={24} className="text-gray-500 shrink-0 mr-3" />
            <DateRangePicker range={dateRange} onChange={setDateRange} />
            <div className={dividerCls} />
            <Users size={24} className="text-gray-500 shrink-0 mr-3" />
            <input
              type="number"
              min={1}
              max={99}
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              placeholder="인원수"
              className={`${inputCls} w-20`}
            />
            <span className="font-gaegu text-xl text-gray-500 ml-1 shrink-0">명</span>
          </div>

          {/* 탭: 항공권 / 숙소 / 관광지 */}
          <div className="flex items-center gap-6 mb-6">
            {(['항공권', '숙소', '관광지'] as TabType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg border font-gaegu text-lg tracking-widest transition-colors ${
                  activeTab === tab
                    ? 'bg-gray-800 text-white border-gray-800'
                    : 'bg-white text-gray-500 border-gray-300 hover:border-gray-500'
                }`}
              >
                {activeTab === tab && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
                {tab}
              </button>
            ))}
          </div>

          {/* 항공권 필터 */}
          {activeTab === '항공권' && (
            <>
              <div className="w-full flex items-center border border-gray-300 rounded-full bg-white px-8 py-3 mb-4">
                <span className="font-gaegu text-xl text-gray-500 shrink-0 mr-3">출발 :</span>
                <input
                  type="text"
                  value={flightFrom}
                  onChange={(e) => setFlightFrom(e.target.value)}
                  placeholder="출발지 입력"
                  className={inputCls}
                />
                <div className={dividerCls} />
                <span className="font-gaegu text-xl text-gray-500 shrink-0 mr-3">도착 :</span>
                <input
                  type="text"
                  value={flightTo}
                  onChange={(e) => setFlightTo(e.target.value)}
                  placeholder="도착지 입력"
                  className={inputCls}
                />
              </div>
              <div className="w-full flex items-center border border-gray-300 rounded-full bg-white px-8 py-3 mb-10">
                <span className="font-gaegu text-xl text-gray-500 shrink-0 mr-3">예산 :</span>
                <input
                  type="number"
                  min={0}
                  value={flightBudgetMin}
                  onChange={(e) => setFlightBudgetMin(e.target.value)}
                  placeholder="최소"
                  className={inputCls}
                />
                <span className="font-gaegu text-xl text-gray-400 mx-4 shrink-0">~</span>
                <input
                  type="number"
                  min={0}
                  value={flightBudgetMax}
                  onChange={(e) => setFlightBudgetMax(e.target.value)}
                  placeholder="최대"
                  className={inputCls}
                />
                <span className="font-gaegu text-xl text-gray-500 ml-2 shrink-0">원</span>
              </div>
            </>
          )}

          {/* 숙소 필터 */}
          {activeTab === '숙소' && (
            <>
              <div className="w-full flex items-center border border-gray-300 rounded-full bg-white px-8 py-3 mb-4">
                <span className="font-gaegu text-xl text-gray-500 shrink-0 mr-3">지역 :</span>
                <input
                  type="text"
                  value={accRegion}
                  onChange={(e) => setAccRegion(e.target.value)}
                  placeholder="지역 입력"
                  className={inputCls}
                />
                <div className={dividerCls} />
                <span className="font-gaegu text-xl text-gray-500 shrink-0 mr-3">유형 :</span>
                <select
                  value={accType}
                  onChange={(e) => setAccType(e.target.value)}
                  className={selectCls}
                >
                  {ACCOMMODATION_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="w-full flex items-center border border-gray-300 rounded-full bg-white px-8 py-3 mb-10">
                <span className="font-gaegu text-xl text-gray-500 shrink-0 mr-3">예산 :</span>
                <input
                  type="number"
                  min={0}
                  value={accBudgetMin}
                  onChange={(e) => setAccBudgetMin(e.target.value)}
                  placeholder="최소"
                  className={inputCls}
                />
                <span className="font-gaegu text-xl text-gray-400 mx-4 shrink-0">~</span>
                <input
                  type="number"
                  min={0}
                  value={accBudgetMax}
                  onChange={(e) => setAccBudgetMax(e.target.value)}
                  placeholder="최대"
                  className={inputCls}
                />
                <span className="font-gaegu text-xl text-gray-500 ml-2 shrink-0">원</span>
              </div>
            </>
          )}

          {/* 관광지 필터 */}
          {activeTab === '관광지' && (
            <>
              <div className="w-full flex items-center border border-gray-300 rounded-full bg-white px-8 py-3 mb-4">
                <span className="font-gaegu text-xl text-gray-500 shrink-0 mr-3">지역 :</span>
                <input
                  type="text"
                  value={attrRegion}
                  onChange={(e) => setAttrRegion(e.target.value)}
                  placeholder="지역 입력"
                  className={inputCls}
                />
                <div className={dividerCls} />
                <span className="font-gaegu text-xl text-gray-500 shrink-0 mr-3">카테고리 :</span>
                <select
                  value={attrCategory}
                  onChange={(e) => setAttrCategory(e.target.value)}
                  className={selectCls}
                >
                  {ATTRACTION_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="w-full flex items-center border border-gray-300 rounded-full bg-white px-8 py-3 mb-10">
                <span className="font-gaegu text-xl text-gray-500 shrink-0 mr-3">예산 :</span>
                <input
                  type="number"
                  min={0}
                  value={attrBudgetMin}
                  onChange={(e) => setAttrBudgetMin(e.target.value)}
                  placeholder="최소"
                  className={inputCls}
                />
                <span className="font-gaegu text-xl text-gray-400 mx-4 shrink-0">~</span>
                <input
                  type="number"
                  min={0}
                  value={attrBudgetMax}
                  onChange={(e) => setAttrBudgetMax(e.target.value)}
                  placeholder="최대"
                  className={inputCls}
                />
                <span className="font-gaegu text-xl text-gray-500 ml-2 shrink-0">원</span>
              </div>
            </>
          )}

          {/* 추천 리스트 */}
          <div className="w-full">
            <h2 className="font-gaegu text-2xl tracking-widest mb-6 text-gray-700">
              {activeTab === '항공권' && '추천 항공권'}
              {activeTab === '숙소' && '추천 숙소'}
              {activeTab === '관광지' && '추천 관광지'}
            </h2>
            <div className="grid grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="bg-gray-100 rounded-2xl h-80 border border-gray-200 shadow-sm"
                />
              ))}
            </div>
          </div>

        </div>
      </main>

      <footer className="mt-auto py-8">
        <span className="font-gaegu text-gray-400 tracking-[0.5em]">white space</span>
      </footer>
    </div>
  );
};

export default StartTripPage;
