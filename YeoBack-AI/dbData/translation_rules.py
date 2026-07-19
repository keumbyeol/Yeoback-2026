import re
import pykakasi
from collections import Counter
from deep_translator import GoogleTranslator

_kks = pykakasi.kakasi()

_KATAKANA_START = 0x30A1
_KATAKANA_END = 0x30F6
_HIRAGANA_OFFSET = 0x60

_SINGLE = {
    "あ": "아", "い": "이", "う": "우", "え": "에", "お": "오",
    "か": ("가", "카"), "き": ("기", "키"), "く": ("구", "쿠"), "け": ("게", "케"), "こ": ("고", "코"),
    "が": "가", "ぎ": "기", "ぐ": "구", "げ": "게", "ご": "고",
    "さ": "사", "し": "시", "す": "스", "せ": "세", "そ": "소",
    "ざ": "자", "じ": "지", "ず": "즈", "ぜ": "제", "ぞ": "조",
    "た": ("다", "타"), "ち": ("지", "치"), "つ": ("쓰", "쓰"), "て": ("데", "테"), "と": ("도", "토"),
    "だ": "다", "ぢ": "지", "づ": "즈", "で": "데", "ど": "도",
    "な": "나", "に": "니", "ぬ": "누", "ね": "네", "の": "노",
    "は": "하", "ひ": "히", "ふ": "후", "へ": "헤", "ほ": "호",
    "ば": "바", "び": "비", "ぶ": "부", "べ": "베", "ぼ": "보",
    "ぱ": "파", "ぴ": "피", "ぷ": "푸", "ぺ": "페", "ぽ": "포",
    "ま": "마", "み": "미", "む": "무", "め": "메", "も": "모",
    "や": "야", "ゆ": "유", "よ": "요",
    "ら": "라", "り": "리", "る": "루", "れ": "레", "ろ": "로",
    "わ": "와", "ゐ": "이", "ゑ": "에", "を": "오",
}

_YOUON = {
    "きゃ": ("갸", "캬"), "きゅ": ("규", "큐"), "きょ": ("교", "쿄"),
    "ぎゃ": "갸", "ぎゅ": "규", "ぎょ": "교",
    "しゃ": "샤", "しゅ": "슈", "しょ": "쇼",
    "じゃ": "자", "じゅ": "주", "じょ": "조",
    "ちゃ": ("자", "차"), "ちゅ": ("주", "추"), "ちょ": ("조", "초"),
    "ぢゃ": "자", "ぢゅ": "주", "ぢょ": "조",
    "ひゃ": "햐", "ひゅ": "휴", "ひょ": "효",
    "びゃ": "뱌", "びゅ": "뷰", "びょ": "뵤",
    "ぴゃ": "퍄", "ぴゅ": "퓨", "ぴょ": "표",
    "みゃ": "먀", "みゅ": "뮤", "みょ": "묘",
    "りゃ": "랴", "りゅ": "류", "りょ": "료",
    "てぃ": "티", "でぃ": "디", "とぅ": "투", "どぅ": "두",
    "ちぇ": "체", "じぇ": "제", "しぇ": "셰",
    "つぁ": "차", "つぃ": "치", "つぇ": "체", "つぉ": "초",
    "ふぁ": "파", "ふぃ": "피", "ふぇ": "페", "ふぉ": "포",
    "うぃ": "위", "うぇ": "웨", "うぉ": "워",
    "くぁ": "콰", "ぐぁ": "과",
}

_SMALL_VOWEL = {"ぁ": "아", "ぃ": "이", "ぅ": "우", "ぇ": "에", "ぉ": "오"}

_O_ROW_ENDINGS = {"お", "こ", "そ", "と", "の", "ほ", "も", "よ", "ろ", "ご", "ぞ", "ど", "ぼ", "ぽ",
                   "きょ", "しょ", "ちょ", "にょ", "ひょ", "みょ", "りょ", "ぎょ", "じょ", "びょ", "ぴょ"}

