
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Minus, Plus, RotateCcw } from 'lucide-react-native';
import Svg, {
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';

import type {
  ChallengeMapTemplate,
  ChallengeRegion,
} from '@/api/challenge';

import colors from '@/common/constants/scratchMapColors.json';

type ScratchMapProps = {
  mapTemplate: ChallengeMapTemplate | null;
  regions: ChallengeRegion[];
  onRevealRegion?: (regionId: number) => void | Promise<void>;
  revealingRegionId?: number | null;
};

type ScrollElement = {
  scrollLeft: number;
  scrollTop: number;
};

type WebTarget = {
  addEventListener: (
    type: string,
    listener: (event: any) => void,
    options?: { passive?: boolean }
  ) => void;
  removeEventListener: (
    type: string,
    listener: (event: any) => void
  ) => void;
  getBoundingClientRect: () => {
    left: number;
    top: number;
  };
  setPointerCapture?: (id: number) => void;
  releasePointerCapture?: (id: number) => void;
  style?: {
    cursor?: string;
    userSelect?: string;
  };
};

type LabelPosition = {
  x: number;
  y: number;
  fontSize: number;
};

const LOCKED_COLOR = colors.locked;
const PASTEL_COLORS = Object.values(colors.pastel);
const GOLD_COLOR = colors.gold;
const GOLD_LIGHT_COLOR = colors.goldLight;

const FADE_MS = 1500;

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.25;

function parseViewBox(viewBox?: string | null) {
  const values = (viewBox ?? '0 0 850 918')
    .trim()
    .split(/[\s,]+/)
    .map(Number);

  if (
    values.length !== 4 ||
    values.some((value) => !Number.isFinite(value)) ||
    values[2] <= 0 ||
    values[3] <= 0
  ) {
    return {
      x: 0,
      y: 0,
      width: 850,
      height: 918,
    };
  }

  return {
    x: values[0],
    y: values[1],
    width: values[2],
    height: values[3],
  };
}

function getRegionName(region: {
  regionCode: string;
  regionName?: string | null;
  name?: string | null;
  displayName?: string | null;
}) {
  const original =
    region.regionName ||
    region.name ||
    region.displayName ||
    region.regionCode;

  return original
    .replace(/특별자치시$/, '')
    .replace(/특별자치도$/, '')
    .replace(/특별시$/, '')
    .replace(/광역시$/, '')
    .replace(/자치시$/, '')
    .replace(/자치도$/, '')
    .replace(/시$/, '')
    .replace(/군$/, '')
    .replace(/구$/, '')
    .replace(/도$/, '');
}

function getLabelPositionFromPath(
  path: SVGPathElement,
  name: string
): LabelPosition | null {
  const bbox = path.getBBox();

  if (
    !Number.isFinite(bbox.x) ||
    !Number.isFinite(bbox.y) ||
    bbox.width <= 0 ||
    bbox.height <= 0
  ) {
    return null;
  }
  const svg = path.ownerSVGElement;

  if (
    !svg ||
    typeof path.isPointInFill !== 'function'
  ) {
    return null;
  }

  const point = svg.createSVGPoint();

  const columns = 55;
  const rows = Math.max(
    20,
    Math.round(55 * (bbox.height / Math.max(bbox.width, 1)))
  );

  const cellWidth = bbox.width / columns;
  const cellHeight = bbox.height / rows;

  const inside: boolean[][] = [];

  for (let row = 0; row < rows; row++) {
    inside[row] = [];

    for (let col = 0; col < columns; col++) {
      point.x = bbox.x + (col + 0.5) * cellWidth;
      point.y = bbox.y + (row + 0.5) * cellHeight;

      inside[row][col] = path.isPointInFill(point);
    }
  }

  const fontSizes = [10, 9, 8, 7, 6, 5];

  const centerX = bbox.x + bbox.width / 2;
  const centerY = bbox.y + bbox.height / 2;

  for (const fontSize of fontSizes) {
    const textWidth =
      name.length * fontSize * 0.95;

    const halfWidth = textWidth / 2 + 1.5;
    const halfHeight = fontSize * 0.7 + 1;

    let best:
      | {
          x: number;
          y: number;
          score: number;
        }
      | undefined;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        if (!inside[row][col]) continue;

        const x =
          bbox.x + (col + 0.5) * cellWidth;

        const y =
          bbox.y + (row + 0.5) * cellHeight;

        const samplePoints = [
          [x, y],
          [x - halfWidth, y],
          [x + halfWidth, y],
          [x, y - halfHeight],
          [x, y + halfHeight],
          [x - halfWidth, y - halfHeight],
          [x + halfWidth, y - halfHeight],
          [x - halfWidth, y + halfHeight],
          [x + halfWidth, y + halfHeight],
          [x - halfWidth / 2, y],
          [x + halfWidth / 2, y],
        ];

        const fits = samplePoints.every(([px, py]) => {
          point.x = px;
          point.y = py;

          return path.isPointInFill(point);
        });

        if (!fits) continue;

        const distanceFromCenter = Math.hypot(
          x - centerX,
          y - centerY
        );

        const score = -distanceFromCenter;

        if (!best || score > best.score) {
          best = { x, y, score };
        }
      }
    }

    if (best) {
      return {
        x: best.x,
        y: best.y,
        fontSize,
      };
    }
  }

  return null;
}

