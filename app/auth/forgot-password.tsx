import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

const BLUE = '#0086ff';

export default function ForgotPassword() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { requestPasswordReset, authError, clearAuthError } = useAuth();

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    try {
      setSuccessMessage(null);
      clearAuthError();
      setIsSubmitting(true);
      await requestPasswordReset(email.trim());
      setSuccessMessage('Se o e-mail existir, você receberá um link de recuperação.');
    } catch {
      // erro já chega em authError
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Recuperar senha</Text>
        <View style={styles.iconBtn} />
      </View>

      <View style={styles.container}>
        <Text style={styles.title}>Esqueceu sua senha?</Text>
        <Text style={styles.subtitle}>Informe o e-mail da sua conta para enviarmos o link de redefinição.</Text>

        {authError ? (
          <View style={styles.errorBox}>
            <MaterialIcons name="error-outline" size={16} color="#B91C1C" />
            <Text style={styles.errorText}>{authError}</Text>
          </View>
        ) : null}

        {successMessage ? (
          <View style={styles.successBox}>
            <MaterialIcons name="check-circle-outline" size={16} color="#047857" />
            <Text style={styles.successText}>{successMessage}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>E-mail</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="nome@exemplo.com"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Pressable style={styles.cta} onPress={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaText}>Enviar link</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.surface },
    header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
    iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: colors.primary },
    container: { padding: 24 },
    title: { fontFamily: fonts.headline, fontSize: 26, color: colors.primary },
    subtitle: { fontFamily: fonts.body, fontSize: 14, color: '#4B5563', marginTop: 8, marginBottom: 24, lineHeight: 20 },
    label: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#374151', marginBottom: 6 },
    input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 14, fontFamily: fonts.body, fontSize: 14, color: colors.primary, backgroundColor: colors.white },
    cta: { marginTop: 20, paddingVertical: 14, borderRadius: 16, backgroundColor: BLUE, alignItems: 'center', minHeight: 50, justifyContent: 'center' },
    ctaText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#fff' },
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
    successBox: {
      marginBottom: 12,
      borderWidth: 1,
      borderColor: '#86EFAC',
      backgroundColor: '#ECFDF5',
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 8,
      flexDirection: 'row',
      gap: 6,
      alignItems: 'center',
    },
    successText: { flex: 1, color: '#047857', fontFamily: fonts.bodyBold, fontSize: 12 },
  });