_U_ROW_ENDINGS = {"う", "く", "す", "つ", "ぬ", "ふ", "む", "ゆ", "る",
                   "ぐ", "ず", "づ", "ぶ", "ぷ",
                   "きゅ", "しゅ", "ちゅ", "にゅ", "ひゅ", "みゅ", "りゅ", "ぎゅ", "じゅ", "びゅ", "ぴゅ"}

_JONGSEONG_MAP = {
    "가": "각", "기": "긴", "구": "군", "게": "겐", "고": "곤",
}


def _to_hiragana(text: str) -> str:
    out = []
    for ch in text:
        code = ord(ch)
        if _KATAKANA_START <= code <= _KATAKANA_END:
            out.append(chr(code - _HIRAGANA_OFFSET))
        else:
            out.append(ch)
    return "".join(out)


def _attach_batchim(prev: str, batchim: str) -> str:
    """이전 한글 음절에 받침을 붙인다 (모음으로 끝나는 마지막 음절 기준)."""
    if not prev:
        return prev
    last = prev[-1]
    code = ord(last)
    if 0xAC00 <= code <= 0xD7A3:
        offset = code - 0xAC00
        jong = offset % 28
        if jong == 0:  # 받침 없는 음절일 때만 붙인다
            jong_index = {"ㄴ": 4, "ㅅ": 19}.get(batchim, 0)
            new_code = code + jong_index
            return prev[:-1] + chr(new_code)
    return prev + ("은" if batchim == "ㄴ" else "스")


def to_korean_reading(japanese_text: str) -> str:
    if not japanese_text:
        return japanese_text

    hira = "".join(r["hira"] for r in _kks.convert(japanese_text))
    hira = _to_hiragana(hira)

    result = []
    i = 0
    n = len(hira)
    is_first = True

    while i < n:
        ch = hira[i]

        if ch == "ー":
            i += 1
            continue

        if ch == "っ":
            if result:
                result[-1] = _attach_batchim(result[-1], "ㅅ")
            i += 1
            continue

        if ch == "ん":
            if result:
                result[-1] = _attach_batchim(result[-1], "ㄴ")
            else:
                result.append("은")
            i += 1
            is_first = False
            continue

        two = hira[i:i + 2]
        if two in _YOUON:
            mora_key = two
            entry = _YOUON[two]
            step = 2
        elif ch in _SINGLE:
            mora_key = ch
            entry = _SINGLE[ch]
            step = 1
        elif ch in _SMALL_VOWEL:
            result.append(_SMALL_VOWEL[ch])
            i += 1
            is_first = False
            continue
        else:
            result.append(ch)
            i += 1
            is_first = False
            continue

        if isinstance(entry, tuple):
            syllable = entry[0] if is_first else entry[1]
        else:
            syllable = entry

        # お단/う단 + う 장음은 표기하지 않음 (예: とう -> 토, じゆう -> 지유)
        if (mora_key in _O_ROW_ENDINGS or mora_key in _U_ROW_ENDINGS) and i + step < n and hira[i + step] == "う":
            step += 1

        result.append(syllable)
        i += step
        is_first = False

    return "".join(result)


