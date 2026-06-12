import { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
  FlatList, Animated,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../src/constants';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '✨',
    title: 'Hikayeni\nAnlat',
    subtitle: 'Nova seni dinliyor. Konuş, yaz veya her ikisini birden yap — fark etmez.',
    accent: COLORS.nova,
  },
  {
    id: '2',
    emoji: '📖',
    title: 'Nova\nYazıya Döker',
    subtitle: 'Her anlatımın arka planda güzel bir metne dönüşüyor. Sen sadece devam et.',
    accent: COLORS.primary,
  },
  {
    id: '3',
    emoji: '🌟',
    title: 'Kitabın\nOluşuyor',
    subtitle: 'Bölüm bölüm büyüyen, sana ait, gerçek bir kitap. Yazdırabilirsin, paylaşabilirsin.',
    accent: COLORS.accent,
  },
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const flatRef = useRef<FlatList>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const goNext = () => {
    if (current < SLIDES.length - 1) {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
      flatRef.current?.scrollToIndex({ index: current + 1 });
      setCurrent(current + 1);
    } else {
      router.replace('/(auth)/register');
    }
  };

  const slide = SLIDES[current];

  return (
    <View style={styles.container}>
      {/* Background glow */}
      <View style={[styles.glow, { backgroundColor: slide.accent }]} />

      <FlatList
        ref={flatRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
              <Text style={styles.emoji}>{item.emoji}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.subtitle}>{item.subtitle}</Text>
            </Animated.View>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: i === current ? slide.accent : COLORS.border, width: i === current ? 24 : 8 },
            ]}
          />
        ))}
      </View>

      {/* CTA */}
      <TouchableOpacity style={[styles.btn, { backgroundColor: slide.accent }]} onPress={goNext} activeOpacity={0.85}>
        <Text style={styles.btnText}>
          {current < SLIDES.length - 1 ? 'Devam' : 'Başlayalım'}
        </Text>
      </TouchableOpacity>

      {current < SLIDES.length - 1 && (
        <TouchableOpacity onPress={() => router.replace('/(auth)/register')} style={styles.skip}>
          <Text style={styles.skipText}>Geç</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  glow: {
    position: 'absolute', top: -100, width: 300, height: 300,
    borderRadius: 150, opacity: 0.12, alignSelf: 'center',
  },
  slide: { width, alignItems: 'center', paddingHorizontal: 40, paddingTop: height * 0.1 },
  emoji: { fontSize: 80, marginBottom: 32 },
  title: {
    fontSize: 42, fontWeight: '800', color: COLORS.text, textAlign: 'center',
    lineHeight: 50, marginBottom: 20, letterSpacing: -1,
  },
  subtitle: {
    fontSize: 17, color: COLORS.textMuted, textAlign: 'center', lineHeight: 26,
  },
  dots: { flexDirection: 'row', gap: 6, marginBottom: 32 },
  dot: { height: 8, borderRadius: 4 },
  btn: {
    marginHorizontal: 32, paddingVertical: 18, borderRadius: 16,
    alignItems: 'center', width: width - 64, marginBottom: 16,
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  skip: { paddingVertical: 8, marginBottom: 24 },
  skipText: { color: COLORS.textDim, fontSize: 15 },
});
