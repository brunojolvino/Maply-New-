import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Platform, Dimensions, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { quoteService } from '../services/quoteService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEADER_BLUE = '#0066FF';
const GREEN = '#10B981';
const AMBER = '#F59E0B';

// MOCK DE DADOS: Orçamentos do usuário
const MOCK_ORCAMENTOS = [
  {
    id: 'o1',
    providerName: 'Roberto Alves Eletricista',
    providerAvatar: 'https://randomuser.me/api/portraits/men/44.jpg',
    service: 'Instalação de Fiação Nova',
    date: '22 Maio 2026',
    status: 'respondido',
    estimatedValue: 'R$ 450,00',
    details: 'Material e mão de obra inclusos. Duração estimada: 4 horas.',
  },
  {
    id: 'o2',
    providerName: 'Zenit Massoterapia',
    providerAvatar: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=200',
    service: 'Pacote 5x Drenagem Linfática',
    date: 'Hoje, 09:15',
    status: 'pendente',
    estimatedValue: null,
    details: 'Aguardando o profissional analisar a sua solicitação.',
  },
  {
    id: 'o3',
    providerName: 'Studio Arkhos Arquitetura',
    providerAvatar: 'https://images.unsplash.com/photo-1517646287270-a569ca4b34cc?w=200',
    service: 'Projeto de Interiores - Sala',
    date: '18 Maio 2026',
    status: 'respondido',
    estimatedValue: 'R$ 2.100,00',
    details: 'Incluso planta baixa, 3D e memorial descritivo.',
  }
];