SUFFIX_DICT = {
    "横丁":   {"reading": "요코초",   "meaning": "골목",     "mode": "reading"},
    "通り":   {"reading": "도리",     "meaning": "거리",     "mode": "reading"},
    "商店街": {"reading": "쇼텐가이", "meaning": "상점가",   "mode": "meaning"},
    "神社":   {"reading": "진자",     "meaning": "신사",     "mode": "meaning"},
    "大社":   {"reading": "타이샤",   "meaning": "신사",     "mode": "meaning"},
    "神宮":   {"reading": "진구",     "meaning": "신궁",     "mode": "meaning"},
    "寺":     {"reading": "데라",     "meaning": "절",       "mode": "meaning"},
    "城":     {"reading": "조",       "meaning": "성",       "mode": "meaning"},
    "公園":   {"reading": "코엔",     "meaning": "공원",     "mode": "meaning"},
    "御苑":   {"reading": "교엔",     "meaning": "공원",     "mode": "meaning"},
    "庭園":   {"reading": "테이엔",   "meaning": "정원",     "mode": "meaning"},
    "駅":     {"reading": "에키",     "meaning": "역",       "mode": "meaning"},
    "温泉":   {"reading": "온센",     "meaning": "온천",     "mode": "meaning"},
    "橋":     {"reading": "바시",     "meaning": "다리",     "mode": "meaning"},
    "動物園": {"reading": "도부츠엔", "meaning": "동물원",   "mode": "meaning"},
    "水族館": {"reading": "스이조쿠칸", "meaning": "수족관", "mode": "meaning"},
    "美術館": {"reading": "비주츠칸", "meaning": "미술관",   "mode": "meaning"},
    "博物館": {"reading": "하쿠부츠칸", "meaning": "박물관", "mode": "meaning"},
    "本店":   {"reading": "혼텐",     "meaning": "본점",     "mode": "meaning"},
    "旅館":   {"reading": "료칸",     "meaning": "료칸",     "mode": "reading"},
    "タワー": {"reading": "타워",     "meaning": "타워",     "mode": "reading"},
    "ホテル": {"reading": "호텔",     "meaning": "호텔",     "mode": "reading"},
    "レストラン": {"reading": "레스토랑", "meaning": "레스토랑", "mode": "reading"},
    "カフェ": {"reading": "카페",     "meaning": "카페",     "mode": "reading"},
    "デパート": {"reading": "백화점", "meaning": "백화점",   "mode": "meaning"},
    "スカイツリー": {"reading": "스카이트리", "meaning": "스카이트리", "mode": "reading"},
    "ランド": {"reading": "랜드", "meaning": "랜드", "mode": "reading"},
    "都":     {"reading": "도",       "meaning": "도",       "mode": "reading", "attach": True},
    "道":     {"reading": "도",       "meaning": "도",       "mode": "reading", "attach": True},
    "府":     {"reading": "부",       "meaning": "부",       "mode": "reading", "attach": True},
    "県":     {"reading": "현",       "meaning": "현",       "mode": "reading", "attach": True},
    "市":     {"reading": "시",       "meaning": "시",       "mode": "reading", "attach": True},
    "区":     {"reading": "구",       "meaning": "구",       "mode": "reading", "attach": True},
    "町":     {"reading": "마치",     "meaning": "마치",     "mode": "reading", "attach": True},
    "村":     {"reading": "무라",     "meaning": "무라",     "mode": "reading", "attach": True},
    "丁目":   {"reading": "초메",     "meaning": "초메",     "mode": "reading", "attach": True},
    "番地":   {"reading": "반치",     "meaning": "반치",     "mode": "reading", "attach": True},
}

_SUFFIXES_SORTED = sorted(SUFFIX_DICT.keys(), key=len, reverse=True)

UNMATCHED_LOG = []


def split_suffix(name: str):
    for suf in _SUFFIXES_SORTED:
        if name.endswith(suf) and len(name) > len(suf):
            return name[: -len(suf)], suf
    return name, None


def translate_address(tags: dict) -> str:
    """OSM addr:* 태그를 한국어로 음역해서 하나의 주소 문자열로 합친다."""
    full = tags.get("addr:full")
    if full:
        return translate_place_name(full)

    parts = []
    for key in ("addr:province", "addr:city", "addr:suburb", "addr:district",
                "addr:street", "addr:housenumber"):
        val = tags.get(key)
        if val:
            parts.append(translate_place_name(val))

    return " ".join(parts) if parts else ""


CATEGORY_RULES = [
    (lambda t: t.get("tourism") in ("hotel", "guest_house", "hostel", "motel", "apartment"), "숙소"),
    (lambda t: t.get("amenity") == "restaurant", "음식점"),
    (lambda t: t.get("amenity") == "cafe", "카페"),
    (lambda t: t.get("historic") is not None, "역사/문화"),
    (lambda t: t.get("natural") is not None or t.get("leisure") == "park", "자연/힐링"),
    (lambda t: t.get("tourism") == "museum", "박물관/미술관"),
    (lambda t: t.get("shop") is not None, "쇼핑"),
    (lambda t: t.get("tourism") == "attraction", "관광명소"),
]


