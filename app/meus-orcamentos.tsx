import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Platform, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { fonts } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';

const HEADER_BLUE = '#0066FF';
const GREEN = '#10B981';
const AMBER = '#F59E0B';
const RED = '#EF4444';

// 🚀 FUNÇÃO BLINDADA: Arranca as 3 horas a mais na marra se o celular bugar o fuso!
const timeAgo = (dateString: string | null, nowMs: number) => {
  if (!dateString) return 'Data indisponível';
  
  let formattedString = dateString.replace(' ', 'T');
  if (!formattedString.endsWith('Z') && !formattedString.includes('+') && !formattedString.includes('-')) {
    formattedString += 'Z';
  }

  const requestDate = new Date(formattedString);

  if (isNaN(requestDate.getTime())) return 'Data inválida';

  let diffMs = nowMs - requestDate.getTime();
  
  if (diffMs < 0) {
    requestDate.setTime(requestDate.getTime() - (3 * 60 * 60 * 1000));
    diffMs = nowMs - requestDate.getTime();
  }

  if (diffMs < 0) diffMs = 0; 

  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  const horaExata = requestDate.toLocaleTimeString('pt-BR', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: false 
  });

  let tempoRelativo = '';
  if (diffMinutes < 1) tempoRelativo = 'Agora mesmo';
  else if (diffMinutes < 60) tempoRelativo = `${diffMinutes} min atrás`;
  else if (diffHours < 24) tempoRelativo = `${diffHours} h atrás`;
  else if (diffDays === 1) tempoRelativo = 'Ontem';
  else tempoRelativo = `${diffDays} dias atrás`;

  return `${horaExata} • ${tempoRelativo}`;
};

