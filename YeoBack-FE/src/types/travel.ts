export type TravelStyle = '맛집 체험' | 'SNS 핫플레이스' | '자연과 함께' | '액티비티' | '여유롭게 힐링' | '가성비' | '유흥문화' | '쇼핑가기';

export type TripDuration = '당일치기' | '1박 2일' | '2박 3일' | '3박 4일' | '4박 5일' | '5박 6일';

export type TravelBudget = '50만원 이하' | '50~100만원' | '100~200만원' | '200만원 이상';

export type PlaceCategory = '관광지' | '식당' | '숙소' | '체험';

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  address: string;
  entranceFee?: number;
  rating?: number;
  lat: number;
  lng: number;
  seasonTip?: string;
  recommendFood?: string;
  clothingGuide?: string;
}

export interface DayPlan {
  day: number;
  places: Place[];
}

export interface TravelPlan {
  id: string;
  title: string;
  cities: string[];
  duration: TripDuration;
  budgetMin: number;
  budgetMax: number;
  styles: TravelStyle[];
  days: DayPlan[];
  startDate?: string;
  endDate?: string;
  createdAt: string;
}

export type ViewMode = '타임라인' | '노트' | '데이터';
export type TemplateMode = '리스트' | '지도';
export type SidebarPanel = null | '장소 검색' | '여행 불러오기' | '가이드북' | '장바구니';
