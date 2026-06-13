import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Platform, Dimensions, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { providerService } from '../services/providerService';
import { quoteService } from '../services/quoteService';
import { supabase } from '../services/supabaseClient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEADER_BLUE = '#0066FF';
const GREEN = '#10B981';
const AMBER = '#F59E0B';
const RED = '#EF4444';

// Dados Mockados Enriquecidos (Com clientId para os testes)
const MOCK_REQUESTS = [
  { 
    id: '1', 
    clientId: 'cliente-teste-1',
    clientName: 'Mariana Souza', 
    clientAvatar: 'https://randomuser.me/api/portraits/women/12.jpg',
    service: 'Massagem Relaxante', 
    budget: 'R$ 150 - R$ 200', 
    time: '10 min atrás', 
    status: 'pendente', 
    urgent: true,
    details: 'Gostaria de agendar para este final de semana, se possível na parte da manhã.',
    clientPrefers: 'whatsapp'
  },
  { 
    id: '2', 
    clientId: 'cliente-teste-2',
    clientName: 'Carlos Andrade', 
    clientAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    service: 'Drenagem Linfática', 
    budget: 'R$ 200 - R$ 250', 
    time: '1 hora atrás', 
    status: 'respondido', 
    urgent: false,
    details: 'Orçamento para pacote mensal (4 sessões).',
    clientPrefers: 'chat'
  },
  { 
    id: '3', 
    clientId: 'cliente-teste-3',
    clientName: 'Beatriz Lima', 
    clientAvatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    service: 'Massagem Terapêutica', 
    budget: 'Em análise', 
    time: '3 horas atrás', 
    status: 'pendente', 
    urgent: false,
    details: 'Tenho dores fortes na lombar, preciso de avaliação.',
    clientPrefers: 'chat'
  },
];

