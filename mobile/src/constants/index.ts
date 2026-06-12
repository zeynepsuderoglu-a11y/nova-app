export const COLORS = {
  bg: '#0A0A0F',
  bgCard: '#13131A',
  bgElevated: '#1C1C27',
  border: '#2A2A3A',
  primary: '#C084FC',       // purple
  primaryGlow: '#A855F7',
  accent: '#F59E0B',        // amber - warm/emotional
  accentGlow: '#D97706',
  nova: '#E879F9',          // Nova's color - fuchsia
  text: '#F1F0FB',
  textMuted: '#9CA3AF',
  textDim: '#6B7280',
  success: '#10B981',
  error: '#EF4444',
};

export const FONTS = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
  serif: 'Lora-Regular',
  serifBold: 'Lora-Bold',
  serifItalic: 'Lora-Italic',
};

export const WRITING_TYPES = [
  {
    id: 'biography',
    label: 'Anı & Biyografi',
    emoji: '📖',
    description: 'Hayatını, anılarını, yaşadıklarını yaz',
    novaPersona: 'Meraklı, sabırlı, detay avcısı bir muhabir',
    color: '#F59E0B',
    firstQuestion: 'Hangi anın seni en çok şekillendirdiğini düşünüyorsun?',
  },
  {
    id: 'novel',
    label: 'Roman',
    emoji: '✨',
    description: 'Hayalindeki hikayeyi kurgu dünyasına dönüştür',
    novaPersona: 'Heyecanlı, yaratıcı bir co-yazar',
    color: '#C084FC',
    firstQuestion: 'Romanının ana karakteri kim — ve onu ne sürüklüyor?',
  },
  {
    id: 'story',
    label: 'Kısa Hikaye',
    emoji: '🌙',
    description: 'Çarpıcı, güçlü, unutulmaz bir hikaye',
    novaPersona: 'Odaklı, dramatik bir editör',
    color: '#818CF8',
    firstQuestion: 'Hikayenin ilk cümlesi nasıl başlıyor?',
  },
  {
    id: 'journal',
    label: 'Günlük & Deneme',
    emoji: '🌿',
    description: 'Düşüncelerini, hislerini, gözlemlerini kayıt altına al',
    novaPersona: 'Yargılamayan, içe dönük bir dost',
    color: '#10B981',
    firstQuestion: 'Bugün zihnini en çok ne işgal ediyor?',
  },
] as const;

export type WritingTypeId = typeof WRITING_TYPES[number]['id'];

export const FREE_PAGE_LIMIT = 5;
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';
