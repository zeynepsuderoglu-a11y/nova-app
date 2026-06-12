import { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList,
  KeyboardAvoidingView, Platform, Animated, Alert, Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, WRITING_TYPES, FREE_PAGE_LIMIT } from '../../../src/constants';
import { api } from '../../../src/lib/api';
import { useStore } from '../../../src/lib/store';

const { width } = Dimensions.get('window');

interface Msg { id: string; role: 'nova' | 'user'; content: string; }

export default function NovaChat() {
  const { activeBook, user } = useStore();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [novaTyping, setNovaTyping] = useState(false);
  const [pageAdded, setPageAdded] = useState(false);
  const flatRef = useRef<FlatList>(null);
  const typingAnim = useRef(new Animated.Value(0)).current;

  const writingType = WRITING_TYPES.find((t) => t.id === activeBook?.writingType);
  const isPaywalled = !user?.isPro && (user?.totalPages ?? 0) >= FREE_PAGE_LIMIT;

  useEffect(() => {
    if (!activeBook) return;
    // Load first Nova message
    const firstQ = writingType?.firstQuestion ?? 'Hikayene nereden başlamak istersin?';
    setMessages([{ id: '0', role: 'nova', content: firstQ }]);
  }, [activeBook]);

  useEffect(() => {
    if (novaTyping) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(typingAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
          Animated.timing(typingAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
        ]),
      ).start();
    } else {
      typingAnim.stopAnimation();
      typingAnim.setValue(0);
    }
  }, [novaTyping]);

  const sendMessage = async () => {
    if (!input.trim() || !activeBook || novaTyping) return;
    if (isPaywalled) { showPaywall(); return; }

    const userMsg: Msg = { id: Date.now().toString(), role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setNovaTyping(true);

    try {
      const res = await api.nova.chat(activeBook.id, userMsg.content);
      const novaMsg: Msg = { id: (Date.now() + 1).toString(), role: 'nova', content: res.reply };
      setMessages((prev) => [...prev, novaMsg]);
      if (res.page_added) {
        setPageAdded(true);
        setTimeout(() => setPageAdded(false), 3000);
      }
    } catch (e: any) {
      Alert.alert('Nova şu an cevap veremiyor', e.message);
    } finally {
      setNovaTyping(false);
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const showPaywall = () => {
    Alert.alert(
      '5 sayfa doldu 🎉',
      'Kitabın güzel şekilleniyor! Devam etmek için Nova Pro\'ya geç.',
      [
        { text: 'Sonra', style: 'cancel' },
        { text: 'Pro\'ya Geç', onPress: () => router.push('/(app)/paywall') },
      ],
    );
  };

  const renderMsg = ({ item }: { item: Msg }) => {
    const isNova = item.role === 'nova';
    return (
      <View style={[styles.msgRow, isNova ? styles.novaRow : styles.userRow]}>
        {isNova && (
          <View style={styles.novaAvatar}>
            <Text style={styles.novaAvatarText}>N</Text>
          </View>
        )}
        <View style={[styles.bubble, isNova ? styles.novaBubble : styles.userBubble]}>
          <Text style={[styles.bubbleText, isNova ? styles.novaText : styles.userText]}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.novaOnline} />
          <Text style={styles.headerTitle}>Nova</Text>
          <Text style={styles.headerSub}>{writingType?.label ?? 'Yazı modu'}</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(app)/book/view')} style={styles.bookBtn}>
          <Text style={styles.bookBtnText}>📖</Text>
        </TouchableOpacity>
      </View>

      {/* Page added toast */}
      {pageAdded && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>✨ Yeni sayfa kitabına eklendi!</Text>
        </View>
      )}

      {/* Messages */}
      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderMsg}
        contentContainerStyle={styles.msgList}
        onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
      />

      {/* Nova typing */}
      {novaTyping && (
        <View style={[styles.msgRow, styles.novaRow]}>
          <View style={styles.novaAvatar}>
            <Text style={styles.novaAvatarText}>N</Text>
          </View>
          <View style={styles.novaBubble}>
            <Animated.Text style={[styles.typingDots, { opacity: typingAnim }]}>● ● ●</Animated.Text>
          </View>
        </View>
      )}

      {/* Paywall hint */}
      {isPaywalled && (
        <TouchableOpacity style={styles.paywallBanner} onPress={showPaywall}>
          <Text style={styles.paywallText}>🔒 5 ücretsiz sayfan doldu — Nova Pro ile devam et</Text>
        </TouchableOpacity>
      )}

      {/* Input */}
      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          placeholder="Nova'ya yaz..."
          placeholderTextColor={COLORS.textDim}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={2000}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || novaTyping) && styles.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={!input.trim() || novaTyping}
          activeOpacity={0.8}
        >
          <Text style={styles.sendIcon}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  headerCenter: { flex: 1, alignItems: 'center' },
  novaOnline: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.success, marginBottom: 2 },
  headerTitle: { color: COLORS.nova, fontSize: 18, fontWeight: '800' },
  headerSub: { color: COLORS.textDim, fontSize: 12 },
  bookBtn: { padding: 8 },
  bookBtnText: { fontSize: 22 },

  toast: {
    backgroundColor: COLORS.success, marginHorizontal: 16, marginTop: 8,
    borderRadius: 12, padding: 12, alignItems: 'center',
  },
  toastText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  msgList: { padding: 16, paddingBottom: 8 },
  msgRow: { flexDirection: 'row', marginBottom: 16, alignItems: 'flex-end' },
  novaRow: { justifyContent: 'flex-start' },
  userRow: { justifyContent: 'flex-end' },
  novaAvatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.nova,
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  novaAvatarText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  bubble: { maxWidth: width * 0.72, borderRadius: 20, padding: 14 },
  novaBubble: { backgroundColor: COLORS.bgElevated, borderBottomLeftRadius: 4 },
  userBubble: { backgroundColor: COLORS.nova, borderBottomRightRadius: 4 },
  bubbleText: { fontSize: 16, lineHeight: 24 },
  novaText: { color: COLORS.text },
  userText: { color: '#fff' },

  typingDots: { color: COLORS.nova, fontSize: 16, letterSpacing: 4 },

  paywallBanner: {
    backgroundColor: `${COLORS.accent}22`, borderTopWidth: 1, borderColor: COLORS.accent,
    padding: 14, alignItems: 'center',
  },
  paywallText: { color: COLORS.accent, fontSize: 13, fontWeight: '600' },

  inputArea: {
    flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16,
    paddingVertical: 12, borderTopWidth: 1, borderTopColor: COLORS.border, gap: 12,
  },
  input: {
    flex: 1, backgroundColor: COLORS.bgCard, borderRadius: 22, paddingHorizontal: 18,
    paddingVertical: 12, color: COLORS.text, fontSize: 16, borderWidth: 1,
    borderColor: COLORS.border, maxHeight: 120,
  },
  sendBtn: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.nova,
    justifyContent: 'center', alignItems: 'center',
  },
  sendBtnDisabled: { opacity: 0.35 },
  sendIcon: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
