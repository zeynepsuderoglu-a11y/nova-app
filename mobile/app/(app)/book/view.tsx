import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { COLORS, WRITING_TYPES } from '../../../src/constants';
import { api } from '../../../src/lib/api';
import { useStore } from '../../../src/lib/store';

export default function BookView() {
  const { activeBook } = useStore();
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const writingType = WRITING_TYPES.find((t) => t.id === activeBook?.writingType);

  useEffect(() => {
    if (!activeBook) return;
    api.pages.list(activeBook.id)
      .then(setPages)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeBook]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.bookTitle} numberOfLines={1}>{activeBook?.title ?? 'Kitabım'}</Text>
          <Text style={styles.bookMeta}>{writingType?.label} · {pages.length} sayfa</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(app)/nova/chat')} style={styles.writeBtn}>
          <Text style={styles.writeBtnText}>Yaz</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={COLORS.nova} size="large" />
        </View>
      ) : pages.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>{writingType?.emoji ?? '📖'}</Text>
          <Text style={styles.emptyTitle}>Henüz sayfa yok</Text>
          <Text style={styles.emptySub}>Nova ile konuşmaya başla, sayfalar burada oluşsun.</Text>
          <TouchableOpacity style={styles.startBtn} onPress={() => router.push('/(app)/nova/chat')} activeOpacity={0.85}>
            <Text style={styles.startBtnText}>Nova ile Yaz →</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.pageList}>
          {pages.map((page, i) => (
            <View key={page.id} style={styles.page}>
              <Text style={styles.pageNumber}>— {i + 1} —</Text>
              <Text style={styles.pageText}>{page.content}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    paddingTop: 56, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 8 },
  backText: { color: COLORS.text, fontSize: 28 },
  bookTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  bookMeta: { color: COLORS.textDim, fontSize: 12, marginTop: 2 },
  writeBtn: { backgroundColor: COLORS.nova, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8 },
  writeBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 64, marginBottom: 20 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  emptySub: { color: COLORS.textMuted, fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  startBtn: { backgroundColor: COLORS.nova, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 32 },
  startBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },

  pageList: { paddingHorizontal: 28, paddingVertical: 40 },
  page: { marginBottom: 40 },
  pageNumber: { color: COLORS.textDim, fontSize: 13, textAlign: 'center', marginBottom: 20, letterSpacing: 2 },
  pageText: {
    fontSize: 17, color: COLORS.text, lineHeight: 30,
    fontFamily: 'serif',
  },
});
