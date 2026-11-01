
package org.example.service;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Component
public class RestaurantCategoryClassifier {

    private static final Map<String, List<String>> KEYWORDS = Map.of(
            "한식", List.of(
                    "한정식", "백반", "비빔밥", "국밥",
                    "김치찌개", "된장찌개", "순두부",
                    "불고기", "삼겹살", "갈비탕",
                    "냉면", "칼국수", "보쌈",
                    "족발", "제육", "감자탕",
                    "설렁탕", "곰탕", "육개장",
                    "닭갈비", "찜닭", "해장국"
            ),

            "일식", List.of(
                    "초밥", "스시", "사시미",
                    "라멘", "우동", "소바",
                    "돈카츠", "돈까스", "규카츠",
                    "가츠동", "텐동", "오마카세",
                    "야키토리", "츠케멘",
                    "덮밥", "규동", "장어덮밥"
            ),

            "중식", List.of(
                    "짜장면", "자장면", "짬뽕",
                    "탕수육", "마라탕", "마라샹궈",
                    "훠궈", "딤섬", "양꼬치",
                    "꿔바로우", "유린기",
                    "볶음밥", "마파두부"
            ),

            "양식", List.of(
                    "파스타", "스파게티", "리조또",
                    "스테이크", "피자", "라자냐",
                    "뇨끼", "햄버거", "버거",
                    "샐러드", "브런치"
            ),

            "아시안", List.of(
                    "쌀국수", "분짜", "반미",
                    "팟타이", "똠얌", "나시고랭",
                    "미고랭", "커리", "탄두리",
                    "월남쌈", "카오팟"
            ),

            "카페", List.of(
                    "아메리카노", "카페라떼",
                    "카푸치노", "에스프레소",
                    "콜드브루", "핸드드립",
                    "플랫화이트", "커피",
                    "밀크티", "말차라떼"
            ),

            "베이커리", List.of(
                    "식빵", "크루아상", "크로와상",
                    "바게트", "베이글", "소금빵",
                    "치아바타", "깜빠뉴",
                    "단팥빵", "모닝빵",
                    "브리오슈", "프레첼"
            ),

            "디저트", List.of(
                    "케이크", "마카롱", "빙수",
                    "와플", "수플레", "푸딩",
                    "아이스크림", "젤라또",
                    "타르트", "쿠키",
                    "도넛", "크레페"
            )
    );

    // 이름에서 식당 유형을 추정할 수 있는 키워드
    private static final Map<String, List<String>> NAME_KEYWORDS =
            Map.of(
                    "한식", List.of(
                            "국밥", "한정식", "백반",
                            "순두부", "감자탕", "해장국"
                    ),

                    "일식", List.of(
                            "스시", "초밥", "라멘",
                            "우동", "돈카츠", "돈까스",
                            "이자카야"
                    ),

                    "중식", List.of(
                            "중화요리", "중국집",
                            "마라탕", "훠궈", "짬뽕"
                    ),

                    "양식", List.of(
                            "파스타", "피자",
                            "스테이크", "버거"
                    ),

                    "아시안", List.of(
                            "쌀국수", "분짜",
                            "팟타이", "베트남"
                    ),

                    "카페", List.of(
                            "카페", "커피", "로스터리",
                            "스타벅스", "투썸",
                            "이디야", "메가커피"
                    ),

                    "베이커리", List.of(
                            "베이커리", "제과점",
                            "빵집", "파리바게뜨",
                            "뚜레쥬르"
                    ),

                    "디저트", List.of(
                            "디저트", "빙수",
                            "젤라또", "아이스크림"
                    )
            );

    public String classify(String name, String signatureMenu) {

        String normalizedName = normalize(name);
        String normalizedMenu = normalize(signatureMenu);

        // 1순위: 대표 메뉴 분석
        String menuCategory = findCategory(
                normalizedMenu,
                KEYWORDS
        );

        if (menuCategory != null) {
            return menuCategory;
        }

        // 2순위: 식당 이름 분석
        String nameCategory = findCategory(
                normalizedName,
                NAME_KEYWORDS
        );

        if (nameCategory != null) {
            return nameCategory;
        }

        // 판단할 근거가 없는 경우
        return "기타";
    }

    private String findCategory(
            String text,
            Map<String, List<String>> keywords
    ) {
        if (text.isBlank()) {
            return null;
        }

        String bestCategory = null;
        int bestScore = 0;

        for (Map.Entry<String, List<String>> entry
                : keywords.entrySet()) {

            int score = 0;

            for (String keyword : entry.getValue()) {
                if (text.contains(normalize(keyword))) {
                    score++;
                }
            }

            if (score > bestScore) {
                bestScore = score;
                bestCategory = entry.getKey();
            }
        }

        return bestCategory;
    }

    private String normalize(String text) {
        if (text == null) {
            return "";
        }

        return text
                .toLowerCase(Locale.ROOT)
                .replaceAll("\\s+", "")
                .trim();
    }
}
