
package org.example.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import lombok.RequiredArgsConstructor;
import org.example.dto.AdminTravelContentDto;
import org.example.entity.Accommodation;
import org.example.entity.Place;
import org.example.entity.Restaurant;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminTravelContentService {

    private final EntityManager entityManager;

    private record TableInfo(
            String table,
            String idColumn,
            String nameColumn,
            String type
    ) {}

    private TableInfo tableInfo(String type) {
        return switch (type.toLowerCase()) {
            case "place" -> new TableInfo(
                    "places", "place_id", "place_name", "place"
            );
            case "restaurant" -> new TableInfo(
                    "restaurants", "res_id", "res_name", "restaurant"
            );
            case "accommodation" -> new TableInfo(
                    "accommodations", "acc_id", "acc_name", "accommodation"
            );
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "올바르지 않은 여행지 유형입니다."
            );
        };
    }

    public AdminTravelContentDto.PageResponse getContents(
            String type,
            String keyword,
            int page,
            int size
    ) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "페이지는 0 이상, 크기는 1~100이어야 합니다."
            );
        }

        List<TableInfo> tables = new ArrayList<>();

        if (type == null || type.isBlank()
                || type.equalsIgnoreCase("all")) {
            tables.add(tableInfo("place"));
            tables.add(tableInfo("restaurant"));
            tables.add(tableInfo("accommodation"));
        } else {
            tables.add(tableInfo(type));
        }

        String search = keyword == null ? "" : keyword.trim();
        String pattern = "%" + search
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_") + "%";

        List<String> selects = new ArrayList<>();

        for (TableInfo table : tables) {
            selects.add("""
                    SELECT '%s' AS content_type,
                           %s AS content_id,
                           %s AS content_name,
                           address,
                           category,
                           place_image_url
                    FROM %s
                    WHERE (%s LIKE :keyword
                           OR address LIKE :keyword)
                    """.formatted(
                    table.type(),
                    table.idColumn(),
                    table.nameColumn(),
                    table.table(),
                    table.nameColumn()
            ));
        }

        String union = String.join(" UNION ALL ", selects);

        String countSql = """
                SELECT COUNT(*)
                FROM (%s) AS combined
                """.formatted(union);

        Query countQuery = entityManager.createNativeQuery(countSql);
        countQuery.setParameter("keyword", pattern);

        long totalElements =
                ((Number) countQuery.getSingleResult()).longValue();

        String listSql = """
                SELECT *
                FROM (%s) AS combined
                ORDER BY content_name ASC,
                         content_type ASC,
                         content_id ASC
                """.formatted(union);

        Query listQuery = entityManager.createNativeQuery(listSql);
        listQuery.setParameter("keyword", pattern);
        listQuery.setFirstResult(page * size);
        listQuery.setMaxResults(size);

        @SuppressWarnings("unchecked")
        List<Object[]> rows = listQuery.getResultList();

        List<AdminTravelContentDto.Item> content = rows.stream()
                .map(row -> AdminTravelContentDto.Item.builder()
                        .type(stringValue(row[0]))
                        .id(((Number) row[1]).longValue())
                        .name(stringValue(row[2]))
                        .address(stringValue(row[3]))
                        .category(stringValue(row[4]))
                        .imageUrl(stringValue(row[5]))
                        .build())
                .toList();

        int totalPages = (int) Math.ceil(
                (double) totalElements / size
        );

        return AdminTravelContentDto.PageResponse.builder()
                .content(content)
                .totalElements(totalElements)
                .page(page)
                .size(size)
                .totalPages(totalPages)
                .build();
    }

    public AdminTravelContentDto.DetailResponse getDetail(
            String type,
            Long id
    ) {
        TableInfo table = tableInfo(type);

        switch (table.type()) {
            case "place" -> {
                Place place = entityManager.find(Place.class, id);
                if (place == null) throw notFound();

                return AdminTravelContentDto.DetailResponse.builder()
                        .type("place")
                        .id(place.getPlaceId())
                        .name(place.getPlaceName())
                        .address(place.getAddress())
                        .category(place.getCategory())
                        .description(place.getDescription())
                        .imageUrl(place.getPlaceImageUrl())
                        .latitude(place.getLatitude())
                        .longitude(place.getLongitude())
                        .externalPlaceId(place.getExternalPlaceId())
                        .contentTypeId(place.getContentTypeId())
                        .build();
            }

            case "restaurant" -> {
                Restaurant restaurant =
                        entityManager.find(Restaurant.class, id);

                if (restaurant == null) throw notFound();

                return AdminTravelContentDto.DetailResponse.builder()
                        .type("restaurant")
                        .id(restaurant.getResId())
                        .name(restaurant.getResName())
                        .address(restaurant.getAddress())
                        .category(restaurant.getCategory())
                        .description(restaurant.getDescription())
                        .imageUrl(restaurant.getPlaceImageUrl())
                        .latitude(restaurant.getLatitude())
                        .longitude(restaurant.getLongitude())
                        .externalPlaceId(restaurant.getExternalPlaceId())
                        .contentTypeId(restaurant.getContentTypeId())
                        .signatureMenu(restaurant.getSignatureMenu())
                        .build();
            }

            case "accommodation" -> {
                Accommodation accommodation =
                        entityManager.find(Accommodation.class, id);

                if (accommodation == null) throw notFound();

                return AdminTravelContentDto.DetailResponse.builder()
                        .type("accommodation")
                        .id(accommodation.getAccId())
                        .name(accommodation.getAccName())
                        .address(accommodation.getAddress())
                        .category(accommodation.getCategory())
                        .description(accommodation.getDescription())
                        .imageUrl(accommodation.getPlaceImageUrl())
                        .latitude(accommodation.getLatitude())
                        .longitude(accommodation.getLongitude())
                        .externalPlaceId(accommodation.getExternalPlaceId())
                        .contentTypeId(accommodation.getContentTypeId())
                        .checkIn(accommodation.getCheckIn())
                        .checkOut(accommodation.getCheckOut())
                        .build();
            }
        }

        throw notFound();
    }

    @Transactional
    public AdminTravelContentDto.DetailResponse updateContent(
            String type,
            Long id,
            AdminTravelContentDto.UpdateRequest request
    ) {
        TableInfo table = tableInfo(type);

        getDetail(type, id);

        Map<String, Object> updates = new LinkedHashMap<>();

        put(updates, table.nameColumn(), request.getName());
        put(updates, "address", request.getAddress());
        put(updates, "category", request.getCategory());
        put(updates, "description", request.getDescription());
        put(updates, "place_image_url", request.getImageUrl());
        put(updates, "latitude", request.getLatitude());
        put(updates, "longitude", request.getLongitude());

        if (table.type().equals("restaurant")) {
            put(updates, "signature_menu", request.getSignatureMenu());
        }

        if (table.type().equals("accommodation")) {
            put(updates, "check_in", request.getCheckIn());
            put(updates, "check_out", request.getCheckOut());
        }

        if (updates.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "수정할 항목이 없습니다."
            );
        }

        if (updates.containsKey(table.nameColumn())
                && request.getName().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "이름은 비워둘 수 없습니다."
            );
        }

        validateLengths(table, request);

        List<String> assignments = new ArrayList<>();
        int index = 0;

        for (String column : updates.keySet()) {
            assignments.add(column + " = :value" + index++);
        }

        String sql = "UPDATE " + table.table()
                + " SET " + String.join(", ", assignments)
                + " WHERE " + table.idColumn() + " = :id";

        Query query = entityManager.createNativeQuery(sql);
        query.setParameter("id", id);

        index = 0;
        for (Object value : updates.values()) {
            query.setParameter("value" + index++, value);
        }

        query.executeUpdate();

        entityManager.clear();

        return getDetail(type, id);
    }

    @Transactional
    public void deleteContent(String type, Long id) {
        TableInfo table = tableInfo(type);

        getDetail(type, id);

        List<String> placeTypes = switch (table.type()) {
            case "place" -> List.of(
                    "PLACE", "place", "12", "14", "15", "25", "28"
            );
            case "restaurant" -> List.of(
                    "RESTAURANT", "restaurant", "39"
            );
            case "accommodation" -> List.of(
                    "ACCOMMODATION", "accommodation", "32"
            );
            default -> List.of();
        };

        Long referenceCount = entityManager.createQuery("""
                        SELECT COUNT(d)
                        FROM TravelDetail d
                        WHERE d.placeId = :placeId
                          AND d.placeType IN :placeTypes
                        """, Long.class)
                .setParameter("placeId", id)
                .setParameter("placeTypes", placeTypes)
                .getSingleResult();

        if (referenceCount > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "여행 일정에서 사용 중인 장소는 삭제할 수 없습니다."
            );
        }

        Query query = entityManager.createNativeQuery(
                "DELETE FROM " + table.table()
                        + " WHERE " + table.idColumn() + " = :id"
        );

        query.setParameter("id", id);
        query.executeUpdate();

        entityManager.clear();
    }

    private void put(
            Map<String, Object> updates,
            String column,
            Object value
    ) {
        if (value != null) {
            updates.put(column, value);
        }
    }

    private void validateLengths(
            TableInfo table,
            AdminTravelContentDto.UpdateRequest request
    ) {
        validateLength(request.getAddress(), 255, "주소");
        validateLength(request.getCategory(), 50, "카테고리");
        validateLength(request.getImageUrl(), 500, "이미지 URL");

        if (table.type().equals("restaurant")) {
            validateLength(
                    request.getSignatureMenu(), 255, "대표 메뉴"
            );
        }

        if (table.type().equals("accommodation")) {
            validateLength(request.getCheckIn(), 255, "체크인");
            validateLength(request.getCheckOut(), 255, "체크아웃");
        }
    }

    private void validateLength(
            String value,
            int max,
            String field
    ) {
        if (value != null && value.length() > max) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    field + "은(는) " + max + "자를 초과할 수 없습니다."
            );
        }
    }

    private String stringValue(Object value) {
        return value == null ? null : value.toString();
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "여행지 정보를 찾을 수 없습니다."
        );
    }
}
