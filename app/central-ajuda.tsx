import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Linking, Platform, LayoutAnimation, UIManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

// Habilita animações fluidas no Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const BLUE = '#0066FF';

// 1. CATEGORIAS COM IDs
const CATEGORIES = [
  { id: 'pagamentos', label: 'Pagamentos', icon: 'payments', color: '#EEF2FF', iconColor: '#4F46E5' },
  { id: 'conta', label: 'Minha Conta', icon: 'account-circle', color: '#FFF7ED', iconColor: '#EA580C' },
  { id: 'servicos', label: 'Serviços', icon: 'handyman', color: '#ECFDF5', iconColor: '#059669' },
  { id: 'cancelamento', label: 'Cancelamento', icon: 'event-busy', color: '#FEF2F2', iconColor: '#DC2626' },
];

// 2. PERGUNTAS VINCULADAS ÀS CATEGORIAS
const FAQS = [
  { 
    id: 'f1', categoryId: 'cancelamento', 
    q: 'Como cancelar um agendamento confirmado?', 
    a: 'Para cancelar, vá à "Agenda", selecione o serviço e clique em "Cancelar". Lembre-se de verificar a política de reembolso do profissional.' 
  },
  { 
    id: 'f2', categoryId: 'pagamentos', 
    q: 'Quais são as formas de pagamento aceites?', 
    a: 'Aceitamos cartões de crédito, débito, PIX e Apple/Google Pay. O pagamento é processado de forma segura.' 
  },
  { 
    id: 'f3', categoryId: 'pagamentos', 
    q: 'Como pedir reembolso de um serviço?', 
    a: 'O reembolso pode ser solicitado na aba do seu pedido, caso o serviço não tenha sido prestado ou haja divergência grave.' 
  },
  { 
    id: 'f4', categoryId: 'servicos', 
    q: 'O profissional não compareceu, o que fazer?', 
    a: 'Caso o profissional atrase mais de 15 minutos sem aviso, pode solicitar o estorno imediato através do botão "Relatar Problema" no agendamento.' 
  },
  { 
    id: 'f5', categoryId: 'conta', 
    q: 'Como atualizar o meu número de telemóvel?', 
    a: 'Aceda ao seu "Perfil" > "Informações Pessoais" e clique no ícone do lápis ao lado do seu contacto atual.' 
  },
];