def get_category(tags: dict) -> str:
    """OSM 태그 조합을 보고 카테고리를 판정한다. 필요할 때마다 CATEGORY_RULES에 규칙을 추가한다."""
    for condition, category in CATEGORY_RULES:
        if condition(tags):
            return category
    return "기타"


CUISINE_MAP = {
    "japanese": "일식", "sushi": "일식", "ramen": "일식", "udon": "일식",
    "izakaya": "이자카야", "yakiniku": "일식/야키니쿠", "korean": "한식",
    "chinese": "중식", "italian": "양식", "pizza": "양식", "french": "양식",
    "steak_house": "양식", "burger": "양식", "american": "양식",
    "asian": "아시안", "thai": "아시안", "indian": "아시안", "vietnamese": "아시안",
    "seafood": "해산물", "curry": "카레", "noodle": "면 요리",
    "cafe": "카페", "coffee_shop": "카페",
}


def get_restaurant_category(tags: dict) -> str:
    """식당 전용 카테고리 (요리 종류). OSM의 cuisine 태그를 한글로 매핑한다."""
    cuisine = tags.get("cuisine", "")
    for key in cuisine.split(";"):
        key = key.strip()
        if key in CUISINE_MAP:
            return CUISINE_MAP[key]
    return "기타"


def build_description(place_name_ko: str, category: str, address_ko: str) -> str:
    """설명 텍스트가 없는 장소를 위한 기본 템플릿. 나중에 LLM 생성으로 교체 가능."""
    if address_ko:
        return f"{address_ko}에 위치한 {category} '{place_name_ko}'입니다."
    return f"{category} '{place_name_ko}'입니다."


_JAPANESE_CHAR_RE = re.compile(r'[぀-ヿ㐀-鿿]')
_english_translate_cache = {}


def _translate_english_fallback(name: str) -> str:
    """일본어 문자가 하나도 없는 순수 영문 이름을 구글 번역으로 처리 (실패 시 원문 유지)."""
    if name in _english_translate_cache:
        return _english_translate_cache[name]

    try:
        result = GoogleTranslator(source='en', target='ko').translate(name)
    except Exception:
        result = name

    _english_translate_cache[name] = result
    return result


def translate_place_name(name: str) -> str:
    if not name:
        return name

    if not _JAPANESE_CHAR_RE.search(name):
        return _translate_english_fallback(name)

    base, suf = split_suffix(name)

    if suf is None:
        UNMATCHED_LOG.append(name)
        return to_korean_reading(name)

    suf_info = SUFFIX_DICT[suf]
    suf_out = suf_info["reading"] if suf_info["mode"] == "reading" else suf_info["meaning"]
    base_out = to_korean_reading(base)

    if suf_info.get("attach"):
        return f"{base_out}{suf_out}"

    return f"{base_out} {suf_out}"


def save_unmatched_log(path: str = "unmatched_suffixes.txt", tail_len: int = 3):
    if not UNMATCHED_LOG:
        print("전체 음역으로 빠진 이름이 없습니다.")
        return

    name_counter = Counter(UNMATCHED_LOG)

    tail_counter = Counter()
    for name in UNMATCHED_LOG:
        for n in range(1, tail_len + 1):
            if len(name) > n:
                tail_counter[name[-n:]] += 1

    with open(path, "w", encoding="utf-8") as f:
        f.write("=== 미매칭 이름 (빈도순) ===\n")
        for name, cnt in name_counter.most_common():
            f.write(f"{cnt:>3}회  {name}\n")

        f.write("\n=== 끝글자 패턴 빈도 (상위 30) ===\n")
        for tail, cnt in tail_counter.most_common(30):
            f.write(f"{cnt:>3}회  ...{tail}\n")

    print(f"저장 완료 -> {path} (고유 {len(name_counter)}개)")