export function ScratchMap({
  mapTemplate,
  regions,
  onRevealRegion,
  revealingRegionId,
}: ScratchMapProps) {
  const [zoom, setZoom] = useState(1);
  const [viewportWidth, setViewportWidth] = useState(0);

  const [goldGlow, setGoldGlow] = useState(true);

  const [fadingCode, setFadingCode] = useState<string | null>(null);
  const [fadeProgress, setFadeProgress] = useState(0);

  const [labelPositions, setLabelPositions] = useState<
    Record<string, LabelPosition>
  >({});

  const viewportRef = useRef<View>(null);
  const horizontalScrollRef = useRef<ScrollView>(null);
  const verticalScrollRef = useRef<ScrollView>(null);

  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const fadeTimerRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );

  const revealLockRef = useRef(false);
  const mountedRef = useRef(true);

  const lastDragAtRef = useRef(0);

  const dragRef = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    pointerId: number;
    moved: boolean;
  } | null>(null);

  const pendingAnchorRef = useRef<{
    x: number;
    y: number;
    zoom: number;
  } | null>(null);

  const bounds = useMemo(
    () => parseViewBox(mapTemplate?.viewBox),
    [mapTemplate?.viewBox]
  );

  const regionsByCode = useMemo(
    () =>
      new Map(
        regions.map((region) => [
          region.regionCode,
          region,
        ])
      ),
    [regions]
  );

  const sortedRegions = useMemo(
  () =>
    [...(mapTemplate?.regions ?? [])].sort(
      (a, b) =>
        (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
    ),
  [mapTemplate?.regions]
);

  const regionNames = useMemo(() => {
    const names = new Map<string, string>();

    sortedRegions.forEach((region) => {
      names.set(
        region.regionCode,
        getRegionName({
          regionCode: region.regionCode,
          regionName: (region as any).regionName,
          name: (region as any).name,
          displayName: (region as any).displayName,
        })
      );
    });

    return names;
  }, [sortedRegions]);

  const clearFadeTimer = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      clearFadeTimer();
    };
  }, [clearFadeTimer]);

  useEffect(() => {
    if (
      !regions.some(
        (region) => region.status === 'REVEALABLE'
      )
    ) {
      return;
    }

    const interval = setInterval(() => {
      setGoldGlow((current) => !current);
    }, 850);

    return () => clearInterval(interval);
  }, [regions]);

  const startReveal = useCallback(
    (regionCode: string, regionId: number) => {
      if (
        revealLockRef.current ||
        (revealingRegionId !== null &&
          revealingRegionId !== undefined) ||
        !onRevealRegion
      ) {
        return;
      }

      if (Date.now() - lastDragAtRef.current < 250) {
        return;
      }

      const region = regionsByCode.get(regionCode);

      if (
        !region ||
        region.status !== 'REVEALABLE'
      ) {
        return;
      }

      revealLockRef.current = true;

      setFadingCode(regionCode);
      setFadeProgress(0);

      clearFadeTimer();

      const startedAt = Date.now();

      fadeTimerRef.current = setInterval(() => {
        const elapsed = Date.now() - startedAt;
        const progress = Math.min(
          1,
          elapsed / FADE_MS
        );

        if (!mountedRef.current) {
          clearFadeTimer();
          return;
        }

        setFadeProgress(progress);

        if (progress < 1) {
          return;
        }

        clearFadeTimer();

        Promise.resolve()
          .then(() => onRevealRegion(regionId))
          .catch((error) => {
            console.error(
              '지역 공개 요청 실패:',
              error
            );
          })
          .finally(() => {
            if (!mountedRef.current) {
              return;
            }

            revealLockRef.current = false;
            setFadingCode(null);
            setFadeProgress(0);
          });
      }, 24);
    },
    [
      revealingRegionId,
      onRevealRegion,
      regionsByCode,
      clearFadeTimer,
    ]
  );

  const startRevealRef = useRef(startReveal);
  startRevealRef.current = startReveal;

  const getHorizontal = () =>
    horizontalScrollRef.current as unknown as ScrollElement | null;

  const getVertical = () =>
    verticalScrollRef.current as unknown as ScrollElement | null;

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    const anchor = pendingAnchorRef.current;

    if (!anchor) {
      return;
    }

    pendingAnchorRef.current = null;

    const horizontal = getHorizontal();
    const vertical = getVertical();

    if (!horizontal || !vertical) {
      return;
    }

    const ratio = zoom / anchor.zoom;

    horizontal.scrollLeft =
      (horizontal.scrollLeft + anchor.x) * ratio -
      anchor.x;

    vertical.scrollTop =
      (vertical.scrollTop + anchor.y) * ratio -
      anchor.y;
  }, [zoom]);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    const target =
      viewportRef.current as unknown as WebTarget | null;

    if (!target?.addEventListener) {
      return;
    }

    if (target.style) {
      target.style.cursor =
        zoomRef.current > 1 ? 'grab' : 'default';

      target.style.userSelect = 'none';
    }

    const onWheel = (event: {
      deltaY: number;
      clientX: number;
      clientY: number;
      preventDefault: () => void;
    }) => {
      event.preventDefault();

      const previous = zoomRef.current;

      const next = Math.max(
        MIN_ZOOM,
        Math.min(
          MAX_ZOOM,
          Math.round(
            (
              previous +
              (event.deltaY < 0
                ? ZOOM_STEP
                : -ZOOM_STEP)
            ) * 100
          ) / 100
        )
      );

      if (next === previous) {
        return;
      }

      const rect = target.getBoundingClientRect();

      pendingAnchorRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        zoom: previous,
      };

      zoomRef.current = next;
      setZoom(next);
    };

    const onDown = (event: {
      clientX: number;
      clientY: number;
      button: number;
      pointerId: number;
    }) => {
      if (
        event.button !== 0 ||
        zoomRef.current <= 1
      ) {
        return;
      }

      const horizontal = getHorizontal();
      const vertical = getVertical();

      if (!horizontal || !vertical) {
        return;
      }

      dragRef.current = {
        x: event.clientX,
        y: event.clientY,
        left: horizontal.scrollLeft,
        top: vertical.scrollTop,
        pointerId: event.pointerId,
        moved: false,
      };
    };

    const onMove = (event: {
      clientX: number;
      clientY: number;
      pointerId: number;
    }) => {
      const start = dragRef.current;

      if (
        !start ||
        start.pointerId !== event.pointerId
      ) {
        return;
      }

      const horizontal = getHorizontal();
      const vertical = getVertical();

      if (!horizontal || !vertical) {
        return;
      }

      const distance = Math.hypot(
        event.clientX - start.x,
        event.clientY - start.y
      );

      if (!start.moved && distance < 6) {
        return;
      }

      if (!start.moved) {
        start.moved = true;

        target.setPointerCapture?.(
          start.pointerId
        );

        if (target.style) {
          target.style.cursor = 'grabbing';
        }
      }

      horizontal.scrollLeft =
        start.left -
        (event.clientX - start.x);

      vertical.scrollTop =
        start.top -
        (event.clientY - start.y);
    };

    const onUp = (event: {
      pointerId: number;
    }) => {
      const start = dragRef.current;

      if (
        !start ||
        start.pointerId !== event.pointerId
      ) {
        return;
      }

      if (start.moved) {
        lastDragAtRef.current = Date.now();

        try {
          target.releasePointerCapture?.(
            event.pointerId
          );
        } catch {
          // 이미 해제된 포인터
        }
      }

      dragRef.current = null;

      if (target.style) {
        target.style.cursor =
          zoomRef.current > 1
            ? 'grab'
            : 'default';
      }
    };

    const onClick = (event: {
      target: any;
    }) => {
      if (
        Date.now() - lastDragAtRef.current <
        250
      ) {
        return;
      }

      let element = event.target;

      let regionId: number | null = null;

      while (element && element !== target) {
        const id =
          typeof element.getAttribute === 'function'
            ? element.getAttribute('id')
            : null;

        if (
          typeof id === 'string' &&
          id.startsWith('scratch-region-')
        ) {
          const parsed = Number(
            id.replace('scratch-region-', '')
          );

          if (Number.isSafeInteger(parsed)) {
            regionId = parsed;
          }

          break;
        }

        element = element.parentNode;
      }

      if (regionId === null) {
        return;
      }

      const templateRegion = sortedRegions.find(
        (region) =>
          region.mapRegionId === regionId
      );

      if (!templateRegion) {
        return;
      }

      const challengeRegion = regionsByCode.get(
        templateRegion.regionCode
      );

      if (
        !challengeRegion ||
        challengeRegion.status !== 'REVEALABLE'
      ) {
        return;
      }

      startRevealRef.current(
        templateRegion.regionCode,
        challengeRegion.regionId
      );
    };

    target.addEventListener(
      'wheel',
      onWheel,
      { passive: false }
    );

    target.addEventListener(
      'pointerdown',
      onDown
    );

    target.addEventListener(
      'pointermove',
      onMove
    );

    target.addEventListener(
      'pointerup',
      onUp
    );

    target.addEventListener(
      'pointercancel',
      onUp
    );

    target.addEventListener(
      'click',
      onClick
    );

    return () => {
      target.removeEventListener(
        'wheel',
        onWheel
      );

      target.removeEventListener(
        'pointerdown',
        onDown
      );

      target.removeEventListener(
        'pointermove',
        onMove
      );

      target.removeEventListener(
        'pointerup',
        onUp
      );

      target.removeEventListener(
        'pointercancel',
        onUp
      );

      target.removeEventListener(
        'click',
        onClick
      );
    };
  }, [
    mapTemplate?.mapTemplateId,
    sortedRegions,
    regionsByCode,
  ]);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    if (!mapTemplate || !viewportWidth) {
      return;
    }

    const positions: Record<string, LabelPosition> = {};

    for (const region of sortedRegions) {
      const element = document.getElementById(
        `scratch-region-${region.mapRegionId}`
      );

      if (!(element instanceof SVGPathElement)) {
        continue;
      }

      const name = regionNames.get(region.regionCode);

      if (!name) {
        continue;
      }

      const position = getLabelPositionFromPath(
        element,
        name
      );

      if (position) {
        positions[region.regionCode] = position;
      }
    }

    setLabelPositions(positions);
  }, [
    mapTemplate,
    sortedRegions,
    regionNames,
    viewportWidth,
  ]);

  if (
    !mapTemplate ||
    !mapTemplate.regions?.length
  ) {
    return (
      <View className="min-h-[320px] items-center justify-center rounded-xl bg-background-blue px-5">
        <Text className="font-pretendard-medium text-[14px] text-text-secondary">
          등록된 스크래치 지도 템플릿이 없어요.
        </Text>
      </View>
    );
  }

  const { x, y, width, height } = bounds;

  const viewBox = `${x} ${y} ${width} ${height}`;

  const mapWidth = viewportWidth * zoom;
  const mapHeight =
    mapWidth * (height / width);

  const edge = Math.max(width, height);

  const zoomIn = () =>
    setZoom((current) =>
      Math.min(
        MAX_ZOOM,
        current + ZOOM_STEP
      )
    );

  const zoomOut = () =>
    setZoom((current) =>
      Math.max(
        MIN_ZOOM,
        current - ZOOM_STEP
      )
    );

  const resetZoom = () => setZoom(1);

  return (
    <View className="w-full overflow-hidden rounded-xl bg-background-blue p-3">
      <View className="mb-3 flex-row items-center justify-end gap-2">
        <Text className="mr-1 font-pretendard-medium text-[12px] text-text-secondary">
          {Math.round(zoom * 100)}%
        </Text>

        <ZoomButton
          label="축소"
          disabled={zoom <= MIN_ZOOM}
          onPress={zoomOut}
          icon={
            <Minus
              size={17}
              color={
                zoom <= MIN_ZOOM
                  ? '#AAB8C7'
                  : '#397FC2'
              }
            />
          }
        />

        <ZoomButton
          label="확대"
          disabled={zoom >= MAX_ZOOM}
          onPress={zoomIn}
          icon={
            <Plus
              size={17}
              color={
                zoom >= MAX_ZOOM
                  ? '#AAB8C7'
                  : '#397FC2'
              }
            />
          }
        />

        <ZoomButton
          label="확대 초기화"
          disabled={zoom === 1}
          onPress={resetZoom}
          icon={
            <RotateCcw
              size={16}
              color={
                zoom === 1
                  ? '#AAB8C7'
                  : '#397FC2'
              }
            />
          }
        />
      </View>

      <View
        ref={viewportRef}
        className="w-full overflow-hidden rounded-lg"
        onLayout={(event) => {
          const nextWidth =
            event.nativeEvent.layout.width;

          if (
            nextWidth > 0 &&
            nextWidth !== viewportWidth
          ) {
            setViewportWidth(nextWidth);
          }
        }}
        style={{
          aspectRatio: width / height,
        }}
      >
        {viewportWidth > 0 && (
          <ScrollView
            ref={horizontalScrollRef}
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={
              zoom > 1
            }
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{
              width: mapWidth,
              height: mapHeight,
            }}
          >
            <ScrollView
              ref={verticalScrollRef}
              nestedScrollEnabled
              showsVerticalScrollIndicator={
                zoom > 1
              }
              showsHorizontalScrollIndicator={false}
              style={{
                width: mapWidth,
                height:
                  viewportWidth *
                  (height / width),
              }}
              contentContainerStyle={{
                width: mapWidth,
                height: mapHeight,
              }}
            >
              <Svg
                width={mapWidth}
                height={mapHeight}
                viewBox={viewBox}
              >
                <Rect
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  fill="#E8F2FC"
                />

                {sortedRegions.map(
                  (region, index) => {
                    const challengeRegion =
                      regionsByCode.get(
                        region.regionCode
                      );

                    const status =
                      challengeRegion?.status ??
                      'LOCKED';

                    const isRevealed =
                      status === 'REVEALED';

                    const isFading =
                      fadingCode ===
                      region.regionCode;

                    const pastel =
                      PASTEL_COLORS[
                        index %
                          PASTEL_COLORS.length
                      ];

                    const nativePressProps =
                      Platform.OS === 'web'
                        ? {}
                        : {
                            onPress: () => {
                              if (
                                status !==
                                  'REVEALABLE' ||
                                !challengeRegion
                              ) {
                                return;
                              }

                              startReveal(
                                region.regionCode,
                                challengeRegion.regionId
                              );
                            },
                          };

                    return (
                      <Path
                        key={`base-${region.mapRegionId}`}
                        id={`scratch-region-${region.mapRegionId}`}
                        d={region.svgPath}
                        fill={
                          isRevealed ||
                          isFading
                            ? pastel
                            : LOCKED_COLOR
                        }
                        stroke="#FFFFFF"
                        strokeWidth={
                          edge * 0.0009
                        }
                        strokeLinejoin="round"
                        {...nativePressProps}
                      />
                    );
                  }
                )}

                {sortedRegions.map(
                  (region) => {
                    if (
                      region.regionCode !==
                      fadingCode
                    ) {
                      return null;
                    }

                    return (
                      <Path
                        key={`fade-${region.mapRegionId}`}
                        d={region.svgPath}
                        fill={LOCKED_COLOR}
                        opacity={Math.pow(
                          1 - fadeProgress,
                          1.35
                        )}
                        pointerEvents="none"
                      />
                    );
                  }
                )}

                {sortedRegions.map(
                  (region) => {
                    const challengeRegion =
                      regionsByCode.get(
                        region.regionCode
                      );

                    if (
                      challengeRegion?.status !==
                        'REVEALABLE' ||
                      fadingCode ===
                        region.regionCode
                    ) {
                      return null;
                    }

                    return (
                      <Path
                        key={`gold-${region.mapRegionId}`}
                        d={region.svgPath}
                        fill="none"
                        stroke={GOLD_COLOR}
                        strokeWidth={
                          edge * 0.0017
                        }
                        strokeLinejoin="round"
                        opacity={
                          goldGlow
                            ? 1
                            : 0.82
                        }
                        pointerEvents="none"
                      />
                    );
                  }
                )}

                {sortedRegions.map(
                  (region) => {
                    const challengeRegion =
                      regionsByCode.get(
                        region.regionCode
                      );

                    if (
                      challengeRegion?.status !==
                        'REVEALABLE' ||
                      fadingCode ===
                        region.regionCode
                    ) {
                      return null;
                    }

                    return (
                      <Path
                        key={`gold-light-${region.mapRegionId}`}
                        d={region.svgPath}
                        fill="none"
                        stroke={
                          GOLD_LIGHT_COLOR
                        }
                        strokeWidth={
                          edge * 0.00065
                        }
                        strokeLinejoin="round"
                        opacity={
                          goldGlow
                            ? 0.95
                            : 0.18
                        }
                        pointerEvents="none"
                      />
                    );
                  }
                )}

                {sortedRegions.map((region) => {
                  const challengeRegion = regionsByCode.get(
                    region.regionCode
                  );

                  const isRevealed =
                    challengeRegion?.status === 'REVEALED';

                  const isFading =
                    fadingCode === region.regionCode;

                  if (!isRevealed && !isFading) {
                    return null;
                  }

                  const position =
                    labelPositions[region.regionCode];

                  if (!position) {
                    return null;
                  }

                  const regionName =
                    regionNames.get(region.regionCode) ??
                    region.regionCode;

                  return (
                    <SvgText
                      key={`label-${region.mapRegionId}`}
                      x={position.x}
                      y={position.y}
                      fontSize={position.fontSize}
                      fontFamily="Pretendard-Light"
                      fontWeight="200"
                      fill="#42556B"
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      opacity={
                        isFading
                          ? fadeProgress
                          : 1
                      }
                      pointerEvents="none"
                    >
                      {regionName}
                    </SvgText>
                  );
                })}
              </Svg>
            </ScrollView>
          </ScrollView>
        )}
      </View>

      {zoom > 1 ? (
        <Text className="mt-2 text-center font-pretendard text-[11px] text-text-secondary">
          마우스로 지도를 잡고 끌어 이동할 수 있어요.
          휠은 커서 위치를 중심으로 확대·축소해요.
        </Text>
      ) : Platform.OS === 'web' ? (
        <Text className="mt-2 text-center font-pretendard text-[11px] text-text-secondary">
          황금색 테두리 지역을 클릭하면 색상이 서서히 드러나요.
          휠로 확대·축소할 수 있어요.
        </Text>
      ) : null}

      <View className="mt-3 flex-row flex-wrap justify-center gap-4">
        <Legend
          color={LOCKED_COLOR}
          label="방문 전"
        />

        <Legend
          color={GOLD_COLOR}
          label="황금색 테두리: 스크래치 가능"
        />

        <Legend
          color={PASTEL_COLORS[0]}
          label="공개 완료"
        />
      </View>
    </View>
  );
}

function ZoomButton({
  label,
  disabled,
  onPress,
  icon,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
  icon: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="h-9 w-9 items-center justify-center rounded-lg border border-border bg-white"
      style={{
        opacity: disabled ? 0.55 : 1,
      }}
    >
      {icon}
    </Pressable>
  );
}

function Legend({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View
        style={{
          width: 10,
          height: 10,
          borderRadius: 3,
          backgroundColor: color,
        }}
      />

      <Text className="font-pretendard text-[12px] text-text-secondary">
        {label}
      </Text>
    </View>
  );
}

export default ScratchMap;
