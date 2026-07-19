from translation_rules import translate_place_name, save_unmatched_log

sample_places = [
    "思い出横丁",
    "浅草寺",
    "新宿御苑",
    "明治神宮",
    "築地本願寺",
    "上野動物園",
    "道頓堀",
    "ドン・キホーテ",
    "東京タワー",
    "東京スカイツリー",
    "浅草花やしき",
    "六本木ヒルズ",
    "渋谷スクランブル交差点",
    "池袋サンシャインシティ",
    "湯島天満宮",
    "築地場外市場",
    "浅草橋",
    "永代橋",
    "中目黒",
    "自由が丘",
    "たぬき小路",
    "二子玉川",
    "新橋駅前ビル",
    "浅草ホテル",
    "銀座レストラン",
    "渋谷カフェ",
    "渋谷デパート",
    "浅草今半",
    "神楽坂",
    "秋葉原電気街",
    "皇居外苑",
    "国営昭和記念公園",
    "サンリオピューロランド",
    "東京ディズニーランド",
]

def test_translation():
    print("[번역 테스트 시작]\n")

    for name in sample_places:
        result = translate_place_name(name)
        print(f"원문: {name}  ==>  번역: {result}")

    print()
    save_unmatched_log("unmatched_suffixes.txt")

if __name__ == "__main__":
    test_translation()