export default function SolicitacoesOrcamento() {
  const styles = createStyles();
  const { user } = useAuth();

  const [acceptWhatsApp, setAcceptWhatsApp] = useState(true);
  const [activeTab, setActiveTab] = useState('Pendentes');
  const [remoteRequests, setRemoteRequests] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) return;
      const providerProfile = await providerService.getProviderByUserId(user.id);
      if (!providerProfile.data?.id) return;

      const { data } = await quoteService.listProviderRequests(providerProfile.data.id);
      if (data?.length) {
        setRemoteRequests(
          data.map((q) => ({
            id: q.id,
            clientId: q.client_id, // Pegando o ID do cliente real do banco
            clientName: 'Cliente',
            clientAvatar: 'https://randomuser.me/api/portraits/women/12.jpg',
            service: q.service_title,
            budget: q.estimated_budget || 'Em análise',
            time: new Date(q.created_at).toLocaleString('pt-BR'),
            status: q.status,
            urgent: false,
            details: q.details || 'Solicitação sem detalhes.',
            clientPrefers: q.preferred_channel || 'chat',
          })),
        );
      }
    };

    load();
  }, [user?.id]);

  const source = remoteRequests.length ? remoteRequests : MOCK_REQUESTS;

  const filteredRequests = source.filter((req) => {
    if (activeTab === 'Todos') return true;
    if (activeTab === 'Pendentes') return req.status === 'pendente';
    if (activeTab === 'Respondidos') return req.status === 'respondido';
    return true;
  });

  // Função Limpa: Responde e manda notificação para o cliente usando a fila do banco
  const handleRespond = async (requestId: string, clientId: string) => {
    try {
      // 1. Salva a resposta no banco de dados
      await quoteService.respondRequest(requestId, {
        response_text: 'Proposta enviada. Vamos conversar os detalhes.',
        response_value: 200,
      });

      // 2. Insere na fila de notificações do banco (o Gatilho SQL disparará o Push)
      if (clientId) {
        await supabase.from('push_notifications_queue').insert({
          user_id: clientId,
          title: "Orçamento Respondido! ✅",
          body: "O prestador respondeu sua solicitação. Abra o chat para ver os detalhes."
        });
      }

      // Atualiza a tela localmente para 'respondido'
      setRemoteRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, status: 'respondido' } : r)));
      
      Alert.alert("Sucesso!", "Resposta enviada e cliente notificado!");
    } catch (error) {
      console.log("Erro ao responder orçamento:", error);
      Alert.alert("Erro", "Não foi possível enviar a resposta.");
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="light" />
      
      <View style={styles.fixedHeader}>
        <View style={styles.customHeaderRow}>
          <View style={styles.headerSide}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <MaterialIcons name="arrow-back" size={26} color="#FFF" />
            </Pressable>
          </View>
          
          <Text style={styles.headerTitle}>Solicitações</Text>
          
          <View style={styles.headerSide} />
        </View>
      </View>

      <View style={styles.contentArea}>
        
        <View style={styles.tabsWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
            {['Pendentes', 'Respondidos', 'Todos'].map(tab => (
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
          
          <View style={styles.preferenceCard}>
            <View style={styles.preferenceHeader}>
              <View style={[styles.iconCircle, { backgroundColor: acceptWhatsApp ? 'rgba(16, 185, 129, 0.1)' : 'rgba(0, 102, 255, 0.1)' }]}>
                <Ionicons name={acceptWhatsApp ? "logo-whatsapp" : "chatbubbles"} size={20} color={acceptWhatsApp ? GREEN : HEADER_BLUE} />
              </View>
              <View style={styles.preferenceTexts}>
                <Text style={styles.preferenceTitle}>Atendimento Rápido</Text>
                <Text style={styles.preferenceSub}>
                  {acceptWhatsApp ? 'Permitir envio direto para seu WhatsApp' : 'Centralizar pedidos apenas no chat do app'}
                </Text>
              </View>
              <Switch 
                value={acceptWhatsApp} 
                onValueChange={setAcceptWhatsApp} 
                trackColor={{ false: '#D1D5DB', true: '#34D399' }}
                thumbColor="#FFF"
              />
            </View>
          </View>

          <View style={styles.listWrap}>
            {filteredRequests.length > 0 ? (
              filteredRequests.map(req => {
                const isRespondido = req.status === 'respondido';
                
                return (
                  <Pressable key={req.id} style={styles.requestCard}>
                    <View style={styles.cardHeader}>
                      <View style={styles.clientInfoRow}>
                        <Image source={{ uri: req.clientAvatar }} style={styles.clientAvatar} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.clientName} numberOfLines={1}>{req.clientName}</Text>
                          <Text style={styles.dateText}>{req.time}</Text>
                        </View>
                      </View>
                      
                      {req.urgent && !isRespondido ? (
                        <View style={[styles.statusBadge, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
                          <Ionicons name="flash" size={10} color={RED} style={{ marginRight: 2 }} />
                          <Text style={[styles.statusText, { color: RED }]}>URGENTE</Text>
                        </View>
                      ) : (
                        <View style={[styles.statusBadge, { backgroundColor: isRespondido ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)' }]}>
                          <Text style={[styles.statusText, { color: isRespondido ? GREEN : AMBER }]}>
                            {isRespondido ? 'Respondido' : 'Pendente'}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.cardBody}>
                      <Text style={styles.serviceTitle}>{req.service}</Text>
                      <Text style={styles.serviceDetails} numberOfLines={2}>{req.details}</Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.cardFooter}>
                      <View>
                        <Text style={styles.valueLabel}>Orçamento Sugerido</Text>
                        <Text style={[styles.valueText, !isRespondido && { color: AMBER }]}>{req.budget}</Text>
                      </View>

                      {isRespondido ? (
                        <Pressable style={styles.btnSecondary}>
                          <Text style={styles.btnSecondaryText}>Ver Mensagem</Text>
                        </Pressable>
                      ) : req.clientPrefers === 'whatsapp' ? (
                        <Pressable style={[styles.btnPrimary, { backgroundColor: GREEN }]} onPress={() => handleRespond(req.id, req.clientId)}>
                          <Ionicons name="logo-whatsapp" size={14} color="#FFF" style={{ marginRight: 6 }} />
                          <Text style={styles.btnPrimaryText}>Responder no Whats</Text>
                        </Pressable>
                      ) : (
                        <Pressable style={styles.btnPrimary} onPress={() => handleRespond(req.id, req.clientId)}>
                          <Text style={styles.btnPrimaryText}>Responder no App</Text>
                        </Pressable>
                      )}
                    </View>
                  </Pressable>
                );
              })
            ) : (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIconBg}>
                  <Ionicons name="mail-unread-outline" size={48} color="#9CA3AF" />
                </View>
                <Text style={styles.emptyTitle}>Caixa vazia</Text>
                <Text style={styles.emptySub}>Você não tem nenhuma solicitação com o status selecionado.</Text>
              </View>
            )}
          </View>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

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
  customHeaderRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    height: 44 
  },
  headerSide: { width: 40, alignItems: 'flex-start' },
  backBtn: { padding: 4, marginLeft: -4 },
  headerTitle: { flex: 1, fontFamily: fonts.headline, fontSize: 18, color: '#FFFFFF', textAlign: 'center' },

  contentArea: { flex: 1, backgroundColor: '#F8F9FE' }, 
  
  tabsWrapper: { backgroundColor: '#FFFFFF', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  tabsScroll: { paddingHorizontal: 20, gap: 10 },
  tabChip: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB' },
  tabChipActive: { backgroundColor: HEADER_BLUE, borderColor: HEADER_BLUE },
  tabText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  tabTextActive: { color: '#FFFFFF' },

  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60 },

  preferenceCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: '#E5E7EB', ...(ultraShadow as object) },
  preferenceHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  preferenceTexts: { flex: 1 },
  preferenceTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  preferenceSub: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2 },

  listWrap: { gap: 16 },

  requestCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', ...(ultraShadow as object) },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  clientInfoRow: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 10 },
  clientAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', marginRight: 12 },
  clientName: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  dateText: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontFamily: fonts.bodyBold, fontSize: 10 },

  cardBody: { marginBottom: 16 },
  serviceTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A', marginBottom: 4 },
  serviceDetails: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', lineHeight: 20 },

  divider: { height: 1, backgroundColor: '#F3F4F6', marginBottom: 16 },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  valueLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 4 },
  valueText: { fontFamily: fonts.headline, fontSize: 18, color: HEADER_BLUE },

  btnPrimary: { flexDirection: 'row', alignItems: 'center', backgroundColor: HEADER_BLUE, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  btnPrimaryText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FFFFFF' },
  btnSecondary: { backgroundColor: '#F3F4F6', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  btnSecondaryText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },

  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 40 },
  emptyIconBg: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A', marginBottom: 8 },
  emptySub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center', paddingHorizontal: 20 },
});