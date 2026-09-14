package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.WishlistDto;
import org.example.entity.Accommodation;
import org.example.entity.Place;
import org.example.entity.Restaurant;
import org.example.entity.User;
import org.example.entity.Wishlist;
import org.example.repository.AccommodationRepository;
import org.example.repository.PlaceRepository;
import org.example.repository.RestaurantRepository;
import org.example.repository.UserRepository;
import org.example.repository.WishlistRepository;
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


    // =========================================================================
    // 내 찜 목록 조회
    // =========================================================================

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


    // =========================================================================
    // 찜 추가
    // =========================================================================

    @Transactional
    public WishlistDto.WishResponse addWish(
            String email,
            WishlistDto.AddRequest request
    ) {

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "사용자를 찾을 수 없습니다."
                                )
                        );


        validatePlaceExists(
                request.getPlaceType(),
                request.getPlaceId()
        );


        boolean alreadyExists =
                wishlistRepository
                        .existsByUser_EmailAndPlaceTypeAndPlaceId(
                                email,
                                request.getPlaceType(),
                                request.getPlaceId()
                        );


        if (alreadyExists) {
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


        return toWishResponse(
                wish
        );
    }


    // =========================================================================
    // 찜 삭제
    // =========================================================================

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


        wishlistRepository.delete(
                wish
        );
    }


    // =========================================================================
    // 장소 타입별 찜 개수 조회
    // =========================================================================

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


    // =========================================================================
    // 장소 존재 여부 확인
    // =========================================================================

    private void validatePlaceExists(
            String placeType,
            Long placeId
    ) {

        boolean exists =
                switch (
                        placeType
                        ) {

                    case "PLACE" ->
                            placeRepository
                                    .existsById(
                                            placeId
                                    );

                    case "RESTAURANT" ->
                            restaurantRepository
                                    .existsById(
                                            placeId
                                    );

                    case "ACCOMMODATION" ->
                            accommodationRepository
                                    .existsById(
                                            placeId
                                    );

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


    // =========================================================================
    // 장소 타입 검증
    // =========================================================================

    private void validatePlaceType(
            String placeType
    ) {

        if (
                !"PLACE".equals(
                        placeType
                )
                        &&
                        !"RESTAURANT".equals(
                                placeType
                        )
                        &&
                        !"ACCOMMODATION".equals(
                                placeType
                        )
        ) {

            throw new RuntimeException(
                    "알 수 없는 장소 타입입니다: "
                            + placeType
            );
        }
    }


    // =========================================================================
    // Wishlist -> WishResponse 변환
    // =========================================================================

    private WishlistDto.WishResponse toWishResponse(
            Wishlist wish
    ) {

        String name =
                null;

        String address =
                null;

        Double latitude =
                null;

        Double longitude =
                null;

        String imageUrl =
                null;


        switch (
                wish.getPlaceType()
        ) {

            // -----------------------------------------------------------------
            // 관광지
            // -----------------------------------------------------------------

            case "PLACE" -> {

                Place place =
                        placeRepository
                                .findById(
                                        wish.getPlaceId()
                                )
                                .orElse(null);


                if (place != null) {

                    name =
                            place.getPlaceName();

                    address =
                            place.getAddress();

                    latitude =
                            place.getLatitude();

                    longitude =
                            place.getLongitude();

                    imageUrl =
                            place.getPlaceImageUrl();
                }
            }


            // -----------------------------------------------------------------
            // 식당
            // -----------------------------------------------------------------

            case "RESTAURANT" -> {

                Restaurant restaurant =
                        restaurantRepository
                                .findById(
                                        wish.getPlaceId()
                                )
                                .orElse(null);


                if (restaurant != null) {

                    name =
                            restaurant.getResName();

                    address =
                            restaurant.getAddress();

                    latitude =
                            restaurant.getLatitude();

                    longitude =
                            restaurant.getLongitude();

                    imageUrl =
                            restaurant.getPlaceImageUrl();
                }
            }


            // -----------------------------------------------------------------
            // 숙소
            // -----------------------------------------------------------------

            case "ACCOMMODATION" -> {

                Accommodation accommodation =
                        accommodationRepository
                                .findById(
                                        wish.getPlaceId()
                                )
                                .orElse(null);


                if (accommodation != null) {

                    name =
                            accommodation.getAccName();

                    address =
                            accommodation.getAddress();

                    latitude =
                            accommodation.getLatitude();

                    longitude =
                            accommodation.getLongitude();

                    imageUrl =
                            accommodation.getPlaceImageUrl();
                }
            }
        }


        Long likeCount =
                wishlistRepository
                        .countByPlaceTypeAndPlaceId(
                                wish.getPlaceType(),
                                wish.getPlaceId()
                        );


        return new WishlistDto.WishResponse(
                wish.getWishId(),
                wish.getPlaceType(),
                wish.getPlaceId(),
                name,
                address,
                latitude,
                longitude,
                imageUrl,
                likeCount
        );
    }
}