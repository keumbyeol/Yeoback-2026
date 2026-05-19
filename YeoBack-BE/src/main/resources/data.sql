INSERT IGNORE INTO destination (name, category, address, latitude, longitude, image_url) VALUES
-- 도쿄 관광지
('센소지 절', '관광지', '일본 도쿄 다이토구 아사쿠사 2-3-1', 35.7148, 139.7967, 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Senso-ji_Temple_Tokyo.jpg/1200px-Senso-ji_Temple_Tokyo.jpg'),
('도쿄 스카이트리', '관광지', '일본 도쿄 스미다구 오시아게 1-1-2', 35.7101, 139.8107, 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Tokyo_Sky_Tree_2012.JPG/800px-Tokyo_Sky_Tree_2012.JPG'),
('시부야 스크램블 교차로', '관광지', '일본 도쿄 시부야구 도겐자카 2', 35.6595, 139.7004, 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Shibuya_scramble_crossing.jpg/1200px-Shibuya_scramble_crossing.jpg'),
('메이지 신궁', '관광지', '일본 도쿄 시부야구 요요기 가미조노초 1-1', 35.6764, 139.6993, 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Meiji_Shrine_Harajuku_Tokyo_Japan.jpg/1200px-Meiji_Shrine_Harajuku_Tokyo_Japan.jpg'),
('아키하바라', '관광지', '일본 도쿄 지요다구 소토칸다', 35.6984, 139.7731, 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Akihabara_Electric_Town_outside_Akihabara_Station.jpg/1200px-Akihabara_Electric_Town_outside_Akihabara_Station.jpg'),
('신주쿠 교엔', '관광지', '일본 도쿄 신주쿠구 나이토초 11', 35.6851, 139.7100, 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Shinjuku_Gyoen_National_Garden_photo.jpg/1200px-Shinjuku_Gyoen_National_Garden_photo.jpg'),
('우에노 공원', '관광지', '일본 도쿄 다이토구 우에노 공원', 35.7155, 139.7737, 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Ueno_Park_Tokyo_2009.jpg/1200px-Ueno_Park_Tokyo_2009.jpg'),
('오다이바', '관광지', '일본 도쿄 미나토구 다이바', 35.6264, 139.7751, 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Odaiba_Fuji_TV.jpg/1200px-Odaiba_Fuji_TV.jpg'),

-- 오사카 관광지
('오사카성', '관광지', '일본 오사카부 오사카시 주오구 오사카조 1-1', 34.6873, 135.5262, 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Osaka_Castle_06bs3200.jpg/1200px-Osaka_Castle_06bs3200.jpg'),
('도톤보리', '관광지', '일본 오사카부 오사카시 주오구 도톤보리', 34.6687, 135.5012, 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Dotombori_Osaka_2009.jpg/1200px-Dotombori_Osaka_2009.jpg'),
('유니버설 스튜디오 재팬', '관광지', '일본 오사카부 오사카시 고노하나구 사쿠라지마 2-1-33', 34.6654, 135.4323, 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/USJ_globe.jpg/800px-USJ_globe.jpg'),
('신세카이', '관광지', '일본 오사카부 오사카시 나니와구 에비스히가시', 34.6524, 135.5060, 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Shinsekai_Tsutenkaku.jpg/800px-Shinsekai_Tsutenkaku.jpg'),

-- 교토 관광지
('후시미이나리 신사', '관광지', '일본 교토부 교토시 후시미구 후카쿠사 야부노우치초 68', 34.9671, 135.7727, 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Fushimi_Inari_Taisha_-_Torii_Path.jpg/1200px-Fushimi_Inari_Taisha_-_Torii_Path.jpg'),
('아라시야마 대나무숲', '관광지', '일본 교토부 교토시 우쿄구 사가오구라야마 다부치초', 35.0094, 135.6727, 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Kyoto_Arashiyama_Bamboo_Path.jpg/800px-Kyoto_Arashiyama_Bamboo_Path.jpg'),
('금각사', '관광지', '일본 교토부 교토시 기타구 긴카쿠지초 1', 35.0394, 135.7292, 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Kinkaku-ji_the_Golden_Pavilion_in_Kyoto_overlooking_the_garden_pond.jpg/1200px-Kinkaku-ji_the_Golden_Pavilion_in_Kyoto_overlooking_the_garden_pond.jpg'),
('기온 거리', '관광지', '일본 교토부 교토시 히가시야마구 기온마치', 35.0035, 135.7752, 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Gion_street_in_Kyoto.jpg/1200px-Gion_street_in_Kyoto.jpg'),
('청수사', '관광지', '일본 교토부 교토시 히가시야마구 기요미즈 1-294', 34.9948, 135.7850, 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Kiyomizu-dera_in_Kyoto-r.jpg/1200px-Kiyomizu-dera_in_Kyoto-r.jpg'),

-- 음식점 (도쿄)
('이치란 라멘 신주쿠점', '음식점', '일본 도쿄 신주쿠구 신주쿠 3-34-11', 35.6896, 139.7006, NULL),
('스시 사이토 (도쿄)', '음식점', '일본 도쿄 미나토구 니시아자부 1-11-11', 35.6587, 139.7274, NULL),
('몬자야키 거리', '음식점', '일본 도쿄 주오구 쓰키시마', 35.6641, 139.7834, NULL),
('츠키지 시장', '음식점', '일본 도쿄 주오구 쓰키지 5-2-1', 35.6654, 139.7706, NULL),

-- 음식점 (오사카)
('타코야키 도톤보리', '음식점', '일본 오사카부 오사카시 주오구 도톤보리 1-6-10', 34.6689, 135.5022, NULL),
('오코노미야키 후쿠타로', '음식점', '일본 오사카부 오사카시 주오구 센니치마에 2-3-17', 34.6714, 135.5048, NULL),

-- 숙박 (도쿄)
('파크 하얏트 도쿄', '숙박', '일본 도쿄 신주쿠구 니시신주쿠 3-7-1-2', 35.6867, 139.6906, NULL),
('도쿄 스테이션 호텔', '숙박', '일본 도쿄 지요다구 마루노우치 1-9-1', 35.6812, 139.7671, NULL),

-- 숙박 (오사카)
('리가 로얄 호텔 오사카', '숙박', '일본 오사카부 오사카시 기타구 나카노시마 5-3-68', 34.6937, 135.4908, NULL),
('도톤보리 호텔', '숙박', '일본 오사카부 오사카시 주오구 도톤보리 2-3-25', 34.6687, 135.5022, NULL);
