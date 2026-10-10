import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { ModalCard } from '@/common/components/modal/ModalCard';
import { CopyIcon, EnvelopeIcon, LinkIcon, PersonPlusIcon } from '@/features/global/wishlist/components/icons';
import { FriendSuggestionCard } from '@/features/planner/member/components/FriendSuggestionCard';
import { MemberRow } from '@/features/planner/member/components/MemberRow';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const recentFriends = [
  { name: '김동양', email: 'dongyang@gmail.com', color: '#D9C9B8' },
  { name: '이미래', email: 'leemr@gmail.com', color: '#E3C9CE' },
  { name: '박주하', email: 'juha0808@gmail.com', color: '#C9B8A6' },
];

const members = [
  { name: '나', email: 'thisismyaccount@gmail.com', color: '#D9D9D9', isOwner: true },
  { name: '신희경', email: 'shinhee@gmail.com', color: '#E5CBAE' },
  { name: '이지성', email: 'Leejisung@gmail.com', color: '#8FC2CF' },
];

/** A tiny hand-drawn stand-in for the invite QR code image (no real asset available). */
function FakeQrCode({ size = 60 }: { size?: number }) {
  const cells = [
    [1, 1, 1, 0, 1],
    [1, 0, 1, 0, 0],
    [1, 1, 1, 0, 1],
    [0, 0, 0, 1, 0],
    [1, 0, 1, 1, 1],
  ];
  const cell = size / cells.length;
  return (
    <View style={{ width: size, height: size, backgroundColor: '#FFFFFF', borderRadius: 4, overflow: 'hidden' }}>
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <View
              key={`${r}-${c}`}
              style={{
                position: 'absolute',
                left: c * cell,
                top: r * cell,
                width: cell,
                height: cell,
                backgroundColor: Colors.primary,
              }}
            />
          ) : null,
        ),
      )}
    </View>
  );
}

/** Add Friends modal — invite trip companions. Modal, 503x646 (re:Add Friends, node 216:511). */
export default function AddFriendsScreen() {
  const router = useRouter();
  const [emailInput, setEmailInput] = useState('');
  const [invited, setInvited] = useState<Set<string>>(new Set());

  const toggleInvited = (email: string) => {
    setInvited((prev) => {
      const next = new Set(prev);
      if (next.has(email)) {
        next.delete(email);
      } else {
        next.add(email);
      }
      return next;
    });
  };

  return (
    <ModalCard width={503} height={646} onRequestClose={() => router.back()}>
      <View style={abs(32, 30, 28, 28)}>
        <PersonPlusIcon size={26} color={Colors.primary} />
      </View>
      <Text style={[abs(68, 28, 200, 32), styles.title]}>일행 추가</Text>
      <View style={[abs(32, 80, 439, 1), styles.divider]} />

      <View style={[abs(32, 108, 340, 46), styles.inputBox]}>
        <EnvelopeIcon size={16} color={Colors.primaryMuted} />
        <TextInput
          value={emailInput}
          onChangeText={setEmailInput}
          placeholder="이메일로 일행을 추가해 보세요"
          placeholderTextColor={Colors.primaryMuted}
          style={[styles.inputField, { outlineStyle: 'none' as any }]}
        />
      </View>
      <Pressable style={[abs(384, 108, 87, 46), styles.addButton]} onPress={() => setEmailInput('')}>
        <Text style={styles.addButtonLabel}>추가</Text>
      </Pressable>

      <View style={[abs(32, 172, 439, 96), styles.linkBox]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <LinkIcon size={17} color={Colors.primary} />
          <Text style={styles.linkTitle}>초대 링크 공유</Text>
        </View>
        <Text style={styles.linkSubtitle}>링크를 복사하거나 QR을 공유하여 일행을 추가하세요.</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 }}>
          <Text style={styles.linkUrl}>https://yeoback.com/share/test</Text>
          <CopyIcon size={16} color={Colors.primary} />
        </View>
        <View style={{ position: 'absolute', right: 16, top: 16 }}>
          <FakeQrCode size={60} />
        </View>
      </View>

      <Text style={[abs(32, 288, 180, 26), styles.sectionTitle]}>최근 일행</Text>
      <Pressable style={abs(410, 292, 60, 20)}>
        <Text style={styles.moreLabel}>더보기 +</Text>
      </Pressable>
      {recentFriends.map((f, i) => (
        <View key={f.email} style={abs(32 + i * 149, 324, 141)}>
          <FriendSuggestionCard
            name={f.name}
            email={f.email}
            avatarColor={f.color}
            width={141}
            onPress={() => toggleInvited(f.email)}
          />
          {invited.has(f.email) && (
            <View style={styles.invitedBadge}>
              <Text style={styles.invitedBadgeLabel}>✓</Text>
            </View>
          )}
        </View>
      ))}

      <Text style={[abs(32, 432, 220, 26), styles.sectionTitle]}>현재 함께하는 일행</Text>
      <Pressable style={abs(410, 436, 60, 20)}>
        <Text style={styles.moreLabel}>더보기 +</Text>
      </Pressable>
      <View style={[abs(32, 468, 439, 168), styles.memberListBox]}>
        {members.map((m, i) => (
          <View key={m.email}>
            <MemberRow name={m.name} email={m.email} avatarColor={m.color} isOwner={m.isOwner} width={439} height={56} />
            {i < members.length - 1 && <View style={[styles.memberDivider]} />}
          </View>
        ))}
      </View>
    </ModalCard>
  );
}

const styles = {
  title: { fontFamily: FontFamily.bold, fontSize: 24, color: Colors.primary },
  divider: { backgroundColor: '#E5E9EF' },
  inputBox: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBD1F5',
    backgroundColor: Colors.white,
  },
  inputPlaceholder: { fontFamily: FontFamily.regular, fontSize: 14, color: Colors.primaryMuted },
  inputField: { flex: 1, fontFamily: FontFamily.regular, fontSize: 14, color: Colors.primary },
  addButton: {
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  addButtonLabel: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.white },
  linkBox: {
    borderRadius: 14,
    backgroundColor: '#E9F0FF',
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  linkTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.primary },
  linkSubtitle: { fontFamily: FontFamily.regular, fontSize: 12, color: Colors.primaryMuted, marginTop: 6, maxWidth: 280 },
  linkUrl: { fontFamily: FontFamily.regular, fontSize: 14, color: Colors.primary, textDecorationLine: 'underline' as const },
  sectionTitle: { fontFamily: FontFamily.bold, fontSize: 19, color: Colors.primary },
  moreLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: Colors.primaryMuted },
  memberListBox: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBD1F5',
    overflow: 'hidden' as const,
  },
  memberDivider: {
    height: 1,
    backgroundColor: '#E5E9EF',
    marginHorizontal: 14,
  },
  invitedBadge: {
    position: 'absolute' as const,
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  invitedBadgeLabel: { fontFamily: FontFamily.semiBold, fontSize: 10, color: Colors.white },
};