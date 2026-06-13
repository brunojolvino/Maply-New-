import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

const BLUE = '#0086ff';

const CATEGORIES = ['Beleza & Estética', 'Saúde & Bem-estar', 'Casa & Reformas', 'Aulas & Educação', 'Pets', 'Outros'];

export default function CadastroPrestador() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { user, becomeProvider, signup, authError, clearAuthError } = useAuth();

  const [nome, setNome] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [tel, setTel] = useState('');
  const [doc, setDoc] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [bio, setBio] = useState('');
  const [pwd, setPwd] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = async () => {
    try {
      clearAuthError();
      setLocalError(null);
      setIsSubmitting(true);

      if (!cat) {
        setLocalError('Selecione uma categoria principal.');
        return;
      }

      if (!user) {
        if (pwd.length < 6) {
          setLocalError('Defina uma senha com ao menos 6 caracteres.');
          return;
        }
        await signup(nome || 'Novo Prestador', email || '', pwd, true);
      } else {
        await becomeProvider();
      }

      router.replace('/perfil-prestador');
    } catch {
      // erro é exibido por authError
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Cadastro do Prestador</Text>
        <View style={styles.iconBtn} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.banner}>
            <MaterialIcons name="verified" size={28} color={BLUE} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Torne-se um prestador</Text>
              <Text style={styles.bannerSub}>Cadastre seus serviços e alcance milhares de novos clientes na Maply.</Text>
            </View>
          </View>

          {(localError || authError) && (
            <View style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={16} color="#B91C1C" />
              <Text style={styles.errorText}>{localError || authError}</Text>
            </View>
          )}

          <Text style={styles.label}>Nome Completo</Text>
          <TextInput value={nome} onChangeText={setNome} placeholder="Ex: Marina Silva" placeholderTextColor="#9CA3AF" style={styles.input} />

          <Text style={styles.label}>E-mail profissional</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder="seuemail@exemplo.com" placeholderTextColor="#9CA3AF" style={styles.input} autoCapitalize="none" keyboardType="email-address" />

          {!user && (
            <>
              <Text style={styles.label}>Senha da conta</Text>
              <TextInput value={pwd} onChangeText={setPwd} placeholder="Mínimo 6 caracteres" placeholderTextColor="#9CA3AF" style={styles.input} secureTextEntry />
            </>
          )}

          <Text style={styles.label}>Telefone / WhatsApp</Text>
          <TextInput value={tel} onChangeText={setTel} placeholder="(00) 00000-0000" placeholderTextColor="#9CA3AF" style={styles.input} keyboardType="phone-pad" />

          <Text style={styles.label}>CPF ou CNPJ</Text>
          <TextInput value={doc} onChangeText={setDoc} placeholder="Apenas números" placeholderTextColor="#9CA3AF" style={styles.input} keyboardType="number-pad" />

          <Text style={styles.label}>Categoria principal</Text>
          <View style={styles.chips}>
            {CATEGORIES.map((c) => {
              const active = cat === c;
              return (
                <Pressable key={c} onPress={() => setCat(c)} style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Descrição profissional</Text>
          <TextInput value={bio} onChangeText={setBio} placeholder="Conte um pouco sobre você e seus serviços..." placeholderTextColor="#9CA3AF" style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]} multiline />

          <Pressable style={styles.cta} onPress={submit} disabled={isSubmitting}>
            {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaText}>Enviar Cadastro</Text>}
          </Pressable>
          <Text style={styles.terms}>
            Ao enviar, você concorda com os <Text style={{ color: BLUE, fontFamily: fonts.bodyBold }}>Termos do Prestador</Text> da Maply.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.surface },
    header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E7EB' },
    iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontFamily: fonts.headline, fontSize: 17, color: colors.primary },
    scroll: { padding: 20, paddingBottom: 60 },
    banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: 'rgba(0, 134, 255,0.08)', borderWidth: 1, borderColor: 'rgba(0, 134, 255,0.2)', marginBottom: 18 },
    bannerTitle: { fontFamily: fonts.headline, fontSize: 15, color: colors.primary },
    bannerSub: { fontFamily: fonts.body, fontSize: 12, color: '#4B5563', marginTop: 2, lineHeight: 16 },
    errorBox: {
      marginBottom: 12,
      borderWidth: 1,
      borderColor: '#FCA5A5',
      backgroundColor: '#FEF2F2',
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 8,
      flexDirection: 'row',
      gap: 6,
      alignItems: 'center',
    },
    errorText: { flex: 1, color: '#B91C1C', fontFamily: fonts.bodyBold, fontSize: 12 },
    label: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#374151', marginBottom: 6, marginTop: 12 },
    input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 14, fontFamily: fonts.body, fontSize: 14, color: colors.primary, backgroundColor: colors.white },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9999, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: colors.white },
    chipActive: { borderColor: BLUE, backgroundColor: 'rgba(0, 134, 255,0.1)' },
    chipText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.primary },
    chipTextActive: { color: BLUE },
    cta: { marginTop: 24, paddingVertical: 14, borderRadius: 16, backgroundColor: BLUE, alignItems: 'center', minHeight: 50, justifyContent: 'center' },
    ctaText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#fff' },
    terms: { fontFamily: fonts.body, fontSize: 12, color: '#4B5563', textAlign: 'center', marginTop: 12, lineHeight: 18 },
  });
