import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar'; // <-- Import adicionado aqui
import { fonts } from '../constants/theme';
import { useThemeColors, ThemeColors } from '../contexts/ThemeContext';

const BLUE = '#0066FF'; // Azul padrão do cabeçalho

const BLOCKS = [
  {
    title: '1. O que é o Maply?',
    text: 'O Maply é uma plataforma de tecnologia mobile desenvolvida para conectar de forma ágil e intuitiva prestadores de serviços autônomos, estabelecimentos comerciais e clientes locais em tempo real.',
  },
  {
    title: '2. Termos de Uso',
    text: 'Ao utilizar o aplicativo, você concorda que o Maply atua estritamente como um intermediário de busca e agendamentos. Toda e qualquer negociação de valores, prestação de serviços e execuções são de responsabilidade direta entre as duas partes envolvidas.',
  },
  {
    title: '3. Política de Privacidade',
    text: 'Garantimos a proteção total dos seus dados. As informações de geolocalização do smartphone são utilizadas unicamente em primeiro plano para calcular de forma matemática o raio exato de distância dos profissionais ao redor da sua pesquisa.',
  },
  {
    title: '4. Cadastro de Prestadores',
    text: 'Os profissionais parceiros que ofertam seus trabalhos no painel declaram prestar serviços de forma totalmente legal, responsabilizando-se pela veracidade das fotos enviadas e pelas descrições comerciais anexadas em seus respectivos perfis.',
  },
];

export default function SobreMaply() {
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
        <Text style={styles.headerTitle}>Sobre o Maply</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* ÁREA DE CONTEÚDO COM FUNDO NORMAL */}
      <View style={styles.contentArea}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.logoSection}>
            <Text style={styles.logoTitle}>Maply</Text>
            <Text style={styles.version}>Versão 2.4.0</Text>
          </View>

          {BLOCKS.map((b) => (
            <View key={b.title} style={styles.block}>
              <Text style={styles.blockTitle}>{b.title}</Text>
              <Text style={styles.blockText}>{b.text}</Text>
            </View>
          ))}

          <View style={styles.footer}>
            <Text style={styles.copyright}>© 2026 Maply Tecnologia Ltda.{'\n'}Todos os direitos reservados.</Text>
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
    
    contentArea: { flex: 1, backgroundColor: colors.background }, // Volta a cor de fundo padrão para o resto da tela

    scroll: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },
    logoSection: { alignItems: 'center', marginBottom: 28 },
    logoTitle: { fontFamily: fonts.headline, fontSize: 32, color: '#0086ff', letterSpacing: -1 },
    version: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant, marginTop: 4 },
    block: { marginBottom: 20 },
    blockTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary, marginBottom: 8 },
    blockText: { fontFamily: fonts.body, fontSize: 13, color: colors.onSurfaceVariant, lineHeight: 21, textAlign: 'justify' },
    footer: {
      marginTop: 32,
      paddingTop: 16,
      paddingBottom: 8,
      borderTopWidth: 1,
      borderTopColor: colors.outlineVariant,
      alignItems: 'center',
    },
    copyright: { fontFamily: fonts.body, fontSize: 11, color: colors.onSurfaceVariant, textAlign: 'center' },
  });