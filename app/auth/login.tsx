import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../services/supabaseClient'; 

// Ferramentas do Expo
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

WebBrowser.maybeCompleteAuthSession();

const BLUE = '#0086ff';

export default function Login() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  
  const { login, authError, clearAuthError, user } = useAuth();

  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [show, setShow] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ----------------------------------------------------------------
  // VIGIA DE AUTENTICAÇÃO
  // ----------------------------------------------------------------
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log(`🔄 Status do Supabase mudou: ${event}`);
      
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session) {
        console.log('🎉 Sessão confirmada! A aguardar a atualização visual...');
        
        // Tempo de espera para o estado da aplicação reconhecer o utilizador
        setTimeout(() => {
          // O caminho aponta agora para a pasta literal "tabs"
          router.replace('/tabs'); 
        }, 500);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Login padrão com e-mail e palavra-passe
  const submit = async () => {
    try {
      setIsSubmitting(true);
      clearAuthError();
      await login(email.trim(), pwd);
      // O vigia fará o redirecionamento automático
    } catch (error) {
      console.error('❌ Erro no login por e-mail:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Lógica de login/registo com Google
  const signInComGoogle = async () => {
    try {
      setIsSubmitting(true);
      clearAuthError();
      
      const urlDeRetorno = Linking.createURL('');
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: urlDeRetorno,
          skipBrowserRedirect: true, 
        },
      });

      if (error) throw error;

      const resultado = await WebBrowser.openAuthSessionAsync(
        data.url,
        urlDeRetorno
      );

      if (resultado.type === 'success') {
        const urlVolta = resultado.url;
        
        const stringParametros = urlVolta.split('#')[1] || urlVolta.split('?')[1] || '';
        const params: any = {};
        stringParametros.split('&').forEach((pedaco) => {
          const [chave, valor] = pedaco.split('=');
          if (chave && valor) {
            params[chave] = decodeURIComponent(valor);
          }
        });

        // O envio do código ou token atualiza o Supabase, o que fará disparar o Vigia
        if (params.code) {
          await supabase.auth.exchangeCodeForSession(params.code);
        } else if (params.access_token && params.refresh_token) {
          await supabase.auth.setSession({
            access_token: params.access_token,
            refresh_token: params.refresh_token,
          });
        }
      }
    } catch (error) {
      console.error('❌ Erro no login do Google:', error);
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
        <Text style={styles.headerTitle}>Maply</Text>
        <View style={styles.iconBtn} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>Bem-vindo de volta</Text>
          <Text style={styles.subtitle}>Aceda à sua conta para continuar a exploração urbana.</Text>

          {authError ? (
            <View style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={16} color="#B91C1C" />
              <Text style={styles.errorText}>{authError}</Text>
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

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
            <Text style={styles.label}>Palavra-passe</Text>
            <Pressable hitSlop={6} onPress={() => router.push('/auth/forgot-password')}>
              <Text style={styles.link}>Esqueceu a palavra-passe?</Text>
            </Pressable>
          </View>
          <View style={styles.inputRow}>
            <TextInput
              value={pwd}
              onChangeText={setPwd}
              placeholder="••••••••"
              placeholderTextColor="#9CA3AF"
              style={[styles.input, { flex: 1, borderWidth: 0, paddingHorizontal: 0 }]}
              secureTextEntry={!show}
            />
            <Pressable onPress={() => setShow((s) => !s)} hitSlop={8}>
              <MaterialIcons name={show ? 'visibility-off' : 'visibility'} size={20} color="#6B7280" />
            </Pressable>
          </View>

          <Pressable style={styles.cta} onPress={submit} disabled={isSubmitting}>
            {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaText}>Entrar</Text>}
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>Ou continue com</Text>
            <View style={styles.divider} />
          </View>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Pressable style={styles.socialBtn} onPress={signInComGoogle} disabled={isSubmitting}>
              <FontAwesome name="google" size={18} color="#EA4335" />
              <Text style={styles.socialText}>Google</Text>
            </Pressable>
            <Pressable style={styles.socialBtn}>
              <FontAwesome name="apple" size={20} color="#111827" />
              <Text style={styles.socialText}>Apple</Text>
            </Pressable>
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Não tem uma conta? </Text>
            <Pressable onPress={() => router.push('/auth/cadastro')} hitSlop={6}>
              <Text style={styles.linkBold}>Criar uma conta de cliente</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: fonts.headline, fontSize: 22, color: colors.primary },
  scroll: { padding: 24, paddingBottom: 60 },
  title: { fontFamily: fonts.headline, fontSize: 28, color: colors.primary, marginTop: 8 },
  subtitle: { fontFamily: fonts.body, fontSize: 14, color: '#4B5563', marginTop: 6, lineHeight: 20, marginBottom: 24 },
  errorBox: { marginBottom: 12, borderWidth: 1, borderColor: '#FCA5A5', backgroundColor: '#FEF2F2', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, flexDirection: 'row', gap: 6, alignItems: 'center' },
  errorText: { flex: 1, color: '#B91C1C', fontFamily: fonts.bodyBold, fontSize: 12 },
  label: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#374151', marginBottom: 6 },
  link: { fontFamily: fonts.bodyBold, fontSize: 12, color: BLUE },
  linkBold: { fontFamily: fonts.bodyBold, fontSize: 13, color: BLUE },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 14, fontFamily: fonts.body, fontSize: 14, color: colors.primary, backgroundColor: colors.white },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4, backgroundColor: colors.white },
  cta: { marginTop: 24, paddingVertical: 14, borderRadius: 16, backgroundColor: BLUE, alignItems: 'center', minHeight: 50, justifyContent: 'center' },
  ctaText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#fff' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 22, gap: 10 },
  divider: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280' },
  socialBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: colors.white },
  socialText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontFamily: fonts.body, fontSize: 13, color: '#4B5563' },
});