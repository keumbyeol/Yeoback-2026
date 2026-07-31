package org.example.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Component
public class TourApiClient {

    private final WebClient webClient;

    @Value("${external-api.tourapi.service-key}")
    private String serviceKey;

    public TourApiClient() {
        this.webClient = WebClient.builder()
                .baseUrl("https://apis.data.go.kr/B551011/KorService2")
                .build();
    }

    // 키워드/지역 기반 목록 검색
    public Mono<String> searchKeyword(String keyword, String contentTypeId, int pageNo, int numOfRows) {
        return webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/searchKeyword2")
                        .queryParam("serviceKey", serviceKey)
                        .queryParam("MobileOS", "ETC")
                        .queryParam("MobileApp", "YeoBack")
                        .queryParam("_type", "json")
                        .queryParam("arrange", "A")
                        .queryParam("keyword", keyword)
                        .queryParamIfPresent("contentTypeId", java.util.Optional.ofNullable(contentTypeId))
                        .queryParam("pageNo", pageNo)
                        .queryParam("numOfRows", numOfRows)
                        .build())
                .retrieve()
                .bodyToMono(String.class);
    }

    // 지역기반 목록조회 (키워드 없이 지역 전체를 페이지 단위로 훑어옴, OSM bbox 조회와 같은 역할)
    public Mono<String> getAreaBasedList(String areaCode, String sigunguCode, String contentTypeId, int pageNo, int numOfRows) {
        return webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/areaBasedList2")
                        .queryParam("serviceKey", serviceKey)
                        .queryParam("MobileOS", "ETC")
                        .queryParam("MobileApp", "YeoBack")
                        .queryParam("_type", "json")
                        .queryParam("arrange", "A")
                        .queryParam("areaCode", areaCode)
                        .queryParamIfPresent("sigunguCode", java.util.Optional.ofNullable(sigunguCode))
                        .queryParamIfPresent("contentTypeId", java.util.Optional.ofNullable(contentTypeId))
                        .queryParam("pageNo", pageNo)
                        .queryParam("numOfRows", numOfRows)
                        .build())
                .retrieve()
                .bodyToMono(String.class);
    }

    // 공통정보조회 (이름/주소/개요/좌표/대표이미지)
    // 주의: detailCommon2는 defaultYN/firstImageYN/mapinfoYN/overviewYN 등 옵션 플래그를 받지 않음
    //       (넣으면 INVALID_REQUEST_PARAMETER_ERROR) - 기본 응답에 이미 다 포함되어 있음
    public Mono<String> getDetailCommon(String contentId) {
        return webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/detailCommon2")
                        .queryParam("serviceKey", serviceKey)
                        .queryParam("MobileOS", "ETC")
                        .queryParam("MobileApp", "YeoBack")
                        .queryParam("_type", "json")
                        .queryParam("contentId", contentId)
                        .queryParam("numOfRows", 1)
                        .queryParam("pageNo", 1)
                        .build())
                .retrieve()
                .bodyToMono(String.class);
    }

    // 소개정보조회 (관광타입별로 필드가 다름 - contentTypeId 필수)
    public Mono<String> getDetailIntro(String contentId, String contentTypeId) {
        return webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/detailIntro2")
                        .queryParam("serviceKey", serviceKey)
                        .queryParam("MobileOS", "ETC")
                        .queryParam("MobileApp", "YeoBack")
                        .queryParam("_type", "json")
                        .queryParam("contentId", contentId)
                        .queryParam("contentTypeId", contentTypeId)
                        .build())
                .retrieve()
                .bodyToMono(String.class);
    }
}