export default function CentralAjuda() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  
  // Estados para controlar o Acordeão e a Categoria Ativa (Filtro)
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // Função para abrir/fechar as perguntas
  const toggleAccordion = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  // Função para filtrar as categorias
  const toggleCategory = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    // Se clicar na que já está ativa, limpa o filtro. Senão, ativa o novo filtro.
    setActiveCategory(activeCategory === id ? null : id);
    setExpandedId(null); // Fecha qualquer pergunta aberta ao mudar de filtro
  };

  const openWhatsapp = () => {
    Linking.openURL('https://wa.me/5511999999999').catch(() => {});
  };

  // 3. LÓGICA DE FILTRAGEM AUTOMÁTICA
  const filteredFAQs = activeCategory 
    ? FAQS.filter(faq => faq.categoryId === activeCategory) 
    : FAQS;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="light" />

      {/* CABEÇALHO */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Central de Ajuda</Text>
        </View>
        <Pressable style={styles.iconBtn}>
          <Ionicons name="chatbubbles-outline" size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={styles.contentArea}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          
          <Text style={styles.welcomeTitle}>Olá! Como podemos{'\n'}ajudar você?</Text>
          
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#9CA3AF" />
            <TextInput
              placeholder="Pesquise por uma dúvida ou problema..."
              placeholderTextColor="#9CA3AF"
              style={styles.searchInput}
            />
          </View>

          {/* GRADE DE CATEGORIAS COMO FILTRO */}
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              const isFaded = activeCategory !== null && !isActive; // Fica transparente se outra estiver ativa
              
              return (
                <Pressable 
                  key={cat.id} 
                  style={[styles.catCard, isFaded && { opacity: 0.35 }]}
                  onPress={() => toggleCategory(cat.id)}
                >
                  <View style={[styles.catIconWrap, { backgroundColor: cat.color }, isActive && styles.activeIconBorder]}>
                    <MaterialIcons name={cat.icon as any} size={26} color={cat.iconColor} />
                  </View>
                  <Text style={[styles.catLabel, isActive && styles.activeLabel]}>{cat.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* CARD CONTEXTUAL OMITIDO QUANDO SE PESQUISA ALGO */}
          {!activeCategory && (
            <View style={styles.contextCard}>
              <View style={styles.contextHeader}>
                <View style={styles.contextIconWrap}>
                  <Ionicons name="time" size={20} color={BLUE} />
                </View>
                <Text style={styles.contextTitle}>Ajuda com seu último pedido?</Text>
              </View>
              <Text style={styles.contextDesc}>Massagem Terapêutica com Dra. Marina Silva (Hoje às 14:30)</Text>
              <Pressable style={styles.contextBtn}>
                <Text style={styles.contextBtnText}>Ver opções de suporte</Text>
              </Pressable>
            </View>
          )}

          {/* LISTA DE PERGUNTAS FILTRADAS E ACORDEÃO */}
          <View style={styles.faqHeaderRow}>
            <Text style={styles.sectionTitle}>
              {activeCategory ? `Dúvidas sobre ${CATEGORIES.find(c => c.id === activeCategory)?.label}` : 'Perguntas Frequentes'}
            </Text>
            {activeCategory && (
              <Pressable onPress={() => toggleCategory(activeCategory)}>
                <Text style={styles.clearFilterText}>Limpar filtro</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.faqContainer}>
            {filteredFAQs.length > 0 ? (
              filteredFAQs.map((item) => (
                <View key={item.id} style={styles.faqWrapper}>
                  <Pressable style={styles.faqHeader} onPress={() => toggleAccordion(item.id)}>
                    <Text style={styles.faqQuestion}>{item.q}</Text>
                    <Ionicons 
                      name={expandedId === item.id ? "chevron-up" : "chevron-down"} 
                      size={20} 
                      color="#6B7280" 
                    />
                  </Pressable>
                  {expandedId === item.id && (
                    <View style={styles.faqBody}>
                      <Text style={styles.faqAnswer}>{item.a}</Text>
                    </View>
                  )}
                </View>
              ))
            ) : (
              <View style={{ padding: 24, alignItems: 'center' }}>
                <Text style={{ fontFamily: fonts.body, color: '#6B7280' }}>Nenhuma pergunta encontrada.</Text>
              </View>
            )}
          </View>

          {/* CANAIS DE CONTATO */}
          <Text style={styles.sectionTitle}>Fale Conosco</Text>
          <View style={styles.contactIsland}>
            
            <Pressable style={styles.contactRow} onPress={() => router.push('/chat/suporte')}>
              <View style={[styles.contactIconCircle, { backgroundColor: 'rgba(0, 102, 255, 0.1)' }]}>
                <Ionicons name="chatbubble-ellipses" size={22} color={BLUE} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.row}>
                  <Text style={styles.contactTitle}>Chat em Tempo Real</Text>
                  <View style={styles.onlineIndicator}>
                    <View style={styles.onlineDot} />
                    <Text style={styles.onlineText}>ONLINE</Text>
                  </View>
                </View>
                <Text style={styles.contactDesc}>Tempo de resposta: ~5 min</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable style={styles.contactRow} onPress={openWhatsapp}>
              <View style={[styles.contactIconCircle, { backgroundColor: 'rgba(34, 197, 94, 0.1)' }]}>
                <Ionicons name="logo-whatsapp" size={22} color="#22C55E" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.contactTitle}>Suporte via WhatsApp</Text>
                <Text style={styles.contactDesc}>Atendimento comercial humano</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
            </Pressable>

          </View>

          <Text style={styles.footerText}>Maply v2.4.0 • Made with ❤️</Text>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16 },
  default: { elevation: 4 },
});

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: BLUE },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: BLUE },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  headerTitleContainer: { flex: 1, alignItems: 'center' },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#FFFFFF' },
  
  contentArea: { flex: 1, backgroundColor: '#F8F9FE', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  scroll: { padding: 20, paddingBottom: 60 },
  
  welcomeTitle: { fontFamily: fonts.headline, fontSize: 24, color: '#1A1A1A', lineHeight: 32, marginBottom: 20 },

  searchContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFFFFF', 
    borderRadius: 16, 
    paddingHorizontal: 16, 
    height: 54,
    ...ultraShadow 
  },
  searchInput: { flex: 1, marginLeft: 10, fontFamily: fonts.body, fontSize: 15, color: '#1A1A1A' },

  // Categorias Grid e Efeitos de Filtro
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 24 },
  catCard: { width: '23%', alignItems: 'center', gap: 8 },
  catIconWrap: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  activeIconBorder: { borderWidth: 2, borderColor: BLUE }, // Destaque extra quando selecionado
  catLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#4B5563', textAlign: 'center' },
  activeLabel: { color: BLUE },

  contextCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, marginTop: 24, borderWidth: 1, borderColor: 'rgba(0, 102, 255, 0.1)', ...ultraShadow },
  contextHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  contextIconWrap: { width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(0, 102, 255, 0.08)', alignItems: 'center', justifyContent: 'center' },
  contextTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  contextDesc: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', lineHeight: 18 },
  contextBtn: { marginTop: 12, paddingVertical: 10, backgroundColor: 'rgba(0, 102, 255, 0.05)', borderRadius: 10, alignItems: 'center' },
  contextBtnText: { fontFamily: fonts.bodyBold, fontSize: 13, color: BLUE },

  // Cabeçalho dinâmico das FAQS
  faqHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 32, marginBottom: 16 },
  sectionTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A' },
  clearFilterText: { fontFamily: fonts.bodyBold, fontSize: 13, color: BLUE, paddingBottom: 2 },

  faqContainer: { backgroundColor: '#FFFFFF', borderRadius: 20, overflow: 'hidden', ...ultraShadow },
  faqWrapper: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18 },
  faqQuestion: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 14, color: '#374151', paddingRight: 10 },
  faqBody: { paddingHorizontal: 18, paddingBottom: 18 },
  faqAnswer: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', lineHeight: 20 },

  contactIsland: { backgroundColor: '#FFFFFF', borderRadius: 20, overflow: 'hidden', ...ultraShadow },
  contactRow: { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 14 },
  contactIconCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  contactTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#1A1A1A' },
  contactDesc: { fontFamily: fonts.body, fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  rowDivider: { height: 1, backgroundColor: '#F3F4F6', marginLeft: 80 },
  
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  onlineIndicator: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, gap: 4 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981' },
  onlineText: { fontFamily: fonts.bodyBold, fontSize: 8, color: '#10B981' },

  footerText: { textAlign: 'center', fontFamily: fonts.body, fontSize: 12, color: '#D1D5DB', marginTop: 40 },
});