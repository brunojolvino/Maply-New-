import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Dimensions, LayoutAnimation, UIManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons, FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme'; 

// Permite animações nativas no Android para o FAQ
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEADER_BLUE = '#0066FF';
const AMBER = '#F59E0B';
const DARK_BLUE = '#1E293B';
const WHATSAPP_GREEN = '#25D366';

const MOCK_FAQ = [
  {
    id: '1',
    question: 'Como funciona o repasse dos pagamentos?',
    answer: 'Os valores recebidos via plataforma Maply são processados de forma segura e transferidos automaticamente para a sua conta bancária registada todas as quartas-feiras, sem taxas de saque adicionais.'
  },
  {
    id: '2',
    question: 'Como destaco o meu perfil na Via Expressa?',
    answer: 'Como Membro Elite, o seu perfil já tem prioridade. Certifique-se apenas de ativar o botão "Disponível para plantão" na sua tela inicial para aparecer no topo das buscas de emergência.'
  },
  {
    id: '3',
    question: 'O cliente cancelou em cima da hora. E agora?',
    answer: 'Para cancelamentos com menos de 2 horas de antecedência em serviços confirmados, tem direito a uma taxa de deslocação de 20%. Pode acionar a nossa equipa no chat abaixo para aplicarmos a cobrança ao cliente.'
  },
  {
    id: '4',
    question: 'Como altero a minha categoria principal?',
    answer: 'Para alterar a sua categoria de atuação, envie uma mensagem à nossa equipa técnica de suporte com o seu novo certificado/portfólio, e faremos a alteração no sistema em até 24h.'
  }
];

export default function SuportePrestador() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleFaq = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="light" />
      
      {/* CABEÇALHO PERFEITAMENTE CENTRALIZADO E AZUL */}
      <View style={styles.fixedHeader}>
        <View style={styles.customHeaderRow}>
          <View style={styles.headerSide}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <MaterialIcons name="arrow-back" size={26} color="#FFF" />
            </Pressable>
          </View>
          <Text style={styles.headerTitle}>Central de Ajuda</Text>
          <View style={styles.headerSide} />
        </View>
      </View>

      {/* ÁREA DE CONTEÚDO COM FUNDO CINZA CLARO */}
      <View style={styles.contentArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          
          {/* HERO CARD EXCLUSIVO */}
          <View style={styles.heroCard}>
            <View style={styles.heroHeader}>
              <Ionicons name="diamond" size={16} color={AMBER} />
              <Text style={styles.heroLabel}>SUPORTE ELITE MAPLY</Text>
            </View>
            <Text style={styles.heroTitle}>Como podemos ajudar hoje?</Text>
            <Text style={styles.heroSub}>
              Como parceiro Premium, tem prioridade na fila de atendimento em todos os nossos canais.
            </Text>
          </View>

          {/* CANAIS DE CONTACTO */}
          <Text style={styles.sectionLabel}>Canais de Atendimento</Text>
          
          <View style={styles.channelsContainer}>
            <Pressable style={styles.channelCard} onPress={() => alert('Abrindo chat ao vivo...')}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(0, 102, 255, 0.1)' }]}>
                <Ionicons name="chatbubbles" size={24} color={HEADER_BLUE} />
              </View>
              <View style={styles.channelTextWrap}>
                <Text style={styles.channelTitle}>Chat Ao Vivo</Text>
                <Text style={styles.channelSub}>Resposta em aprox. 2 minutos</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
            </Pressable>

            <Pressable style={styles.channelCard} onPress={() => alert('Abrindo WhatsApp do Suporte...')}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(37, 211, 102, 0.1)' }]}>
                <FontAwesome name="whatsapp" size={26} color={WHATSAPP_GREEN} />
              </View>
              <View style={styles.channelTextWrap}>
                <Text style={styles.channelTitle}>WhatsApp Direto</Text>
                <Text style={styles.channelSub}>Linha exclusiva para parceiros</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
            </Pressable>

            <Pressable style={styles.channelCard} onPress={() => alert('Abrindo formulário de Email...')}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(107, 114, 128, 0.1)' }]}>
                <Ionicons name="mail" size={24} color="#6B7280" />
              </View>
              <View style={styles.channelTextWrap}>
                <Text style={styles.channelTitle}>Email de Suporte</Text>
                <Text style={styles.channelSub}>Para questões burocráticas ou disputas</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
            </Pressable>
          </View>

          {/* FAQ - PERGUNTAS FREQUENTES */}
          <Text style={styles.sectionLabel}>Dúvidas Frequentes</Text>
          
          <View style={styles.faqContainer}>
            {MOCK_FAQ.map((faq, index) => {
              const isExpanded = expandedId === faq.id;
              return (
                <View key={faq.id}>
                  <Pressable 
                    style={[styles.faqHeader, isExpanded && styles.faqHeaderActive]} 
                    onPress={() => toggleFaq(faq.id)}
                  >
                    <Text style={[styles.faqQuestion, isExpanded && styles.faqQuestionActive]}>
                      {faq.question}
                    </Text>
                    <MaterialIcons 
                      name={isExpanded ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
                      size={24} 
                      color={isExpanded ? HEADER_BLUE : "#9CA3AF"} 
                    />
                  </Pressable>
                  
                  {isExpanded && (
                    <View style={styles.faqBody}>
                      <Text style={styles.faqAnswer}>{faq.answer}</Text>
                    </View>
                  )}
                  
                  {index < MOCK_FAQ.length - 1 && <View style={styles.divider} />}
                </View>
              );
            })}
          </View>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 12 },
  default: { elevation: 3 },
});

