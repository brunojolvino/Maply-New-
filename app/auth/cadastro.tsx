import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

const BLUE = '#0086ff';

export default function Cadastro() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { signup, authError, clearAuthError } = useAuth();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [tel, setTel] = useState('');
  const [pwd, setPwd] = useState('');
  const [pwd2, setPwd2] = useState('');
  const [show, setShow] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    try {
      clearAuthError();
      setLocalError(null);

      if (pwd.length < 6) {
        setLocalError('A senha deve ter pelo menos 6 caracteres.');
        return;
      }
      if (pwd !== pwd2) {
        setLocalError('As senhas não coincidem.');
        return;
      }

      setIsSubmitting(true);
      await signup(nome || 'Novo Cliente', email, pwd, false);
      router.replace('/tabs');
    } catch {
      // erro global já disponível em authError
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
        <Text style={styles.headerTitle}>Maply</Text>
        <View style={styles.iconBtn} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>Crie sua conta</Text>
          <Text style={styles.subtitle}>Junte-se à nossa comunidade e explore o melhor da sua cidade.</Text>

          {(localError || authError) && (
            <View style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={16} color="#B91C1C" />
              <Text style={styles.errorText}>{localError || authError}</Text>
            </View>
          )}

          <Field label="Nome Completo" value={nome} onChangeText={setNome} placeholder="Ex: João Silva" />
          <Field label="E-mail" value={email} onChangeText={setEmail} placeholder="seu@email.com" keyboardType="email-address" />
          <Field label="Telefone" value={tel} onChangeText={setTel} placeholder="(00) 00000-0000" keyboardType="phone-pad" />
          <PasswordField label="Senha" value={pwd} onChangeText={setPwd} placeholder="Mínimo 6 caracteres" show={show} onToggle={() => setShow((s) => !s)} />
          <PasswordField label="Confirmar Senha" value={pwd2} onChangeText={setPwd2} placeholder="Digite sua senha novamente" show={show} onToggle={() => setShow((s) => !s)} />

          <Pressable style={styles.cta} onPress={submit} disabled={isSubmitting}>
            {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaText}>Criar Conta</Text>}
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.divider} />
          </View>

          <Pressable style={styles.socialBtn}>
            <FontAwesome name="google" size={18} color="#EA4335" />
            <Text style={styles.socialText}>Continuar com Google</Text>
          </Pressable>
          <View style={{ height: 10 }} />
          <Pressable style={styles.socialBtn}>
            <FontAwesome name="apple" size={20} color="#111827" />
            <Text style={styles.socialText}>Continuar com Apple</Text>
          </Pressable>

          <Text style={styles.terms}>
            Ao continuar, você aceita os <Text style={{ color: BLUE, fontFamily: fonts.bodyBold }}>Termos de Uso</Text> e a{' '}
            <Text style={{ color: BLUE, fontFamily: fonts.bodyBold }}>Política de Privacidade</Text>.
          </Text>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Já tem uma conta? </Text>
            <Pressable onPress={() => router.replace('/auth/login')} hitSlop={6}>
              <Text style={styles.linkBold}>Faça Login</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, value, onChangeText, placeholder, keyboardType }: any) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#9CA3AF" style={styles.input} autoCapitalize="none" keyboardType={keyboardType} />
    </View>
  );
}

function PasswordField({ label, value, onChangeText, placeholder, show, onToggle }: any) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#9CA3AF" style={[styles.input, { flex: 1, borderWidth: 0, paddingHorizontal: 0, backgroundColor: 'transparent' }]} secureTextEntry={!show} />
        <Pressable onPress={onToggle} hitSlop={8}>
          <MaterialIcons name={show ? 'visibility-off' : 'visibility'} size={20} color="#6B7280" />
        </Pressable>
      </View>
    </View>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.surface },
    header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
    iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontFamily: fonts.headline, fontSize: 22, color: colors.primary },
    scroll: { padding: 24, paddingBottom: 60 },
    title: { fontFamily: fonts.headline, fontSize: 26, color: colors.primary },
    subtitle: { fontFamily: fonts.body, fontSize: 14, color: '#4B5563', marginTop: 6, lineHeight: 20, marginBottom: 22 },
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
    label: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#374151', marginBottom: 6 },
    input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 14, fontFamily: fonts.body, fontSize: 14, color: colors.primary, backgroundColor: '#F3F4F6' },
    inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4, backgroundColor: '#F3F4F6' },
    cta: { marginTop: 12, paddingVertical: 14, borderRadius: 16, backgroundColor: BLUE, alignItems: 'center', minHeight: 50, justifyContent: 'center' },
    ctaText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#fff' },
    dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 18, gap: 10 },
    divider: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
    dividerText: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280' },
    socialBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#F3F4F6' },
    socialText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary },
    terms: { fontFamily: fonts.body, fontSize: 12, color: '#4B5563', textAlign: 'center', marginTop: 18, lineHeight: 18, paddingHorizontal: 8 },
    footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
    footerText: { fontFamily: fonts.body, fontSize: 13, color: '#4B5563' },
    linkBold: { fontFamily: fonts.bodyBold, fontSize: 13, color: BLUE },
  });
