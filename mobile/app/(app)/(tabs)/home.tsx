import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, WRITING_TYPES } from '../../../src/constants';
import { api } from '../../../src/lib/api';
import { useStore } from '../../../src/lib/store';

const { width } = Dimensions.get('window');

export default function Home() {
  const { user, activeBook, setActiveBook } = useStore();
  const [books, setBooks] = useState<any[]>([]);
  const [dailyTask, setDailyTask] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const bookList = await api.books.list();
      setBooks(bookList);
      if (bookList.length > 0) {
        const latest = bookList[0];
        setActiveBook(latest);
        const task = await api.nova.dailyTask(latest.id);
        setDailyTask(task.task);
      }
    } catch {}
    setLoading(false);
  };

  const openBook = (book: any) => {
    setActiveBook(book);
    router.push('/(app)/nova/chat');
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting}, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={styles.sub}>Nova seni bekliyor.</Text>
        </View>
        {!user?.isPro && (
          <TouchableOpacity style={styles.proBadge} onPress={() => router.push('/(app)/paywall')}>
            <Text style={styles.proBadgeText}>Pro'ya Geç ✨</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Daily task */}
      {dailyTask && (
        <TouchableOpacity
          style={styles.taskCard}
          onPress={() => activeBook && openBook(activeBook)}
          activeOpacity={0.85}
        >
          <View style={styles.taskHeader}>
            <Text style={styles.taskLabel}>🌅 Günlük Görev</Text>
            <Text style={styles.taskAction}>Başla →</Text>
          </View>
          <Text style={styles.taskText}>{dailyTask}</Text>
        </TouchableOpacity>
      )}

      {/* Active book */}
      {activeBook && (
        <TouchableOpacity style={styles.activeBookCard} onPress={() => openBook(activeBook)} activeOpacity={0.85}>
          <View style={styles.activeBookTop}>
            <Text style={styles.activeBookEmoji}>
              {WRITING_TYPES.find(t => t.id === activeBook.writingType)?.emoji ?? '📖'}
            </Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.activeBookTitle}>{activeBook.title}</Text>
              <Text style={styles.activeBookMeta}>
                {WRITING_TYPES.find(t => t.id === activeBook.writingType)?.label} · {activeBook.pageCount ?? 0} sayfa
              </Text>
            </View>
            <View style={styles.continueBtn}>
              <Text style={styles.continueBtnText}>Devam →</Text>
            </View>
          </View>
          {activeBook.lastCliffhanger && (
            <View style={styles.cliffhanger}>
              <Text style={styles.cliffhangerLabel}>Nova'nın sorusu:</Text>
              <Text style={styles.cliffhangerText}>"{activeBook.lastCliffhanger}"</Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      {/* Quick start */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Yeni Bir Şey Yaz</Text>
        <View style={styles.typeRow}>
          {WRITING_TYPES.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[styles.typeChip, { borderColor: type.color }]}
              onPress={() => router.push('/(app)/select-type')}
              activeOpacity={0.8}
            >
              <Text style={styles.typeChipEmoji}>{type.emoji}</Text>
              <Text style={[styles.typeChipLabel, { color: type.color }]}>{type.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* All books */}
      {books.length > 1 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kitapların</Text>
          {books.slice(1).map((book) => (
            <TouchableOpacity
              key={book.id}
              style={styles.bookRow}
              onPress={() => openBook(book)}
              activeOpacity={0.8}
            >
              <Text style={styles.bookRowEmoji}>
                {WRITING_TYPES.find(t => t.id === book.writingType)?.emoji ?? '📖'}
              </Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.bookRowTitle}>{book.title}</Text>
                <Text style={styles.bookRowMeta}>{book.pageCount ?? 0} sayfa</Text>
              </View>
              <Text style={styles.bookRowArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  greeting: { fontSize: 26, fontWeight: '800', color: COLORS.text },
  sub: { color: COLORS.textMuted, fontSize: 14, marginTop: 4 },
  proBadge: { backgroundColor: `${COLORS.accent}22`, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.accent },
  proBadgeText: { color: COLORS.accent, fontSize: 13, fontWeight: '700' },

  taskCard: {
    backgroundColor: `${COLORS.nova}18`, borderRadius: 20, padding: 18,
    borderWidth: 1, borderColor: `${COLORS.nova}40`, marginBottom: 20,
  },
  taskHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  taskLabel: { color: COLORS.nova, fontSize: 13, fontWeight: '700' },
  taskAction: { color: COLORS.nova, fontSize: 13, fontWeight: '700' },
  taskText: { color: COLORS.text, fontSize: 15, lineHeight: 22 },

  activeBookCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 28,
  },
  activeBookTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  activeBookEmoji: { fontSize: 36 },
  activeBookTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  activeBookMeta: { color: COLORS.textMuted, fontSize: 13, marginTop: 2 },
  continueBtn: { backgroundColor: COLORS.nova, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 },
  continueBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  cliffhanger: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: COLORS.border },
  cliffhangerLabel: { color: COLORS.nova, fontSize: 12, fontWeight: '600', marginBottom: 4 },
  cliffhangerText: { color: COLORS.textMuted, fontSize: 14, fontStyle: 'italic', lineHeight: 20 },

  section: { marginBottom: 28 },
  sectionTitle: { color: COLORS.textMuted, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1, borderRadius: 24, paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: COLORS.bgCard,
  },
  typeChipEmoji: { fontSize: 16 },
  typeChipLabel: { fontSize: 13, fontWeight: '600' },

  bookRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: COLORS.bgCard, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 10,
  },
  bookRowEmoji: { fontSize: 28 },
  bookRowTitle: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
  bookRowMeta: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  bookRowArrow: { color: COLORS.textDim, fontSize: 22 },
});
