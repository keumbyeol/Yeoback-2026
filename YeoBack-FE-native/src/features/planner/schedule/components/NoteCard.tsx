import React, { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import {
  NoteCardCollapseIcon,
  NoteCardExpandIcon,
} from '@/features/planner/tool/components/icons';
import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  imageUrl?: string | null;
  title?: string | null;
  location?: string | null;
  style?: ViewStyle;
  defaultExpanded?: boolean;
  onHide?: () => void;
};

export function NoteCard({
  imageUrl,
  title,
  location,
  style,
  defaultExpanded = false,
  onHide,
}: Props) {
  const [expanded, setExpanded] =
    useState(defaultExpanded);

  return (
    <Pressable
      onPress={() =>
        setExpanded((prev) => !prev)
      }
      style={({ pressed }) => [
        styles.card,
        expanded
          ? styles.expandedCard
          : styles.collapsedCard,
        pressed && styles.pressed,
        style,
      ]}
    >
      {!expanded ? (
        <View style={styles.collapsedRow}>
          <Text
            style={styles.collapsedTitle}
            numberOfLines={1}
          >
            {title || '장소명'}
          </Text>

          <View style={styles.cardActions}>
            {!!onHide && (
              <Pressable
                onPress={(event) => {
                  event.stopPropagation();
                  onHide();
                }}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.hideButton,
                  pressed &&
                    styles.hideButtonPressed,
                ]}
              >
                <Text style={styles.hideButtonText}>
                  숨기기
                </Text>
              </Pressable>
            )}

            <NoteCardExpandIcon size={30} />
          </View>
        </View>
      ) : (
        <View style={styles.expandedContent}>
          {imageUrl ? (
            <Image
              source={{
                uri: imageUrl,
              }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.image,
                styles.imagePlaceholder,
              ]}
            >
              <Text style={styles.placeholderText}>
                No image
              </Text>
            </View>
          )}

          <View style={styles.info}>
            <View style={styles.expandedTitleRow}>
              <Text
                style={styles.title}
                numberOfLines={1}
              >
                {title || '장소명'}
              </Text>

              <View style={styles.cardActions}>
                {!!onHide && (
                  <Pressable
                    onPress={(event) => {
                      event.stopPropagation();
                      onHide();
                    }}
                    hitSlop={6}
                    style={({ pressed }) => [
                      styles.hideButton,
                      pressed &&
                        styles.hideButtonPressed,
                    ]}
                  >
                    <Text style={styles.hideButtonText}>
                      숨기기
                    </Text>
                  </Pressable>
                )}

                <NoteCardCollapseIcon size={30} />
              </View>
            </View>

            {!!location && (
              <Text
                style={styles.location}
                numberOfLines={2}
              >
                {location}
              </Text>
            )}
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#E2E7EE',
    borderRadius: 14,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.055,
    shadowRadius: 8,

    elevation: 2,
  },

  pressed: {
    opacity: 0.94,
  },

  collapsedCard: {
    width: 270,
    minHeight: 56,

    paddingLeft: 18,
    paddingRight: 12,
    paddingVertical: 10,

    justifyContent: 'center',
  },

  collapsedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },

  collapsedTitle: {
    flex: 1,

    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },

  expandedCard: {
    width: 270,
    padding: 12,
    paddingBottom: 15,
  },

  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  hideButton: {
    minHeight: 26,
    paddingHorizontal: 8,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },

  hideButtonPressed: {
    backgroundColor: '#F1F4F8',
  },

  hideButtonText: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: Colors.primaryMuted,
  },

  expandedContent: {
    gap: 12,
  },

  image: {
    width: '100%',
    aspectRatio: 1.35,

    borderRadius: 10,
    backgroundColor: '#F3F5F7',
  },

  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  placeholderText: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.primaryMuted,
  },

  info: {
    gap: 5,
  },

  expandedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  title: {
    flex: 1,

    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },

  location: {
    paddingRight: 34,

    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.primaryMuted,
  },
});

export default NoteCard;
