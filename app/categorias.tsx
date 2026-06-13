import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar'; // <-- Import adicionado aqui
import { fonts } from '../constants/theme';
import { useThemeColors, ThemeColors } from '../contexts/ThemeContext';

const BLUE = '#0066FF'; // Azul padrão do cabeçalho
const YELLOW = '#FFC107';
const YELLOW_DARK = '#B07A00';

type IconName = React.ComponentProps<typeof MaterialIcons>['name'];

const CATEGORIES: { id: string; label: string; icon: IconName; emoji: string }[] = [
  { id: 'rest', label: 'Restaurantes', icon: 'restaurant', emoji: '🍽️' },
  { id: 'farm', label: 'Farmácias', icon: 'local-pharmacy', emoji: '💊' },
  { id: 'serv', label: 'Serviços', icon: 'build', emoji: '🔧' },
  { id: 'merc', label: 'Mercados', icon: 'local-grocery-store', emoji: '🛒' },
  { id: 'post', label: 'Postos', icon: 'local-gas-station', emoji: '⛽' },
  { id: 'pet', label: 'Pet Shops', icon: 'pets', emoji: '🐶' },
  { id: 'acad', label: 'Academias', icon: 'fitness-center', emoji: '🏋️' },
  { id: 'belz', label: 'Beleza', icon: 'spa', emoji: '💅' },
  { id: 'edu', label: 'Educação', icon: 'school', emoji: '🎓' },
  { id: 'rep', label: 'Reparos', icon: 'handyman', emoji: '🛠️' },
  { id: 'tec', label: 'Tecnologia', icon: 'devices', emoji: '💻' },
  { id: 'event', label: 'Eventos', icon: 'celebration', emoji: '🎉' },
];

export default function Categorias() {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* DEIXA OS ÍCONES DO TOPO BRANCOS SOBRE O AZUL */}
      <StatusBar style="light" />

      {/* CABEÇALHO AZUL PREMIUM */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Categorias</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* ÁREA DE CONTEÚDO COM FUNDO NORMAL */}
      <View style={styles.contentArea}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Todas as Categorias</Text>
          <Text style={styles.subtitle}>Encontre o serviço ou estabelecimento ideal próximo a você.</Text>

          <View style={styles.grid}>
            {CATEGORIES.map((c) => (
              <Pressable key={c.id} style={styles.card}>
                <Text style={styles.cardEmoji}>{c.emoji}</Text>
                <Text style={styles.cardLabel}>{c.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.banner}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.bannerTitle}>Destaque seu negócio na Maply</Text>
              <Text style={styles.bannerSub}>Aumente sua visibilidade e atraia mais clientes.</Text>
            </View>
            <Pressable style={styles.bannerBtn}>
              <Text style={styles.bannerBtnText}>Começar Agora</Text>
            </Pressable>
          </View>

          <View style={styles.trendsCard}>
            <View style={styles.trendsRow}>
              <View style={styles.trendsIconWrap}>
                <MaterialIcons name="trending-up" size={22} color="#E11D48" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.trendsTitle}>Tendências Locais</Text>
                <Text style={styles.trendsSub}>Descubra o que está em alta na sua região esta semana.</Text>
              </View>
            </View>
            <Pressable>
              <Text style={styles.trendsLink}>Ver relatório →</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: BLUE }, // Fundo da SafeArea azul
    
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: BLUE, // Fundo do cabeçalho azul
    },
    iconBtn: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { flex: 1, marginLeft: 12, fontFamily: fonts.headline, fontSize: 18, color: '#FFFFFF' },
    
    contentArea: { flex: 1, backgroundColor: colors.background }, // Volta a cor de fundo padrão para o resto do ecrã

    scroll: { padding: 20, paddingBottom: 40 },
    title: { fontFamily: fonts.headline, fontSize: 24, color: colors.primary, marginBottom: 6 },
    subtitle: { fontFamily: fonts.body, fontSize: 13, color: colors.onSurfaceVariant, marginBottom: 16 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14, marginTop: 10 },
    card: {
      width: '48%',
      backgroundColor: colors.cardBg,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.outlineVariant,
      paddingVertical: 22,
      alignItems: 'center',
      gap: 8,
    },
    cardEmoji: { fontSize: 32 },
    cardLabel: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary, textAlign: 'center' },
    banner: {
      marginTop: 24,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#0F172A',
      borderRadius: 20,
      padding: 18,
    },
    bannerTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#FFFFFF', marginBottom: 4 },
    bannerSub: { fontFamily: fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.7)' },
    bannerBtn: { backgroundColor: YELLOW, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 9999 },
    bannerBtnText: { fontFamily: fonts.bodyBold, fontSize: 13, color: YELLOW_DARK },
    trendsCard: {
      marginTop: 20,
      backgroundColor: '#FCE7E9',
      borderRadius: 20,
      padding: 18,
      gap: 12,
    },
    trendsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    trendsIconWrap: {
      width: 44, height: 44, borderRadius: 22,
      backgroundColor: '#FFFFFF',
      alignItems: 'center', justifyContent: 'center',
    },
    trendsTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#9F1239' },
    trendsSub: { fontFamily: fonts.body, fontSize: 12, color: '#9F1239', marginTop: 2 },
    trendsLink: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#E11D48', alignSelf: 'flex-start' },
  });