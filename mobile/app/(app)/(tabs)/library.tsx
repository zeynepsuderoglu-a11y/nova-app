import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { COLORS, WRITING_TYPES } from '../../../src/constants';
import { api } from '../../../src/lib/api';
import { useStore } from '../../../src/lib/store';

export default function Library() {
  const [books, setBooks] = useState<any[]>([]);
  const { setActiveBook } = useStore();

  useEffect(() => {
    api.books.list().then(setBooks).catch(() => {});
  }, []);

  const openBook = (book: any) => {
    setActiveBook(book);
    router.push('/(app)/book/view');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Kitaplığım</Text>
      {books.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📚</Text>
          <Text style={styles.emptyText}>Henüz kitabın yok.</Text>
          <Text style={styles.emptySub}>Nova ile yazmaya başla!</Text>
        </View>
      ) : (
        books.map((book) => {
          const type = WRITING_TYPES.find(t => t.id === book.writingType);
          return (
            <TouchableOpacity key={book.id} style={styles.card} onPress={() => openBook(book)} activeOpacity={0.8}>
              <Text style={styles.cardEmoji}>{type?.emoji ?? '📖'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{book.title}</Text>
                <Text style={styles.cardMeta}>{type?.label} · {book.pageCount ?? 0} sayfa</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity style={styles.editBtn} onPress={() => { setActiveBook(book); router.push('/(app)/nova/chat'); }}>
                  <Text style={styles.editBtnText}>Yaz</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40 },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.text, marginBottom: 28 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  emptySub: { color: COLORS.textMuted, fontSize: 15 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: COLORS.bgCard, borderRadius: 18, padding: 18,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 12,
  },
  cardEmoji: { fontSize: 32 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  cardMeta: { color: COLORS.textMuted, fontSize: 12, marginTop: 3 },
  actions: {},
  editBtn: { backgroundColor: COLORS.nova, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  editBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
