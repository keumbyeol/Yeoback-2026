package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.WishlistDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistRepository wishlistRepository;

    private final UserRepository userRepository;

    private final PlaceRepository placeRepository;

    private final RestaurantRepository restaurantRepository;

    private final AccommodationRepository accommodationRepository;

    @Transactional(readOnly = true)
    public List<WishlistDto.WishResponse> getMyWishlist(
            String email
    ) {
        return wishlistRepository
                .findByUser_Email(email)
                .stream()
                .map(this::toWishResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public WishlistDto.WishResponse addWish(
            String email,
            WishlistDto.AddRequest request
    ) {
        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "사용자를 찾을 수 없습니다."
                                )
                        );

        validatePlaceExists(
                request.getPlaceType(),
                request.getPlaceId()
        );

        if (
                wishlistRepository
                        .existsByUser_EmailAndPlaceTypeAndPlaceId(
                                email,
                                request.getPlaceType(),
                                request.getPlaceId()
                        )
        ) {
            throw new RuntimeException(
                    "이미 찜한 장소입니다."
            );
        }

        Wishlist wish =
                Wishlist.builder()
                        .user(user)
                        .placeType(
                                request.getPlaceType()
                        )
                        .placeId(
                                request.getPlaceId()
                        )
                        .build();

        wishlistRepository.save(wish);

        return toWishResponse(wish);
    }

    @Transactional
    public void removeWish(
            String email,
            Long wishId
    ) {
        Wishlist wish =
                wishlistRepository
                        .findById(wishId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "찜한 장소를 찾을 수 없습니다."
                                )
                        );

        if (
                !wish.getUser()
                        .getEmail()
                        .equals(email)
        ) {
            throw new RuntimeException(
                    "삭제 권한이 없습니다."
            );
        }

        wishlistRepository.delete(wish);
    }

    /**
     * PLACE / RESTAURANT / ACCOMMODATION별
     * 장소 찜 개수 조회.
     */
    @Transactional(readOnly = true)
    public List<WishlistDto.LikeCountResponse> getLikeCounts(
            String placeType
    ) {
        validatePlaceType(
                placeType
        );

        return wishlistRepository
                .countLikesByPlaceType(
                        placeType
                )
                .stream()
                .map(
                        row ->
                                new WishlistDto.LikeCountResponse(
                                        (Long) row[0],
                                        (Long) row[1]
                                )
                )
                .collect(
                        Collectors.toList()
                );
    }

    private void validatePlaceExists(
            String placeType,
            Long placeId
    ) {
        boolean exists =
                switch (placeType) {

                    case "PLACE" ->
                            placeRepository
                                    .existsById(placeId);

                    case "RESTAURANT" ->
                            restaurantRepository
                                    .existsById(placeId);

                    case "ACCOMMODATION" ->
                            accommodationRepository
                                    .existsById(placeId);

                    default ->
                            throw new RuntimeException(
                                    "알 수 없는 장소 타입입니다: "
                                            + placeType
                            );
                };

        if (!exists) {
            throw new RuntimeException(
                    "장소를 찾을 수 없습니다."
            );
        }
    }

    private void validatePlaceType(
            String placeType
    ) {
        if (
                !"PLACE".equals(placeType) &&
                        !"RESTAURANT".equals(placeType) &&
                        !"ACCOMMODATION".equals(placeType)
        ) {
            throw new RuntimeException(
                    "알 수 없는 장소 타입입니다: "
                            + placeType
            );
        }
    }

    /**
     * placeType에 따라 알맞은 테이블에서
     * 이름 / 주소 / 좌표 조회
     */
    private WishlistDto.WishResponse toWishResponse(
            Wishlist wish
    ) {
        String name = null;

        String address = null;

        Double lat = null;

        Double lng = null;

        switch (
                wish.getPlaceType()
        ) {

            case "PLACE" -> {
                Place p =
                        placeRepository
                                .findById(
                                        wish.getPlaceId()
                                )
                                .orElse(null);

                if (p != null) {
                    name =
                            p.getPlaceName();

                    address =
                            p.getAddress();

                    lat =
                            p.getLatitude();

                    lng =
                            p.getLongitude();
                }
            }

            case "RESTAURANT" -> {
                Restaurant r =
                        restaurantRepository
                                .findById(
                                        wish.getPlaceId()
                                )
                                .orElse(null);

                if (r != null) {
                    name =
                            r.getResName();

                    address =
                            r.getAddress();

                    lat =
                            r.getLatitude();

                    lng =
                            r.getLongitude();
                }
            }

            case "ACCOMMODATION" -> {
                Accommodation a =
                        accommodationRepository
                                .findById(
                                        wish.getPlaceId()
                                )
                                .orElse(null);

                if (a != null) {
                    name =
                            a.getAccName();

                    address =
                            a.getAddress();

                    lat =
                            a.getLatitude();

                    lng =
                            a.getLongitude();
                }
            }
        }

        return new WishlistDto.WishResponse(
                wish.getWishId(),
                wish.getPlaceType(),
                wish.getPlaceId(),
                name,
                address,
                lat,
                lng
        );
    }
}