const styles = StyleSheet.create({
  // A SafeArea agora é AZUL para o topo ficar contínuo com o cabeçalho
  safe: { flex: 1, backgroundColor: HEADER_BLUE },
  
  // O conteúdo principal é que tem o fundo cinza claro
  contentArea: { flex: 1, backgroundColor: '#F8F9FE' },
  
  fixedHeader: { backgroundColor: HEADER_BLUE, paddingBottom: 12, paddingTop: Platform.OS === 'ios' ? 10 : 16, zIndex: 10 },
  customHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 44 },
  headerSide: { width: 40, alignItems: 'flex-start' },
  backBtn: { padding: 4, marginLeft: -4 },
  headerTitle: { flex: 1, fontFamily: fonts.headline, fontSize: 18, color: '#FFFFFF', textAlign: 'center' },

  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60 },
  sectionLabel: { fontFamily: fonts.headline, fontSize: 13, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16, marginTop: 28 },

  // HERO CARD ESTILO PREMIUM
  heroCard: { backgroundColor: DARK_BLUE, borderRadius: 20, padding: 24, ...ultraShadow },
  heroHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12, backgroundColor: 'rgba(255,255,255,0.1)', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  heroLabel: { fontFamily: fonts.bodyBold, fontSize: 10, color: AMBER, letterSpacing: 1 },
  heroTitle: { fontFamily: fonts.headline, fontSize: 24, color: '#FFFFFF', marginBottom: 8 },
  heroSub: { fontFamily: fonts.body, fontSize: 14, color: '#94A3B8', lineHeight: 22 },

  // CANAIS DE CONTACTO
  channelsContainer: { gap: 12 },
  channelCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 20, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow },
  iconWrap: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  channelTextWrap: { flex: 1 },
  channelTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#1A1A1A' },
  channelSub: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2 },

  // FAQ AREA
  faqContainer: { backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow, overflow: 'hidden' },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18 },
  faqHeaderActive: { backgroundColor: 'rgba(0, 102, 255, 0.02)' },
  faqQuestion: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 14, color: '#4B5563', paddingRight: 16 },
  faqQuestionActive: { color: HEADER_BLUE },
  faqBody: { paddingHorizontal: 18, paddingBottom: 20, paddingTop: 4 },
  faqAnswer: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', lineHeight: 22 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginHorizontal: 18 },
});