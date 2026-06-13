import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BLUE = '#0066FF';
const AMBER = '#F59E0B';

// Componente Auxiliar Movido para Fora (Evita erros de Linting e Re-render)
const FeatureItem = ({ text, ok, isDark, styles }: { text: string; ok: boolean; isDark?: boolean; styles: any }) => (
  <View style={styles.featureRow}>
    <Ionicons 
      name={ok ? "checkmark-circle" : "remove-outline"} 
      size={20} 
      color={isDark ? (ok ? AMBER : '#475569') : (ok ? '#10B981' : '#D1D5DB')} 
    />
    <Text style={[
      styles.featureText, 
      isDark ? styles.featureTextDark : styles.featureTextLight,
      !ok && { color: '#475569' }
    ]}>
      {text}
    </Text>
  </View>
);

export default function PlanosAssinatura() {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  // Seletor de Faturamento (Mensal vs Anual)
  const [isAnnual, setIsAnnual] = useState(true);

  // LÓGICA DE PREÇOS E ECONOMIA ATUALIZADA
  const premiumPrice = isAnnual ? '470,00' : '49,90';
  const premiumPeriod = isAnnual ? '/ano' : '/mês';
  const premiumSubText = isAnnual ? 'Economia de R$ 128,80' : 'cobrado mensalmente';
  const savePercentage = '-21,5%';

  // Lista de Benefícios Conforme o Plano Escolhido
  const premiumFeatures = isAnnual
    ? [
        { text: 'Destaque geográfico de alta prioridade', ok: true },
        { text: 'Selo de profissional verificado', ok: true },
        { text: 'Direito ao mapa de calor', ok: true },
        { text: 'Painel de “Radar da concorrência”', ok: true },
        { text: 'Emissão de orçamentos com a marca Maply (Ilimitado)', ok: true },
        { text: 'Direito ao emergencial com prioridade', ok: true },
        { text: 'Suporte priorizado', ok: true },
      ]
    : [
        { text: 'Direito ao emergencial', ok: true },
        { text: 'Destaque geográfico de alta prioridade', ok: true },
        { text: 'Selo de profissional verificado', ok: true },
        { text: 'Direito ao mapa de calor', ok: true },
        { text: 'Emissão de orçamentos com a marca Maply (Ilimitado)', ok: true },
        { text: 'Painel de “Radar da concorrência”', ok: false },
        { text: 'Suporte priorizado', ok: false },
      ];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* CABEÇALHO INTEGRADO */}
      <LinearGradient colors={[BLUE, '#0052CC']} style={styles.headerGradient}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <MaterialIcons name="arrow-back" size={24} color="#FFF" />
            </Pressable>
            <Text style={styles.headerTitle}>Planos de Crescimento</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        <View style={styles.introSection}>
          <Text style={styles.introTitle}>Evolua o seu negócio</Text>
          <Text style={styles.introSub}>Escolha como deseja aparecer para os seus futuros clientes.</Text>
        </View>

        {/* ALTERNADOR DE FATURAMENTO MENSAL / ANUAL */}
        <View style={styles.billingToggleContainer}>
          <Pressable 
            style={[styles.toggleOption, !isAnnual && styles.toggleOptionActive]} 
            onPress={() => setIsAnnual(false)}
          >
            <Text style={[styles.toggleText, !isAnnual && styles.toggleTextActive]}>Mensal</Text>
          </Pressable>
          
          <Pressable 
            style={[styles.toggleOption, isAnnual && styles.toggleOptionActive]} 
            onPress={() => setIsAnnual(true)}
          >
            <View style={styles.annualLabelRow}>
              <Text style={[styles.toggleText, isAnnual && styles.toggleTextActive]}>Anual</Text>
              <View style={styles.saveBadge}><Text style={styles.saveBadgeText}>{savePercentage}</Text></View>
            </View>
          </Pressable>
        </View>

        {/* CARD DO PLANO PREMIUM COM ATUALIZAÇÃO DE SELOS DINÂMICOS */}
        <LinearGradient 
          colors={['#1e293b', '#0f172a']} 
          style={styles.premiumCard}
        >
          <View style={styles.premiumHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.premiumBadge}>
                {isAnnual ? '💎 ELITE' : '⭐ PARCEIRO PREMIUM'}
              </Text>
              <Text style={styles.premiumTitle}>
                {isAnnual ? 'Plano Anual Elite' : 'Plano Mensal Premium'}
              </Text>
            </View>
            <Ionicons 
              name={isAnnual ? "diamond" : "star"} 
              size={30} 
              color={AMBER} 
              style={{ marginTop: 4 }}
            />
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.currency}>R$</Text>
            <Text style={styles.mainPrice}>{premiumPrice}</Text>
            <Text style={styles.period}>{premiumPeriod}</Text>
          </View>
          
          {/* TEXTO DE ECONOMIA EM DESTAQUE SE FOR ANUAL */}
          <Text style={[styles.totalBilled, isAnnual && styles.savingsText]}>
            {premiumSubText}
          </Text>

          <View style={styles.dividerLight} />

          <View style={styles.featureList}>
            {premiumFeatures.map((item, index) => (
              <FeatureItem key={index} text={item.text} ok={item.ok} isDark styles={styles} />
            ))}
          </View>

          <Pressable style={styles.premiumCTA}>
            <Text style={styles.premiumCTAText}>Assinar Agora</Text>
          </Pressable>
        </LinearGradient>

        {/* PLANO GRATUITO */}
        <View style={styles.basicCard}>
          <Text style={styles.basicTitle}>Plano Gratuito</Text>
          <Text style={styles.basicPrice}>R$ 0,00 <Text style={styles.basicPeriod}>/sempre</Text></Text>
          
          <View style={styles.divider} />
          
          <View style={styles.featureList}>
            <FeatureItem text="Cadastro e listagem simples no mapa" ok styles={styles} />
            <FeatureItem text="Emissão de orçamentos com a marca Maply (Limitado)" ok styles={styles} />
            <FeatureItem text="Sem selo de confiança verificado" ok={false} styles={styles} />
            <FeatureItem text="Busca comum por ordem padrão" ok={false} styles={styles} />
          </View>

          <Pressable style={styles.basicCTA}>
            <Text style={styles.basicCTAText}>Plano Atual</Text>
          </Pressable>
        </View>

        {/* ELEMENTOS DE CONFIANÇA NO RODAPÉ */}
        <View style={styles.trustSection}>
          <View style={styles.trustItem}>
            <MaterialIcons name="lock" size={16} color="#6B7280" />
            <Text style={styles.trustText}>Pagamento 100% Seguro</Text>
          </View>
          <View style={styles.trustItem}>
            <MaterialIcons name="verified-user" size={16} color="#6B7280" />
            <Text style={styles.trustText}>Cancele a qualquer momento sem taxas</Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  headerGradient: { paddingBottom: 20 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, height: 56 },
  backBtn: { padding: 8 },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#FFF' },
  
  scroll: { paddingBottom: 40 },
  introSection: { alignItems: 'center', marginTop: 24, paddingHorizontal: 40 },
  introTitle: { fontFamily: fonts.headline, fontSize: 24, color: '#1A1A1A', textAlign: 'center' },
  introSub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: 8 },

  billingToggleContainer: { 
    flexDirection: 'row', 
    backgroundColor: '#E5E7EB', 
    marginHorizontal: 40, 
    marginTop: 32, 
    borderRadius: 30, 
    padding: 4 
  },
  toggleOption: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 26 },
  toggleOptionActive: { backgroundColor: '#FFF', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  toggleText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#6B7280' },
  toggleTextActive: { color: BLUE },
  annualLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  saveBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  saveBadgeText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#10B981' },

  premiumCard: { marginHorizontal: 20, marginTop: 32, borderRadius: 24, padding: 24, elevation: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10 },
  premiumHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  premiumBadge: { color: AMBER, fontFamily: fonts.headline, fontSize: 11, letterSpacing: 1 },
  premiumTitle: { color: '#FFF', fontFamily: fonts.headline, fontSize: 22, marginTop: 4 },
  
  priceContainer: { flexDirection: 'row', alignItems: 'baseline', marginTop: 20 },
  currency: { color: AMBER, fontFamily: fonts.headline, fontSize: 18, marginRight: 4 },
  mainPrice: { color: '#FFF', fontFamily: fonts.headline, fontSize: 42 },
  period: { color: '#94A3B8', fontFamily: fonts.body, fontSize: 16, marginLeft: 4 },
  
  totalBilled: { color: '#64748B', fontFamily: fonts.body, fontSize: 12, marginTop: 2 },
  savingsText: { color: '#10B981', fontFamily: fonts.bodyBold },

  dividerLight: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 20 },
  premiumCTA: { backgroundColor: AMBER, paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 24 },
  premiumCTAText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#0F172A' },

  basicCard: { marginHorizontal: 20, marginTop: 20, backgroundColor: '#FFF', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#E5E7EB' },
  basicTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A' },
  basicPrice: { fontFamily: fonts.headline, fontSize: 24, color: '#1A1A1A', marginTop: 8 },
  basicPeriod: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280' },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 20 },
  basicCTA: { backgroundColor: '#F3F4F6', paddingVertical: 14, borderRadius: 16, alignItems: 'center', marginTop: 12 },
  basicCTAText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#9CA3AF' },

  featureList: { gap: 4 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  featureText: { flex: 1, fontFamily: fonts.body, fontSize: 14 },
  featureTextDark: { color: '#CBD5E1' },
  featureTextLight: { color: '#4B5563' },

  trustSection: { marginTop: 32, alignItems: 'center', gap: 10 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustText: { fontFamily: fonts.body, fontSize: 12, color: '#9CA3AF' }
});