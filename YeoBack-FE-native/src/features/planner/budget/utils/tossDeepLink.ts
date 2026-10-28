import { Linking, Platform } from 'react-native';

export type TossTransferResult =
  | { status: 'opened' }
  | { status: 'desktop' }
  | { status: 'failed'; message: string };

const TOSS_BANK_NAMES: Record<string, string> = {
  'KB국민은행': '국민',
  '국민은행': '국민',
  '신한은행': '신한',
  '우리은행': '우리',
  '하나은행': '하나',
  'NH농협은행': '농협',
  '농협은행': '농협',
  'IBK기업은행': '기업',
  '기업은행': '기업',
  '카카오뱅크': '카카오',
  '토스뱅크': '토스뱅크',
  '부산은행': '부산',
  '대구은행': '대구',
  'SC제일은행': 'SC제일',
  '우체국': '우체국',
  '새마을금고': '새마을',
  '신협': '신협',
  '수협은행': '수협',
};

export interface TossTransferInput {
  bankName: string;
  accountNumber: string;
  amount: number;
}

export function createTossDeepLink({
  bankName,
  accountNumber,
  amount,
}: TossTransferInput): string {
  const tossBankName = TOSS_BANK_NAMES[bankName];

  if (!tossBankName) {
    throw new Error('지원하지 않는 은행입니다.');
  }

  const cleanAccountNumber = accountNumber.replace(/[\s-]/g, '');

  if (!/^\d{8,20}$/.test(cleanAccountNumber)) {
    throw new Error('계좌번호를 확인해 주세요.');
  }

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error('올바른 송금 금액을 입력해 주세요.');
  }

  return (
    `supertoss://send` +
    `?bank=${encodeURIComponent(tossBankName)}` +
    `&accountNo=${encodeURIComponent(cleanAccountNumber)}` +
    `&amount=${amount}`
  );
}

function isMobileWeb(): boolean {
  if (Platform.OS !== 'web') return false;

  if (typeof navigator === 'undefined') return false;

  const userAgent = navigator.userAgent;

  return /Android|iPhone|iPad|iPod/i.test(userAgent);
}

export async function openTossTransfer(
  deepLinkUrl: string
): Promise<TossTransferResult> {
  if (!deepLinkUrl.startsWith('supertoss://send?')) {
    return {
      status: 'failed',
      message: '올바르지 않은 토스 송금 링크입니다.',
    };
  }

  if (Platform.OS === 'web' && !isMobileWeb()) {
    return { status: 'desktop' };
  }

  try {
    if (Platform.OS === 'web') {
      window.location.href = deepLinkUrl;

      return { status: 'opened' };
    }

    await Linking.openURL(deepLinkUrl);

    return { status: 'opened' };
  } catch {
    return {
      status: 'failed',
      message: '토스 앱을 실행하지 못했습니다. 설치 여부를 확인해 주세요.',
    };
  }
}