export default function MeusOrcamentos() {
  const styles = createStyles();
  const { user } = useAuth();

  const [preferWhatsApp, setPreferWhatsApp] = useState(false);
  const [activeTab, setActiveTab] = useState('Todos');
  const [remoteOrcamentos, setRemoteOrcamentos] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) return;
      const { data } = await quoteService.listClientRequests(user.id);
      if (data?.length) {
        setRemoteOrcamentos(
          data.map((q) => ({
            id: q.id,
            providerName: 'Prestador',
            providerAvatar: 'https://randomuser.me/api/portraits/men/44.jpg',
            service: q.service_title,
            date: new Date(q.created_at).toLocaleDateString('pt-BR'),
            status: q.status,
            estimatedValue: q.response_value ? `R$ ${Number(q.response_value).toFixed(2)}` : null,
            details: q.response_text || q.details || 'Aguardando atualização do prestador.',
          })),
        );
      }
    };

    load();
  }, [user?.id]);

  const source = remoteOrcamentos.length ? remoteOrcamentos : MOCK_ORCAMENTOS;

  const filteredOrcamentos = source.filter((orcamento) => {
    if (activeTab === 'Todos') return true;
    if (activeTab === 'Pendentes') return orcamento.status === 'pendente';
    if (activeTab === 'Respondidos') return orcamento.status === 'respondido';
    return true;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="light" />
      
      {/* CABEÇALHO CUSTOMIZADO COM SETA DE VOLTAR */}
      <View style={styles.fixedHeader}>
        <View style={styles.customHeaderRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <MaterialIcons name="arrow-back" size={26} color="#FFF" />
          </Pressable>
          <View style={styles.headerTitleContainer} pointerEvents="none">
            <Text style={styles.headerTitle}>Meus Orçamentos</Text>
          </View>
          <View style={{ width: 26 }} />
        </View>
      </View>

      <View style={styles.contentArea}>
        
        {/* FILTROS TIPO CHIP */}
        <View style={styles.tabsWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
            {['Todos', 'Pendentes', 'Respondidos'].map(tab => (
              <Pressable 
                key={tab} 
                style={[styles.tabChip, activeTab === tab && styles.tabChipActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          
          {/* SELETOR DE CANAL DE COMUNICAÇÃO PREMIUM */}
          <View style={styles.preferenceCard}>
            <View style={styles.preferenceHeader}>
              <View style={[styles.iconCircle, { backgroundColor: preferWhatsApp ? 'rgba(16, 185, 129, 0.1)' : 'rgba(0, 102, 255, 0.1)' }]}>
                <Ionicons name={preferWhatsApp ? "logo-whatsapp" : "chatbubbles"} size={20} color={preferWhatsApp ? GREEN : HEADER_BLUE} />
              </View>
              <View style={styles.preferenceTexts}>
                <Text style={styles.preferenceTitle}>Canal de Preferência</Text>
                <Text style={styles.preferenceSub}>
                  {preferWhatsApp ? 'Receber cotações pelo WhatsApp' : 'Receber cotações no chat do app'}
                </Text>
              </View>
              <Switch 
                value={preferWhatsApp} 
                onValueChange={setPreferWhatsApp} 
                trackColor={{ false: '#D1D5DB', true: '#34D399' }}
                thumbColor="#FFF"
              />
            </View>
          </View>

          {/* LISTA DE ORÇAMENTOS */}
          <View style={styles.listWrap}>
            {filteredOrcamentos.length > 0 ? (
              // CORREÇÃO 2: Estava "filteredItems", agora está "filteredOrcamentos"
              filteredOrcamentos.map(orcamento => {
                const isRespondido = orcamento.status === 'respondido';
                
                return (
                  <Pressable key={orcamento.id} style={styles.orcamentoCard}>
                    {/* Cabeçalho do Card */}
                    <View style={styles.cardHeader}>
                      <View style={styles.providerInfoRow}>
                        <Image source={{ uri: orcamento.providerAvatar }} style={styles.providerAvatar} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.providerName} numberOfLines={1}>{orcamento.providerName}</Text>
                          <Text style={styles.dateText}>{orcamento.date}</Text>
                        </View>
                      </View>
                      
                      {/* Badge de Status */}
                      <View style={[styles.statusBadge, { backgroundColor: isRespondido ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)' }]}>
                        <Text style={[styles.statusText, { color: isRespondido ? GREEN : AMBER }]}>
                          {isRespondido ? 'Respondido' : 'Aguardando'}
                        </Text>
                      </View>
                    </View>

                    {/* Conteúdo Central */}
                    <View style={styles.cardBody}>
                      <Text style={styles.serviceTitle}>{orcamento.service}</Text>
                      <Text style={styles.serviceDetails} numberOfLines={2}>{orcamento.details}</Text>
                    </View>

                    <View style={styles.divider} />

                    {/* Rodapé e Valor */}
                    <View style={styles.cardFooter}>
                      <View>
                        <Text style={styles.valueLabel}>Valor Estimado</Text>
                        {isRespondido ? (
                          <Text style={styles.valueText}>{orcamento.estimatedValue}</Text>
                        ) : (
                          <Text style={styles.valuePendingText}>Em análise...</Text>
                        )}
                      </View>

                      {/* Botão de Ação Primária */}
                      {isRespondido ? (
                        <Pressable style={styles.btnPrimary}>
                          <Text style={styles.btnPrimaryText}>Ver Proposta</Text>
                        </Pressable>
                      ) : (
                        <Pressable style={styles.btnSecondary}>
                          <Text style={styles.btnSecondaryText}>Abrir Chat</Text>
                        </Pressable>
                      )}
                    </View>
                  </Pressable>
                );
              })
            ) : (
              /* EMPTY STATE */
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIconBg}>
                  <Ionicons name="receipt-outline" size={48} color="#9CA3AF" />
                </View>
                <Text style={styles.emptyTitle}>Sem orçamentos aqui</Text>
                <Text style={styles.emptySub}>Você ainda não possui orçamentos com o status selecionado.</Text>
              </View>
            )}
          </View>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// Sombra difusa e elegante
const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.06, shadowRadius: 12 },
  default: { elevation: 3 },
});

const createStyles = () => StyleSheet.create({
  safe: { flex: 1, backgroundColor: HEADER_BLUE },
  
  fixedHeader: { 
    backgroundColor: HEADER_BLUE, 
    paddingBottom: 12, 
    paddingTop: Platform.OS === 'ios' ? 10 : 16,
    zIndex: 10 
  },
  customHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 44 },
  backBtn: { padding: 4, zIndex: 11 },
  headerTitleContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#FFFFFF', textAlign: 'center' },

  contentArea: { flex: 1, backgroundColor: '#F8F9FE' }, 
  
  tabsWrapper: { backgroundColor: '#FFFFFF', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  tabsScroll: { paddingHorizontal: 20, gap: 10 },
  tabChip: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB' },
  tabChipActive: { backgroundColor: HEADER_BLUE, borderColor: HEADER_BLUE },
  tabText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  tabTextActive: { color: '#FFFFFF' },

  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60 },

  // PAINEL DE PREFERÊNCIA DE COMUNICAÇÃO
  preferenceCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: '#E5E7EB', ...(ultraShadow as object) },
  preferenceHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  preferenceTexts: { flex: 1 },
  preferenceTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  preferenceSub: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2 },

  listWrap: { gap: 16 },

  // CARTÃO DO ORÇAMENTO
  orcamentoCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', ...(ultraShadow as object) },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  providerInfoRow: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 10 },
  providerAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3F4F6', marginRight: 12 },
  providerName: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  dateText: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontFamily: fonts.bodyBold, fontSize: 10 },

  cardBody: { marginBottom: 16 },
  serviceTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A', marginBottom: 4 },
  serviceDetails: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', lineHeight: 20 },

  divider: { height: 1, backgroundColor: '#F3F4F6', marginBottom: 16 },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  valueLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 4 },
  valueText: { fontFamily: fonts.headline, fontSize: 20, color: HEADER_BLUE },
  valuePendingText: { fontFamily: fonts.bodyBold, fontSize: 16, color: AMBER },

  btnPrimary: { backgroundColor: HEADER_BLUE, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  btnPrimaryText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FFFFFF' },
  btnSecondary: { backgroundColor: '#F3F4F6', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  btnSecondaryText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },

  // EMPTY STATE
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 40 },
  emptyIconBg: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A', marginBottom: 8 },
  emptySub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center', paddingHorizontal: 20 },
});