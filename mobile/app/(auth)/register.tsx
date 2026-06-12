import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { COLORS } from '../../src/constants';
import { api } from '../../src/lib/api';
import { useStore } from '../../src/lib/store';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser, setToken } = useStore();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Eksik bilgi', 'Lütfen tüm alanları doldur.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.auth.register({ name, email, password });
      await SecureStore.setItemAsync('token', res.access_token);
      setToken(res.access_token);
      setUser(res.user);
      router.replace('/(app)/select-type');
    } catch (e: any) {
      Alert.alert('Hata', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Nova logo area */}
        <View style={styles.header}>
          <Text style={styles.logo}>Nova</Text>
          <Text style={styles.tagline}>Hikayeni anlatmaya hazır mısın?</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Adın</Text>
          <TextInput
            style={styles.input}
            placeholder="Adın ne?"
            placeholderTextColor={COLORS.textDim}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <Text style={styles.label}>E-posta</Text>
          <TextInput
            style={styles.input}
            placeholder="ornek@email.com"
            placeholderTextColor={COLORS.textDim}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Şifre</Text>
          <TextInput
            style={styles.input}
            placeholder="En az 8 karakter"
            placeholderTextColor={COLORS.textDim}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.btn, loading && { opacity: 0.6 }]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>{loading ? 'Hesap oluşturuluyor...' : 'Hesap Oluştur'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={styles.link}>
            <Text style={styles.linkText}>Zaten hesabın var mı? <Text style={{ color: COLORS.nova }}>Giriş yap</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: COLORS.bg, paddingHorizontal: 28, paddingTop: 80 },
  header: { alignItems: 'center', marginBottom: 48 },
  logo: { fontSize: 52, fontWeight: '900', color: COLORS.nova, letterSpacing: -2 },
  tagline: { fontSize: 16, color: COLORS.textMuted, marginTop: 8 },
  form: {},
  label: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 20, letterSpacing: 0.5, textTransform: 'uppercase' },
  input: {
    backgroundColor: COLORS.bgCard, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 16,
    color: COLORS.text, fontSize: 16, borderWidth: 1, borderColor: COLORS.border,
  },
  btn: {
    backgroundColor: COLORS.nova, borderRadius: 16, paddingVertical: 18,
    alignItems: 'center', marginTop: 32,
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  link: { alignItems: 'center', marginTop: 20 },
  linkText: { color: COLORS.textMuted, fontSize: 15 },
});