export default function MeusOrcamentosCliente() {
  const styles = createStyles();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Pendentes');
  const [remoteRequests, setRemoteRequests] = useState<any[]>([]);
  
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 15000); 
    return () => clearInterval(interval);
  }, []);

  const loadRequests = async () => {
    if (!user?.id) return;
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('orcamentos')
        .select('*')
        .eq('client_id', user.id)
        .is('hidden_by_client', false);

      if (error) throw error;

      if (data) {
        const providerIds = [...new Set(data.map((d: any) => d.provider_id).filter(Boolean))];
        let providersMap: Record<string, any> = {};
        
        if (providerIds.length > 0) {
          try {
            const { data: provProfiles } = await supabase
              .from('provider_profiles')
              .select('id, user_id, business_name, avatar_url')
              .in('id', providerIds);

            if (provProfiles) {
              const userIds = provProfiles.map((p: any) => p.user_id).filter(Boolean);
              
              // 🚀 CORREÇÃO DO ERRO TS(7034): Declarando explicitamente que é um array de "any"
              let users: any[] = []; 
              
              if (userIds.length > 0) {
                const { data: usersData } = await supabase
                  .from('profiles')
                  .select('id, avatar_url, name, full_name')
                  .in('id', userIds);
                  
                if (usersData) {
                  users = usersData;
                }
              }

              provProfiles.forEach((prov: any) => {
                // 🚀 Tipando o (u: any) no find para não dar o erro ts(7005)
                const usr = users.find((u: any) => u.id === prov.user_id);
                providersMap[prov.id] = {
                  name: prov.business_name || usr?.full_name || usr?.name || 'Profissional',
                  avatar: prov.avatar_url || usr?.avatar_url || null,
                };
              });
            }
          } catch (e) {
            console.error("Erro ao buscar perfis dos prestadores:", e);
          }
        }

        setRemoteRequests(
          data.map((q: any) => {
            const providerInfo = providersMap[q.provider_id] || {};
            const nomePrestador = providerInfo.name || 'Profissional Maply';
            
            const servicoCompleto = q.service_requested || 'Serviço não detalhado';
            const tituloServico = servicoCompleto.split('\n')[0].substring(0, 40) + '...';

            let fotoReal = providerInfo.avatar;
            
            const fotoFinal = fotoReal && fotoReal !== 'null' && fotoReal !== 'undefined'
              ? fotoReal 
              : `https://ui-avatars.com/api/?name=${encodeURIComponent(nomePrestador)}&background=0066FF&color=fff`;

            return {
              id: q.id,
              providerId: q.provider_id, 
              providerName: nomePrestador,
              providerAvatar: fotoFinal,
              service: tituloServico,
              budget: q.offered_price ? `R$ ${q.offered_price}` : 'Aguardando envio',
              createdAt: q.created_at, 
              status: q.status,
              details: servicoCompleto,
            };
          })
        );
      }
    } catch (err) {
      console.error("Erro ao carregar solicitações do cliente:", err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [user?.id])
  );

  const handleDeleteRequest = (id: string, providerName: string, status: string) => {
    const isPendente = status === 'pendente';
    
    const mensagemAlerta = isPendente 
      ? `Tem certeza que deseja cancelar o pedido enviado para ${providerName}? Ele será apagado para os dois.`
      : `Deseja limpar este orçamento de ${providerName} da sua tela? O profissional ainda terá acesso ao histórico.`;

    Alert.alert(
      'Excluir Solicitação',
      mensagemAlerta,
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim, excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              if (isPendente) {
                const { error } = await supabase.from('orcamentos').delete().eq('id', id);
                if (error) throw error;
              } else {
                const { error } = await supabase.from('orcamentos').update({ hidden_by_client: true }).eq('id', id);
                if (error) throw error;
              }

              setRemoteRequests((prev) => prev.filter((req) => req.id !== id));
            } catch (error) {
              console.error("Erro ao excluir:", error);
              Alert.alert('Erro', 'Não foi possível excluir a solicitação.');
            }
          }
        }
      ]
    );
  };

  const filteredRequests = remoteRequests
    .filter((req) => {
      if (activeTab === 'Todos') return true;
      if (activeTab === 'Pendentes') return req.status === 'pendente';
      if (activeTab === 'Confirmados') return req.status === 'respondido' || req.status === 'confirmado';
      return true;
    })
    .sort((a, b) => {
      if (!a.createdAt) return 1;
      if (!b.createdAt) return -1;

      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      
      if (activeTab === 'Pendentes') return dateA - dateB; 
      return dateB - dateA; 
    });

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
          
          <Text style={styles.headerTitle}>Meus Pedidos</Text>
          
          <View style={styles.headerSide} />
        </View>
      </View>

      <View style={styles.contentArea}>
        
        <View style={styles.tabsWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
            {['Pendentes', 'Confirmados', 'Todos'].map(tab => (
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
          
          {loading ? (
             <ActivityIndicator size="large" color={HEADER_BLUE} style={{ marginTop: 40 }} />
          ) : (
            <View style={styles.listWrap}>
              {filteredRequests.length > 0 ? (
                filteredRequests.map(req => {
                  const isConfirmado = req.status === 'respondido' || req.status === 'confirmado';
                  
                  return (
                    <Pressable key={req.id} style={styles.requestCard}>
                      <View style={styles.cardHeader}>
                        <View style={styles.providerInfoRow}>
                          <Image source={{ uri: req.providerAvatar }} style={styles.providerAvatar} />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.providerName} numberOfLines={1}>{req.providerName}</Text>
                            <Text style={styles.dateText}>{timeAgo(req.createdAt, currentTime)}</Text>
                          </View>
                        </View>
                        
                        <View style={[styles.statusBadge, { backgroundColor: isConfirmado ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)' }]}>
                          <Text style={[styles.statusText, { color: isConfirmado ? GREEN : AMBER }]}>
                            {isConfirmado ? 'Recebido' : 'Aguardando'}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.cardBody}>
                        <Text style={styles.serviceTitle}>{req.service}</Text>
                        <Text style={styles.serviceDetails} numberOfLines={3}>{req.details}</Text>
                      </View>

                      <View style={styles.divider} />

                      <View style={styles.cardFooter}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.valueLabel}>Valor Proposto</Text>
                          <Text style={[styles.valueText, !isConfirmado && { color: AMBER, fontSize: 14 }]}>
                            {req.budget}
                          </Text>
                        </View>

                        <View style={styles.actionRowInline}>
                          <Pressable 
                            style={styles.btnDelete}
                            onPress={() => handleDeleteRequest(req.id, req.providerName, req.status)}
                          >
                            <Ionicons name="trash-outline" size={18} color={RED} />
                          </Pressable>
                        </View>
                      </View>
                    </Pressable>
                  );
                })
              ) : (
                <View style={styles.emptyContainer}>
                  <View style={styles.emptyIconBg}>
                    <Ionicons name="receipt-outline" size={48} color="#9CA3AF" />
                  </View>
                  <Text style={styles.emptyTitle}>Nenhum pedido</Text>
                  <Text style={styles.emptySub}>Você não tem pedidos de orçamento nesta categoria.</Text>
                </View>
              )}
            </View>
          )}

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
  fixedHeader: { backgroundColor: HEADER_BLUE, paddingBottom: 12, paddingTop: Platform.OS === 'ios' ? 10 : 16, zIndex: 10 },
  customHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 44 },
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
  listWrap: { gap: 16 },
  requestCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', ...(ultraShadow as object) },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  providerInfoRow: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 10 },
  providerAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', marginRight: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  providerName: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  dateText: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontFamily: fonts.bodyBold, fontSize: 10, textTransform: 'uppercase' },
  cardBody: { marginBottom: 16 },
  serviceTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A', marginBottom: 4 },
  serviceDetails: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', lineHeight: 20 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginBottom: 16 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  valueLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 4 },
  valueText: { fontFamily: fonts.headline, fontSize: 18, color: HEADER_BLUE },
  actionRowInline: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  btnDelete: { padding: 9, borderRadius: 12, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 40 },
  emptyIconBg: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A', marginBottom: 8 },
  emptySub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center', paddingHorizontal: 20 },
});