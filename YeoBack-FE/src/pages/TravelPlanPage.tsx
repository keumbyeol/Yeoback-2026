import { useState, lazy, Suspense, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Plane, BookOpen, User, Plus, X, MapPin, ShoppingCart, Heart, Search, GripVertical } from 'lucide-react';
import type { Place, DayPlan, ViewMode, TemplateMode, SidebarPanel, PlaceCategory, TravelStyle, TripDuration } from '../types/travel';
import { savePlan, searchPlaces, getMyPlans, getPlanById } from '../apis/travel';
import type { TravelPlan } from '../types/travel';
import AIGenerateModal from '../components/AIGenerateModal';

const TravelMap = lazy(() => import('../components/TravelMap'));

// 샘플 장소 데이터 (백엔드 연동 전 더미)
const SAMPLE_PLACES: Place[] = [
  { id: 'p1', name: '아사쿠사', category: '관광지', address: '도쿄 아사쿠사', lat: 35.7148, lng: 139.7967, rating: 4.8, entranceFee: 0 },
  { id: 'p2', name: '스카이트리', category: '관광지', address: '도쿄 스미다', lat: 35.7101, lng: 139.8107, rating: 4.9, entranceFee: 2100 },
  { id: 'p3', name: '시부야 스크램블', category: '관광지', address: '도쿄 시부야', lat: 35.6595, lng: 139.7004, rating: 4.7, entranceFee: 0 },
  { id: 'p4', name: '라멘 나기', category: '식당', address: '도쿄 신주쿠', lat: 35.6938, lng: 139.7034, rating: 4.6, entranceFee: 0 },
];

const SEARCH_RESULTS: Place[] = [
  { id: 's1', name: '경복궁', category: '관광지', address: '서울 종로구', lat: 37.5796, lng: 126.9770, rating: 4.8, entranceFee: 3000 },
  { id: 's2', name: '명동 순대국', category: '식당', address: '서울 중구', lat: 37.5636, lng: 126.9840, rating: 4.5, entranceFee: 0 },
  { id: 's3', name: '롯데호텔', category: '숙소', address: '서울 중구', lat: 37.5650, lng: 126.9820, rating: 4.7, entranceFee: 0 },
  { id: 's4', name: 'K-Style Hub', category: '체험', address: '서울 종로구', lat: 37.5700, lng: 126.9780, rating: 4.3, entranceFee: 5000 },
];

const SAVED_TRIPS_DUMMY = [
  { id: 't1', title: '도쿄 여행', createdAt: '2026.02.02', duration: '3박 4일', place: '도쿄' },
  { id: 't2', title: '오사카 여행', createdAt: '2026.03.15', duration: '2박 3일', place: '오사카' },
];

const CATEGORY_COLORS: Record<PlaceCategory, string> = {
  관광지: 'bg-blue-200 text-blue-700',
  식당: 'bg-orange-200 text-orange-700',
  숙소: 'bg-purple-200 text-purple-700',
  체험: 'bg-green-200 text-green-700',
};

const TravelPlanPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const locationState = location.state as { generatedDays?: DayPlan[] } | null;

  const citiesParam = searchParams.get('cities') ?? '도쿄';
  const planId = searchParams.get('planId');
  const durationParam = (searchParams.get('duration') ?? '3박 4일') as TripDuration;
  const stylesParam = (searchParams.get('styles') ?? '').split(',').filter(Boolean) as TravelStyle[];
  const planTitle = `${citiesParam} 여행`;

  const [viewMode, setViewMode] = useState<ViewMode>('타임라인');
  const [templateMode, setTemplateMode] = useState<TemplateMode>('리스트');
  const [sidebarPanel, setSidebarPanel] = useState<SidebarPanel>(null);
  const [activeDay, setActiveDay] = useState(0);
  const [isPlanLoading, setIsPlanLoading] = useState(!!planId);
  const [planLoadError, setPlanLoadError] = useState<string | null>(null);
  const [days, setDays] = useState<DayPlan[]>(
    locationState?.generatedDays
      ? locationState.generatedDays
      : planId
      ? []
      : [
          { day: 1, places: [SAMPLE_PLACES[0], SAMPLE_PLACES[1]] },
          { day: 2, places: [SAMPLE_PLACES[2], SAMPLE_PLACES[3]] },
          { day: 3, places: [] },
        ]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<PlaceCategory | '전체'>('전체');
  const [cartItems, setCartItems] = useState<Place[]>([]);
  const [note, setNote] = useState('');
  const [searchResults, setSearchResults] = useState<Place[]>(SEARCH_RESULTS);
  const [savedTrips, setSavedTrips] = useState(SAVED_TRIPS_DUMMY);
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingTrips, setIsLoadingTrips] = useState(false);
  const [likedPlaces, setLikedPlaces] = useState<Set<string>>(new Set());
  const [cartQuery, setCartQuery] = useState('');
  const [guidebookQuery, setGuidebookQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showAIModal, setShowAIModal] = useState(false);
  const dragIdx = useRef<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [editingCell, setEditingCell] = useState<{ placeId: string; field: string } | null>(null);

  useEffect(() => {
    if (!planId) return;
    setIsPlanLoading(true);
    getPlanById(planId)
      .then((res) => {
        setDays(res.data.days);
        setActiveDay(0);
        if (res.data.startDate) setStartDate(res.data.startDate);
        if (res.data.endDate) setEndDate(res.data.endDate);
      })
      .catch(() => setPlanLoadError('일정을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'))
      .finally(() => setIsPlanLoading(false));
  }, [planId]);

  const toggleLike = (placeId: string) => {
    setLikedPlaces((prev) => {
      const next = new Set(prev);
      next.has(placeId) ? next.delete(placeId) : next.add(placeId);
      return next;
    });
  };

  const currentDayPlaces = days[activeDay]?.places ?? [];
  const allPlaces = days.flatMap((d) => d.places);

  const addDay = () => {
    setDays((prev) => [...prev, { day: prev.length + 1, places: [] }]);
    setActiveDay(days.length);
  };

  const addPlace = (place: Place) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === activeDay && !d.places.find((p) => p.id === place.id)
          ? { ...d, places: [...d.places, place] }
          : d
      )
    );
    setSidebarPanel(null);
  };

  const reorderPlaces = (fromIdx: number, toIdx: number) => {
    setDays((prev) =>
      prev.map((d, i) => {
        if (i !== activeDay) return d;
        const places = [...d.places];
        const [moved] = places.splice(fromIdx, 1);
        places.splice(toIdx, 0, moved);
        return { ...d, places };
      })
    );
  };

  const handleDragStart = (idx: number) => {
    dragIdx.current = idx;
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setDragOverIdx(idx);
  };

  const handleDrop = (toIdx: number) => {
    if (dragIdx.current !== null && dragIdx.current !== toIdx) {
      reorderPlaces(dragIdx.current, toIdx);
    }
    dragIdx.current = null;
    setDragOverIdx(null);
  };

  const handleDragEnd = () => {
    dragIdx.current = null;
    setDragOverIdx(null);
  };

  const updatePlace = (placeId: string, field: string, value: string | number) => {
    setDays((prev) =>
      prev.map((d) => ({
        ...d,
        places: d.places.map((p) =>
          p.id === placeId ? { ...p, [field]: value } : p
        ),
      }))
    );
  };

  const movePlaceToDay = (placeId: string, toDayIdx: number) => {
    setDays((prev) => {
      let place: Place | undefined;
      const next = prev.map((d) => {
        const found = d.places.find((p) => p.id === placeId);
        if (found) {
          place = found;
          return { ...d, places: d.places.filter((p) => p.id !== placeId) };
        }
        return d;
      });
      if (!place) return prev;
      const moved = place;
      return next.map((d, i) =>
        i === toDayIdx ? { ...d, places: [...d.places, moved] } : d
      );
    });
  };

  const addNewPlaceToTable = () => {
    const newPlace: Place = {
      id: `new_${Date.now()}`,
      name: '새 장소',
      category: '관광지',
      address: '',
      lat: 0,
      lng: 0,
    };
    setDays((prev) =>
      prev.map((d, i) =>
        i === activeDay ? { ...d, places: [...d.places, newPlace] } : d
      )
    );
    setTimeout(() => setEditingCell({ placeId: newPlace.id, field: 'name' }), 30);
  };

  const removePlaceAnyDay = (placeId: string) => {
    setDays((prev) =>
      prev.map((d) => ({ ...d, places: d.places.filter((p) => p.id !== placeId) }))
    );
  };

  const removePlace = (placeId: string) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === activeDay ? { ...d, places: d.places.filter((p) => p.id !== placeId) } : d
      )
    );
  };

  const addToCart = (place: Place) => {
    setCartItems((prev) =>
      prev.find((p) => p.id === place.id) ? prev : [...prev, place]
    );
  };

  const removeFromCart = (placeId: string) => {
    setCartItems((prev) => prev.filter((p) => p.id !== placeId));
  };

  const filteredSearch = searchResults.filter((p) => {
    const matchCat = searchCategory === '전체' || p.category === searchCategory;
    const matchQuery = !searchQuery || p.name.includes(searchQuery) || p.address.includes(searchQuery);
    return matchCat && matchQuery;
  });

  const handleSearchPlaces = async () => {
    setIsSearching(true);
    try {
      const res = await searchPlaces({ query: searchQuery, category: searchCategory === '전체' ? undefined : searchCategory, city: citiesParam });
      setSearchResults(res.data);
    } catch {
      setSearchResults(SEARCH_RESULTS);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await savePlan({
        title: planTitle,
        cities: citiesParam.split(','),
        duration: durationParam,
        styles: stylesParam,
        days,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      alert('저장되었습니다.');
    } catch {
      alert('저장에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadMyPlans = async () => {
    if (sidebarPanel === '여행 불러오기') {
      setSidebarPanel(null);
      return;
    }
    setIsLoadingTrips(true);
    setSidebarPanel('여행 불러오기');
    try {
      const res = await getMyPlans();
      setSavedTrips(
        res.data.map((p: TravelPlan) => ({
          id: p.id,
          title: p.title,
          createdAt: p.createdAt,
          duration: p.duration,
          place: p.cities.join(', '),
        }))
      );
    } catch {
      setSavedTrips(SAVED_TRIPS_DUMMY);
    } finally {
      setIsLoadingTrips(false);
    }
  };

  const toggleSidebar = (panel: SidebarPanel) => {
    setSidebarPanel((prev) => (prev === panel ? null : panel));
  };

  return (
    <div className="min-h-screen bg-sky-100 flex flex-col">
      {showAIModal && (
        <AIGenerateModal
          onClose={() => setShowAIModal(false)}
          onGenerated={(generatedDays) => {
            setDays(generatedDays);
            setActiveDay(0);
            setViewMode('타임라인');
            setTemplateMode('리스트');
          }}
        />
      )}
      {/* 헤더 */}
      <header className="w-full px-8 py-4">
        <div className="max-w-full flex items-center justify-between">
          <button onClick={() => navigate('/')} className="text-xl font-bold text-gray-800 opacity-30 font-gaegu hover:opacity-60 transition-opacity">여백</button>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/start-trip')} className="p-2 rounded-full hover:bg-gray-100">
              <Plane size={20} className="text-gray-700" />
            </button>
            <button onClick={() => navigate('/my-plans')} className="p-2 rounded-full hover:bg-gray-100">
              <BookOpen size={20} className="text-gray-700" />
            </button>
            <button onClick={() => navigate('/mypage')} className="p-2 rounded-full hover:bg-gray-100">
              <User size={20} className="text-gray-700" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 px-4 pb-6 gap-4 max-w-full">
        {/* 왼쪽 사이드바 */}
        <aside className="w-52 shrink-0 bg-[#EAF5FE] rounded-2xl p-4 flex flex-col gap-2 shadow-sm">
          {/* 뷰 탭 */}
          <div className="flex flex-col gap-1 mb-2">
            {(['타임라인', '노트', '데이터'] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`w-full text-left px-4 py-2 rounded-lg font-gaegu font-bold text-lg transition-all ${
                  viewMode === mode
                    ? 'bg-[#0023EC]/20 text-[#0023EC] shadow-sm'
                    : 'text-gray-400 hover:bg-white/70 hover:text-gray-700'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="w-full h-px bg-gray-300 mb-2" />

          {/* 템플릿 변경 (타임라인 탭에서만) */}
          {viewMode === '타임라인' && (
            <button
              onClick={() => setTemplateMode((t) => (t === '리스트' ? '지도' : '리스트'))}
              className="text-left px-4 py-2 font-gaegu text-base text-gray-600 hover:text-gray-900 hover:bg-white/60 rounded-lg transition-colors"
            >
              템플릿 변경 ({templateMode === '리스트' ? '→ 지도' : '→ 리스트'})
            </button>
          )}

          <div className="w-full h-px bg-gray-300 mb-1" />

          {/* 액션 메뉴 */}
          {[
            { label: 'AI 추천 일정 생성하기', action: () => setShowAIModal(true) },
            { label: '장소 검색', action: () => toggleSidebar('장소 검색') },
            { label: '여행 불러오기', action: handleLoadMyPlans },
            { label: '가이드북', action: () => toggleSidebar('가이드북') },
            { label: '장바구니', action: () => toggleSidebar('장바구니') },
            { label: isSaving ? '저장 중...' : '저장하기', action: handleSave },
            { label: '일행 추가+', action: () => alert('일행 추가 기능은 준비 중입니다.') },
          ].map(({ label, action }) => (
            <button
              key={label}
              onClick={action}
              className={`text-left px-4 py-2 font-gaegu text-sm rounded-lg transition-colors ${
                sidebarPanel === label
                  ? 'bg-[#759AD2]/30 text-[#3561FF] font-bold'
                  : 'text-gray-600 hover:bg-white/60 hover:text-gray-900'
              }`}
            >
              {label}
            </button>
          ))}
        </aside>

        {/* 슬라이드 패널 */}
        {sidebarPanel && (
          <div className="w-72 shrink-0 bg-white rounded-2xl shadow-lg p-4 flex flex-col gap-3 overflow-y-auto max-h-[calc(100vh-140px)]">
            <div className="flex items-center justify-between mb-1">
              <span className="font-gaegu font-bold text-lg">{sidebarPanel}</span>
              <button onClick={() => setSidebarPanel(null)} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={16} />
              </button>
            </div>

            {/* 장소 검색 패널 */}
            {sidebarPanel === '장소 검색' && (
              <>
                <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2 gap-2">
                  <Search size={16} className="text-gray-400 shrink-0" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearchPlaces()}
                    placeholder="장소 이름 검색"
                    className="flex-1 font-gaegu text-sm outline-none"
                  />
                  <button
                    onClick={handleSearchPlaces}
                    disabled={isSearching}
                    className="shrink-0 text-xs font-gaegu text-[#759AD2] hover:text-[#5a80c0] disabled:opacity-40"
                  >
                    {isSearching ? '검색 중' : '검색'}
                  </button>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {(['전체', '관광지', '식당', '숙소', '체험'] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSearchCategory(cat)}
                      className={`px-3 py-1 rounded-full font-gaegu text-xs transition-colors ${
                        searchCategory === cat
                          ? 'bg-[#759AD2] text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-2">
                  {filteredSearch.map((place) => (
                    <div key={place.id} className="border border-gray-100 rounded-xl p-3 flex gap-3 items-start">
                      <div className="w-14 h-14 bg-gray-100 rounded-lg shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 mb-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-gaegu ${CATEGORY_COLORS[place.category]}`}>
                            {place.category}
                          </span>
                        </div>
                        <p className="font-gaegu font-bold text-sm truncate">{place.name}</p>
                        <p className="font-gaegu text-xs text-gray-400 flex items-center gap-1">
                          <MapPin size={10} /> {place.address}
                        </p>
                        {place.entranceFee !== undefined && (
                          <p className="font-gaegu text-xs text-gray-400">
                            입장료: {place.entranceFee === 0 ? '무료' : `${place.entranceFee.toLocaleString()}원`}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <button onClick={() => addPlace(place)} className="p-1.5 bg-[#759AD2] rounded-lg hover:bg-[#5a80c0]">
                          <Plus size={14} className="text-white" />
                        </button>
                        <button onClick={() => addToCart(place)} className="p-1.5 bg-gray-100 rounded-lg hover:bg-gray-200">
                          <ShoppingCart size={14} className="text-gray-600" />
                        </button>
                        <button onClick={() => toggleLike(place.id)} className="p-1.5 bg-gray-100 rounded-lg hover:bg-red-50">
                          <Heart size={14} className={likedPlaces.has(place.id) ? 'text-red-400 fill-red-400' : 'text-gray-400'} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* 여행 불러오기 패널 */}
            {sidebarPanel === '여행 불러오기' && (
              <div className="flex flex-col gap-3">
                {isLoadingTrips && (
                  <p className="font-gaegu text-sm text-gray-400 text-center py-4">불러오는 중...</p>
                )}
                {savedTrips.map((trip) => (
                  <button
                    key={trip.id}
                    onClick={() => navigate(`/travel-plan?cities=${encodeURIComponent(trip.place)}&planId=${trip.id}`)}
                    className="border border-gray-200 rounded-xl p-4 text-left hover:bg-gray-50 transition-colors"
                  >
                    <p className="font-gaegu font-bold text-base">{trip.title}</p>
                    <p className="font-gaegu text-xs text-gray-400">생성 일자: {trip.createdAt}</p>
                    <p className="font-gaegu text-xs text-gray-400">여행 일정: {trip.duration}</p>
                    <p className="font-gaegu text-xs text-gray-400">장소: {trip.place}</p>
                  </button>
                ))}
              </div>
            )}

            {/* 가이드북 패널 */}
            {sidebarPanel === '가이드북' && (
              <div className="flex flex-col gap-3">
                <div className="border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen size={20} className="text-[#759AD2]" />
                    <p className="font-gaegu font-bold text-base">{planTitle}</p>
                  </div>
                  <p className="font-gaegu text-sm text-gray-500">여행 일정: {days.length}일</p>
                  <p className="font-gaegu text-sm text-gray-500">장소: {citiesParam}</p>
                  <p className="font-gaegu text-sm text-gray-500">총 장소 수: {allPlaces.length}곳</p>
                </div>
                <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2 gap-2">
                  <Search size={16} className="text-gray-400 shrink-0" />
                  <input
                    value={guidebookQuery}
                    onChange={(e) => setGuidebookQuery(e.target.value)}
                    placeholder="장소명으로 검색"
                    className="flex-1 font-gaegu text-sm outline-none"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  {allPlaces
                    .filter((p) => !guidebookQuery || p.name.includes(guidebookQuery) || p.address.includes(guidebookQuery))
                    .map((p) => (
                      <div key={p.id} className="border border-gray-100 rounded-xl p-3">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-gaegu ${CATEGORY_COLORS[p.category]}`}>{p.category}</span>
                        </div>
                        <p className="font-gaegu font-bold text-sm">{p.name}</p>
                        <p className="font-gaegu text-xs text-gray-400 flex items-center gap-1">
                          <MapPin size={10} /> {p.address}
                        </p>
                      </div>
                    ))}
                  {allPlaces.filter((p) => !guidebookQuery || p.name.includes(guidebookQuery) || p.address.includes(guidebookQuery)).length === 0 && (
                    <p className="font-gaegu text-sm text-gray-400 text-center py-4">검색 결과가 없어요</p>
                  )}
                </div>
              </div>
            )}

            {/* 장바구니 패널 */}
            {sidebarPanel === '장바구니' && (
              <>
                <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2 gap-2">
                  <Search size={16} className="text-gray-400 shrink-0" />
                  <input
                    value={cartQuery}
                    onChange={(e) => setCartQuery(e.target.value)}
                    placeholder="장소 이름 검색"
                    className="flex-1 font-gaegu text-sm outline-none"
                  />
                </div>
                {cartItems.length === 0 ? (
                  <p className="font-gaegu text-sm text-gray-400 text-center py-6">장바구니가 비어 있어요</p>
                ) : (
                  cartItems.filter((p) => !cartQuery || p.name.includes(cartQuery) || p.address.includes(cartQuery)).map((place) => (
                    <div key={place.id} className="border border-gray-100 rounded-xl p-3 flex gap-3 items-start">
                      <div className="w-14 h-14 bg-gray-100 rounded-lg shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-gaegu ${CATEGORY_COLORS[place.category]}`}>
                          {place.category}
                        </span>
                        <p className="font-gaegu font-bold text-sm mt-1 truncate">{place.name}</p>
                        <p className="font-gaegu text-xs text-gray-400">{place.address}</p>
                      </div>
                      <div className="flex flex-col gap-1">
                        <button onClick={() => addPlace(place)} className="p-1.5 bg-[#759AD2] rounded-lg hover:bg-[#5a80c0]">
                          <Plus size={14} className="text-white" />
                        </button>
                        <button onClick={() => removeFromCart(place.id)} className="p-1.5 bg-gray-100 rounded-lg hover:bg-red-100">
                          <X size={14} className="text-gray-600" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        )}

        {/* 메인 콘텐츠 */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">

          {/* 상단 날짜/탭 바 */}
          <div
            className="rounded-2xl px-6 py-4 shadow-md"
            style={{ background: 'rgba(226,241,255,0.7)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-gaegu font-bold text-xl text-gray-700">{planTitle}</span>
              <div className="flex items-center gap-1">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="font-gaegu text-sm text-gray-500 bg-transparent border-b border-gray-300 outline-none focus:border-[#759AD2] w-36"
                />
                <span className="font-gaegu text-sm text-gray-400">-</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="font-gaegu text-sm text-gray-500 bg-transparent border-b border-gray-300 outline-none focus:border-[#759AD2] w-36"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {days.map((d, i) => (
                <button
                  key={d.day}
                  onClick={() => setActiveDay(i)}
                  className="px-5 py-1.5 rounded-lg font-gaegu font-bold text-base transition-all"
                  style={{
                    background: activeDay === i ? 'rgba(53,97,255,0.6)' : 'rgba(193,206,255,0.6)',
                    color: activeDay === i ? 'white' : '#4a5568',
                  }}
                >
                  {d.day}일차
                </button>
              ))}
              <button
                onClick={addDay}
                className="px-4 py-1.5 rounded-lg font-gaegu text-base text-gray-500 hover:bg-white/60 transition-colors"
              >
                날짜 추가+
              </button>
            </div>
          </div>

          {/* AI 일정 로딩/에러 상태 */}
          {isPlanLoading && (
            <div className="flex-1 bg-white/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center gap-4 shadow-sm">
              <div className="w-12 h-12 rounded-full border-4 border-[#759AD2] border-t-transparent animate-spin" />
              <p className="font-gaegu text-xl text-gray-500">AI 일정을 불러오는 중이에요...</p>
            </div>
          )}
          {!isPlanLoading && planLoadError && (
            <div className="flex-1 bg-white/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center gap-3 shadow-sm">
              <p className="font-gaegu text-lg text-red-400">{planLoadError}</p>
              <button
                onClick={() => {
                  if (!planId) return;
                  setPlanLoadError(null);
                  setIsPlanLoading(true);
                  getPlanById(planId)
                    .then((res) => { setDays(res.data.days); setActiveDay(0); })
                    .catch(() => setPlanLoadError('일정을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'))
                    .finally(() => setIsPlanLoading(false));
                }}
                className="px-6 py-2 bg-[#759AD2] text-white font-gaegu rounded-full hover:bg-[#5a80c0] transition-colors"
              >
                다시 시도
              </button>
            </div>
          )}

          {/* 뷰 콘텐츠 */}
          {!isPlanLoading && !planLoadError && viewMode === '타임라인' && templateMode === '리스트' && (
            <div className="flex-1 flex gap-4">
            <div className="flex-1 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm overflow-y-auto" style={{ minHeight: '500px' }}>
              {currentDayPlaces.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                  <p className="font-gaegu text-lg mb-3">아직 장소가 없어요</p>
                  <button
                    onClick={() => setSidebarPanel('장소 검색')}
                    className="flex items-center gap-2 px-5 py-2 bg-[#759AD2] text-white rounded-full font-gaegu text-sm hover:bg-[#5a80c0] transition-colors"
                  >
                    <Plus size={16} /> 장소 추가하기
                  </button>
                </div>
              ) : (
                <div className="relative">
                  {/* 세로 타임라인 선 */}
                  <div
                    className="absolute left-4 top-6 bottom-6 w-0.5"
                    style={{ background: '#759AD2' }}
                  />
                  <div className="flex flex-col gap-4 pl-12">
                    {currentDayPlaces.map((place, idx) => (
                      <div
                        key={place.id}
                        className="relative"
                        draggable
                        onDragStart={() => handleDragStart(idx)}
                        onDragOver={(e) => handleDragOver(e, idx)}
                        onDrop={() => handleDrop(idx)}
                        onDragEnd={handleDragEnd}
                        style={{ opacity: dragIdx.current === idx ? 0.4 : 1 }}
                      >
                        {/* 원형 마커 */}
                        <div
                          className="absolute -left-[2.5rem] top-3 w-7 h-7 rounded-full flex items-center justify-center text-white font-gaegu font-bold text-sm z-10"
                          style={{ background: '#759AD2', border: '2px solid white', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}
                        >
                          {idx + 1}
                        </div>
                        {/* 장소 카드 */}
                        <div
                          className={`bg-white border rounded-2xl p-4 shadow-sm flex gap-4 items-start group hover:shadow-md transition-shadow ${
                            dragOverIdx === idx ? 'border-[#759AD2] border-2 bg-blue-50/30' : 'border-gray-100'
                          }`}
                        >
                          <GripVertical size={18} className="text-gray-300 shrink-0 mt-1 cursor-grab active:cursor-grabbing" />
                          <div className="w-20 h-20 bg-gray-100 rounded-xl shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`text-xs px-2 py-0.5 rounded-full font-gaegu ${CATEGORY_COLORS[place.category]}`}>
                                {place.category}
                              </span>
                              {place.rating && (
                                <span className="text-xs text-yellow-500 font-gaegu">★ {place.rating}</span>
                              )}
                            </div>
                            <p className="font-gaegu font-bold text-lg">{place.name}</p>
                            <p className="font-gaegu text-sm text-gray-400 flex items-center gap-1">
                              <MapPin size={12} /> {place.address}
                            </p>
                            {place.entranceFee !== undefined && (
                              <p className="font-gaegu text-sm text-gray-400">
                                입장료: {place.entranceFee === 0 ? '무료' : `${place.entranceFee.toLocaleString()}원`}
                              </p>
                            )}
                            {(place.seasonTip || place.recommendFood || place.clothingGuide) && (
                              <div className="mt-2 flex flex-col gap-0.5 border-t border-gray-100 pt-2">
                                {place.seasonTip && (
                                  <p className="font-gaegu text-xs text-sky-500">시즌 팁: {place.seasonTip}</p>
                                )}
                                {place.recommendFood && (
                                  <p className="font-gaegu text-xs text-orange-400">추천 음식: {place.recommendFood}</p>
                                )}
                                {place.clothingGuide && (
                                  <p className="font-gaegu text-xs text-purple-400">복장 가이드: {place.clothingGuide}</p>
                                )}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => removePlace(place.id)}
                            className="p-1.5 rounded-full hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X size={16} className="text-red-400" />
                          </button>
                        </div>
                        {/* 이동 화살표 */}
                        {idx < currentDayPlaces.length - 1 && (
                          <div className="absolute -left-[1.85rem] flex flex-col items-center" style={{ top: '5rem' }}>
                            <div className="w-0.5 h-4" style={{ background: '#759AD2' }} />
                            <div
                              className="w-0 h-0"
                              style={{
                                borderLeft: '4px solid transparent',
                                borderRight: '4px solid transparent',
                                borderTop: '6px solid #759AD2',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                    {/* 장소 추가 버튼 */}
                    <button
                      onClick={() => setSidebarPanel('장소 검색')}
                      className="flex items-center gap-2 px-5 py-3 border-2 border-dashed border-[#759AD2]/50 rounded-2xl text-[#759AD2] font-gaegu text-sm hover:border-[#759AD2] hover:bg-blue-50/30 transition-colors"
                    >
                      <Plus size={16} /> 장소 추가하기
                    </button>
                  </div>
                </div>
              )}
            </div>
              {/* 타임라인 지도 패널 */}
              <div className="w-80 shrink-0 rounded-2xl overflow-hidden shadow-sm" style={{ isolation: 'isolate' }}>
                <Suspense fallback={<div className="w-full bg-gray-100 rounded-2xl flex items-center justify-center font-gaegu text-gray-400" style={{ height: '500px' }}>지도 로딩 중...</div>}>
                  <TravelMap places={currentDayPlaces} />
                </Suspense>
              </div>
            </div>
          )}

          {/* 지도 뷰 */}
          {!isPlanLoading && !planLoadError && viewMode === '타임라인' && templateMode === '지도' && (
            <div className="flex-1 flex gap-4" style={{ minHeight: '500px' }}>
              {/* 좌측: 장소 목록 */}
              <div className="w-72 shrink-0 bg-white/80 rounded-2xl p-4 overflow-y-auto flex flex-col gap-3">
                <p className="font-gaegu font-bold text-base text-gray-700">{activeDay + 1}일차 장소</p>
                {currentDayPlaces.length === 0 ? (
                  <p className="font-gaegu text-sm text-gray-400">장소를 추가해 주세요</p>
                ) : (
                  currentDayPlaces.map((place, idx) => (
                    <div
                      key={place.id}
                      className={`flex items-center gap-3 p-3 bg-white border rounded-xl shadow-sm group cursor-grab active:cursor-grabbing ${
                        dragOverIdx === idx ? 'border-[#759AD2] border-2 bg-blue-50/30' : 'border-gray-100'
                      }`}
                      style={{ opacity: dragIdx.current === idx ? 0.4 : 1 }}
                      draggable
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={(e) => handleDragOver(e, idx)}
                      onDrop={() => handleDrop(idx)}
                      onDragEnd={handleDragEnd}
                    >
                      <GripVertical size={14} className="text-gray-300 shrink-0" />
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white font-gaegu font-bold text-sm shrink-0"
                        style={{ background: '#759AD2' }}
                      >
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-gaegu font-bold text-sm truncate">{place.name}</p>
                        <p className="font-gaegu text-xs text-gray-400 truncate">{place.address}</p>
                      </div>
                      <button
                        onClick={() => removePlace(place.id)}
                        className="p-1 rounded-full hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={14} className="text-red-400" />
                      </button>
                    </div>
                  ))
                )}
                <button
                  onClick={() => setSidebarPanel('장소 검색')}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-[#759AD2]/50 rounded-xl text-[#759AD2] font-gaegu text-sm hover:border-[#759AD2] transition-colors"
                >
                  <Plus size={14} /> 장소 추가
                </button>
              </div>
              {/* 우측: 지도 */}
              <div className="flex-1 rounded-2xl overflow-hidden shadow-sm" style={{ minHeight: '500px', isolation: 'isolate' }}>
                <Suspense fallback={<div className="w-full h-full bg-gray-100 rounded-2xl flex items-center justify-center font-gaegu text-gray-400">지도 로딩 중...</div>}>
                  <TravelMap places={currentDayPlaces} />
                </Suspense>
              </div>
            </div>
          )}

          {/* 노트 뷰 */}
          {!isPlanLoading && !planLoadError && viewMode === '노트' && (
            <div className="flex-1 flex gap-4" style={{ minHeight: '500px' }}>
              <div className="flex-1 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm flex flex-col">
                <p className="font-gaegu font-bold text-xl text-gray-700 mb-4">여행 노트</p>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="여행 메모를 자유롭게 작성해 보세요..."
                  className="flex-1 min-h-64 font-gaegu text-lg text-gray-700 bg-transparent resize-none outline-none placeholder-gray-300 leading-relaxed"
                />
              </div>
              <div className="w-80 shrink-0 rounded-2xl overflow-hidden shadow-sm" style={{ minHeight: '500px', isolation: 'isolate' }}>
                <Suspense fallback={<div className="w-full h-full bg-gray-100 flex items-center justify-center font-gaegu text-gray-400">지도 로딩 중...</div>}>
                  <TravelMap places={currentDayPlaces} />
                </Suspense>
              </div>
            </div>
          )}

          {/* 데이터 뷰 */}
          {!isPlanLoading && !planLoadError && viewMode === '데이터' && (
            <div className="flex-1 flex gap-4" style={{ minHeight: '500px' }}>
            <div className="flex-1 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm overflow-x-auto">
              <div className="flex items-center justify-between mb-4">
                <p className="font-gaegu font-bold text-xl text-gray-700">여행 데이터</p>
                <button
                  onClick={addNewPlaceToTable}
                  className="flex items-center gap-1 px-4 py-2 bg-[#759AD2] text-white rounded-full font-gaegu text-sm hover:bg-[#5a80c0] transition-colors"
                >
                  <Plus size={14} /> 행 추가
                </button>
              </div>
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border border-[#759AD2]/40 px-4 py-2 font-gaegu text-sm text-gray-600 bg-[#EAF5FE]">순서</th>
                    <th className="border border-[#759AD2]/40 px-4 py-2 font-gaegu text-sm text-gray-600 bg-[#EAF5FE]">장소명</th>
                    <th className="border border-[#759AD2]/40 px-4 py-2 font-gaegu text-sm text-gray-600 bg-[#EAF5FE]">카테고리</th>
                    <th className="border border-[#759AD2]/40 px-4 py-2 font-gaegu text-sm text-gray-600 bg-[#EAF5FE]">주소</th>
                    <th className="border border-[#759AD2]/40 px-4 py-2 font-gaegu text-sm text-gray-600 bg-[#EAF5FE]">입장료</th>
                    <th className="border border-[#759AD2]/40 px-4 py-2 font-gaegu text-sm text-gray-600 bg-[#EAF5FE]">평점</th>
                    <th className="border border-[#759AD2]/40 px-4 py-2 font-gaegu text-sm text-gray-600 bg-[#EAF5FE]">일차 이동</th>
                    <th className="border border-[#759AD2]/40 px-4 py-2 font-gaegu text-sm text-gray-600 bg-[#EAF5FE]">삭제</th>
                  </tr>
                </thead>
                <tbody>
                  {currentDayPlaces.map((p, orderIdx) => (
                    <tr key={p.id} className="hover:bg-[#EAF5FE]/40 transition-colors">
                      {/* 순서 */}
                      <td className="border border-[#759AD2]/30 px-4 py-2 font-gaegu text-sm text-center text-gray-400">
                        {orderIdx + 1}
                      </td>
                      {/* 장소명 */}
                      <td
                        className="border border-[#759AD2]/30 px-4 py-2 font-gaegu text-sm font-bold cursor-pointer hover:bg-blue-50/50 min-w-[120px]"
                        onClick={() => setEditingCell({ placeId: p.id, field: 'name' })}
                      >
                        {editingCell?.placeId === p.id && editingCell?.field === 'name' ? (
                          <input
                            autoFocus
                            value={p.name}
                            onChange={(e) => updatePlace(p.id, 'name', e.target.value)}
                            onBlur={() => setEditingCell(null)}
                            onKeyDown={(e) => e.key === 'Enter' && setEditingCell(null)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full outline-none font-gaegu text-sm font-bold bg-transparent border-b border-[#759AD2]"
                          />
                        ) : (
                          p.name
                        )}
                      </td>
                      {/* 카테고리 */}
                      <td className="border border-[#759AD2]/30 px-4 py-2 font-gaegu text-sm text-center">
                        {editingCell?.placeId === p.id && editingCell?.field === 'category' ? (
                          <select
                            autoFocus
                            value={p.category}
                            onChange={(e) => { updatePlace(p.id, 'category', e.target.value); setEditingCell(null); }}
                            onBlur={() => setEditingCell(null)}
                            className="font-gaegu text-xs outline-none bg-white border border-[#759AD2]/40 rounded px-1"
                          >
                            {(['관광지', '식당', '숙소', '체험'] as PlaceCategory[]).map((cat) => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs cursor-pointer hover:opacity-80 ${CATEGORY_COLORS[p.category]}`}
                            onClick={() => setEditingCell({ placeId: p.id, field: 'category' })}
                          >
                            {p.category}
                          </span>
                        )}
                      </td>
                      {/* 주소 */}
                      <td
                        className="border border-[#759AD2]/30 px-4 py-2 font-gaegu text-sm text-gray-500 cursor-pointer hover:bg-blue-50/50 min-w-[160px]"
                        onClick={() => setEditingCell({ placeId: p.id, field: 'address' })}
                      >
                        {editingCell?.placeId === p.id && editingCell?.field === 'address' ? (
                          <input
                            autoFocus
                            value={p.address}
                            onChange={(e) => updatePlace(p.id, 'address', e.target.value)}
                            onBlur={() => setEditingCell(null)}
                            onKeyDown={(e) => e.key === 'Enter' && setEditingCell(null)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full outline-none font-gaegu text-sm bg-transparent border-b border-[#759AD2]"
                          />
                        ) : (
                          p.address || <span className="text-gray-300 text-xs">주소 입력</span>
                        )}
                      </td>
                      {/* 입장료 */}
                      <td
                        className="border border-[#759AD2]/30 px-4 py-2 font-gaegu text-sm text-center cursor-pointer hover:bg-blue-50/50"
                        onClick={() => setEditingCell({ placeId: p.id, field: 'entranceFee' })}
                      >
                        {editingCell?.placeId === p.id && editingCell?.field === 'entranceFee' ? (
                          <input
                            autoFocus
                            type="number"
                            min="0"
                            value={p.entranceFee ?? ''}
                            onChange={(e) => updatePlace(p.id, 'entranceFee', Number(e.target.value))}
                            onBlur={() => setEditingCell(null)}
                            onKeyDown={(e) => e.key === 'Enter' && setEditingCell(null)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-24 outline-none font-gaegu text-sm text-center bg-transparent border-b border-[#759AD2]"
                          />
                        ) : (
                          p.entranceFee === undefined ? (
                            <span className="text-gray-300 text-xs">-</span>
                          ) : p.entranceFee === 0 ? '무료' : `${p.entranceFee.toLocaleString()}원`
                        )}
                      </td>
                      {/* 평점 */}
                      <td
                        className="border border-[#759AD2]/30 px-4 py-2 font-gaegu text-sm text-center cursor-pointer hover:bg-blue-50/50"
                        onClick={() => setEditingCell({ placeId: p.id, field: 'rating' })}
                      >
                        {editingCell?.placeId === p.id && editingCell?.field === 'rating' ? (
                          <input
                            autoFocus
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            value={p.rating ?? ''}
                            onChange={(e) => updatePlace(p.id, 'rating', Number(e.target.value))}
                            onBlur={() => setEditingCell(null)}
                            onKeyDown={(e) => e.key === 'Enter' && setEditingCell(null)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-16 outline-none font-gaegu text-sm text-center bg-transparent border-b border-[#759AD2]"
                          />
                        ) : (
                          p.rating ? `★ ${p.rating}` : <span className="text-gray-300 text-xs">-</span>
                        )}
                      </td>
                      {/* 일차 이동 */}
                      <td className="border border-[#759AD2]/30 px-4 py-2 font-gaegu text-sm text-center">
                        <select
                          value={activeDay}
                          onChange={(e) => movePlaceToDay(p.id, Number(e.target.value))}
                          className="font-gaegu text-sm outline-none bg-transparent cursor-pointer hover:text-[#759AD2] text-center"
                        >
                          {days.map((day, di) => (
                            <option key={di} value={di}>{day.day}일차</option>
                          ))}
                        </select>
                      </td>
                      {/* 삭제 */}
                      <td className="border border-[#759AD2]/30 px-4 py-2 text-center">
                        <button
                          onClick={() => removePlace(p.id)}
                          className="p-1.5 rounded-full hover:bg-red-50 transition-colors"
                        >
                          <X size={14} className="text-red-400" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {currentDayPlaces.length === 0 && (
                    <tr>
                      <td colSpan={8} className="border border-[#759AD2]/30 px-4 py-8 font-gaegu text-sm text-gray-400 text-center">
                        {activeDay + 1}일차에 등록된 장소가 없어요
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <button
                onClick={addNewPlaceToTable}
                className="mt-3 flex items-center gap-2 px-4 py-2 border-2 border-dashed border-[#759AD2]/50 rounded-xl text-[#759AD2] font-gaegu text-sm hover:border-[#759AD2] hover:bg-blue-50/30 transition-colors w-full justify-center"
              >
                <Plus size={14} /> 행 추가하기
              </button>
            </div>
              <div className="w-80 shrink-0 rounded-2xl overflow-hidden shadow-sm" style={{ minHeight: '500px', isolation: 'isolate' }}>
                <Suspense fallback={<div className="w-full h-full bg-gray-100 flex items-center justify-center font-gaegu text-gray-400">지도 로딩 중...</div>}>
                  <TravelMap places={currentDayPlaces} />
                </Suspense>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TravelPlanPage;
