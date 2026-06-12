import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, Alert, Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, WRITING_TYPES, WritingTypeId } from '../../src/constants';
import { api } from '../../src/lib/api';
import { useStore } from '../../src/lib/store';

const { width } = Dimensions.get('window');

export default function SelectType() {
  const [selected, setSelected] = useState<WritingTypeId | null>(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const { setActiveBook } = useStore();

  const selectedType = WRITING_TYPES.find((t) => t.id === selected);

  const handleCreate = async () => {
    if (!selected) { Alert.alert('Seçim yap', 'Bir yazı türü seç.'); return; }
    const bookTitle = title.trim() || (selectedType?.label ?? 'Kitabım');
    setLoading(true);
    try {
      const book = await api.books.create({ title: bookTitle, writing_type: selected });
      setActiveBook(book);
      router.replace('/(app)/nova/chat');
    } catch (e: any) {
      Alert.alert('Hata', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.novaLabel}>Nova</Text>
        <Text style={styles.title}>Ne yazmak{'\n'}istiyorsun?</Text>
        <Text style={styles.sub}>Nova, seçimine göre sana özel bir yol arkadaşı olacak.</Text>
      </View>

      <View style={styles.grid}>
        {WRITING_TYPES.map((type) => {
          const isSelected = selected === type.id;
          return (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.card,
                isSelected && { borderColor: type.color, backgroundColor: `${type.color}18` },
              ]}
              onPress={() => setSelected(type.id)}
              activeOpacity={0.8}
            >
              <Text style={styles.cardEmoji}>{type.emoji}</Text>
              <Text style={[styles.cardLabel, isSelected && { color: type.color }]}>{type.label}</Text>
              <Text style={styles.cardDesc}>{type.description}</Text>
              {isSelected && (
                <View style={[styles.selectedBadge, { backgroundColor: type.color }]}>
                  <Text style={styles.selectedBadgeText}>Seçildi</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {selected && (
        <View style={styles.titleSection}>
          <Text style={styles.label}>Kitabına bir isim ver <Text style={styles.optional}>(isteğe bağlı)</Text></Text>
          <TextInput
            style={styles.input}
            placeholder={selectedType?.label ?? 'Kitabım'}
            placeholderTextColor={COLORS.textDim}
            value={title}
            onChangeText={setTitle}
          />
          <View style={[styles.novaHint, { borderColor: selectedType?.color }]}>
            <Text style={styles.novaHintEmoji}>✨</Text>
            <Text style={styles.novaHintText}>
              Nova senin için <Text style={{ color: selectedType?.color }}>{selectedType?.novaPersona}</Text> gibi davranacak.
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.btn, !selected && styles.btnDisabled, { backgroundColor: selectedType?.color ?? COLORS.nova }]}
        onPress={handleCreate}
        disabled={!selected || loading}
        activeOpacity={0.85}
      >
        <Text style={styles.btnText}>{loading ? 'Başlatılıyor...' : 'Nova ile Başla →'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 40 },
  header: { marginBottom: 32 },
  novaLabel: { color: COLORS.nova, fontSize: 13, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 },
  title: { fontSize: 38, fontWeight: '900', color: COLORS.text, lineHeight: 44, letterSpacing: -1, marginBottom: 12 },
  sub: { fontSize: 15, color: COLORS.textMuted, lineHeight: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 28 },
  card: {
    width: (width - 52) / 2, backgroundColor: COLORS.bgCard, borderRadius: 20,
    padding: 20, borderWidth: 1.5, borderColor: COLORS.border,
  },
  cardEmoji: { fontSize: 32, marginBottom: 10 },
  cardLabel: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  cardDesc: { fontSize: 12, color: COLORS.textDim, lineHeight: 17 },
  selectedBadge: {
    position: 'absolute', top: 10, right: 10,
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
  },
  selectedBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  titleSection: { marginBottom: 28 },
  label: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 10 },
  optional: { color: COLORS.textDim, fontWeight: '400' },
  input: {
    backgroundColor: COLORS.bgCard, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 16,
    color: COLORS.text, fontSize: 16, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14,
  },
  novaHint: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: COLORS.bgElevated, borderRadius: 14, padding: 14, borderWidth: 1,
  },
  novaHintEmoji: { fontSize: 18 },
  novaHintText: { flex: 1, color: COLORS.textMuted, fontSize: 13, lineHeight: 19 },
  btn: { borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
