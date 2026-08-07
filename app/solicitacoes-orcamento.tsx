import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Platform, ActivityIndicator, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons, FontAwesome } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { fonts } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { providerService } from '../services/providerService';
import { supabase } from '../services/supabaseClient';

const HEADER_BLUE = '#0066FF';
const GREEN = '#10B981';
const AMBER = '#F59E0B';
const RED = '#EF4444';
const WHATSAPP_GREEN = '#25D366';

// 🚀 FUNÇÃO BLINDADA: Arranca as 3 horas a mais na marra se o celular bugar o fuso!
const timeAgo = (dateString: string | null, nowMs: number) => {
  if (!dateString) return 'Data indisponível';
  
  let requestDate = new Date(dateString);

  if (isNaN(requestDate.getTime())) return 'Data inválida';

  // Verifica a diferença de tempo entre agora e o pedido
  let diffMs = nowMs - requestDate.getTime();
  
  // SE A DIFERENÇA FOR NEGATIVA (O bug das 3 horas no futuro):
  if (diffMs < 0) {
    // Subtrai exatamente 3 horas da data (3h * 60m * 60s * 1000ms)
    requestDate = new Date(requestDate.getTime() - (3 * 60 * 60 * 1000));
    // Recalcula a diferença
    diffMs = nowMs - requestDate.getTime();
  }

  // Se por acaso ainda der negativo (celular com relógio muito atrasado), trava em 0
  if (diffMs < 0) diffMs = 0; 

  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // Pega a hora exata corrigida
  const horas = requestDate.getHours().toString().padStart(2, '0');
  const minutos = requestDate.getMinutes().toString().padStart(2, '0');
  const horaExata = `${horas}:${minutos}`;

  let tempoRelativo = '';
  if (diffMinutes < 1) tempoRelativo = 'Agora mesmo';
  else if (diffMinutes < 60) tempoRelativo = `${diffMinutes} min atrás`;
  else if (diffHours < 24) tempoRelativo = `${diffHours} h atrás`;
  else if (diffDays === 1) tempoRelativo = 'Ontem';
  else tempoRelativo = `${diffDays} dias atrás`;

  return `${horaExata} • ${tempoRelativo}`;
};

export default function SolicitacoesOrcamento() {
  const styles = createStyles();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Pendentes');
  const [remoteRequests, setRemoteRequests] = useState<any[]>([]);
  
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    // Atualiza a tela a cada 15 segundos para os minutos correrem em tempo real
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 15000); 
    return () => clearInterval(interval);
  }, []);

  const loadRequests = async () => {
    if (!user?.id) return;
    setLoading(true);

    try {
      const providerProfile = await providerService.getProviderByUserId(user.id);
      if (!providerProfile.data?.id) return;

      const { data, error } = await supabase
        .from('orcamentos')
        .select('*')
        .eq('provider_id', providerProfile.data.id);

      if (error) throw error;

      if (data) {
        const clientIds = [...new Set(data.map(d => d.client_id).filter(Boolean))];
        let profilesMap: Record<string, any> = {};
        
        if (clientIds.length > 0) {
          try {
            const { data: profiles } = await supabase.from('profiles').select('id, avatar_url, name, full_name').in('id', clientIds);
            if (profiles) {
              profiles.forEach(p => { profilesMap[p.id] = p; });
            }
          } catch (e) {}
        }

        setRemoteRequests(
          data.map((q) => {
            let nomeCliente = q.client_name;
            if (!nomeCliente || nomeCliente === 'Cliente' || nomeCliente === 'null') {
              nomeCliente = profilesMap[q.client_id]?.full_name || profilesMap[q.client_id]?.name || 'Cliente';
            }
            
            const servicoCompleto = q.service_requested || 'Serviço não detalhado';
            const tituloServico = servicoCompleto.split('\n')[0].substring(0, 40) + '...';

            let fotoReal = q.avatar_url;
            if (fotoReal === 'null' || fotoReal === 'undefined' || !fotoReal) {
              fotoReal = profilesMap[q.client_id]?.avatar_url || null;
            }
            
            const fotoFinal = fotoReal 
              ? fotoReal 
              : `https://ui-avatars.com/api/?name=${encodeURIComponent(nomeCliente)}&background=0066FF&color=fff`;

            return {
              id: q.id,
              clientId: q.client_id, 
              clientName: nomeCliente,
              clientAvatar: fotoFinal,
              service: tituloServico,
              budget: q.offered_price ? `R$ ${q.offered_price}` : 'Aguardando envio',
              createdAt: q.created_at, 
              status: q.status,
              urgent: false, 
              details: servicoCompleto,
            };
          })
        );
      }
    } catch (err) {
      console.error("Erro ao carregar solicitações:", err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [user?.id])
  );

  const handleReenviarProposta = (req: any) => {
    Alert.alert(
      'Reenviar pelo WhatsApp',
      `Deseja abrir o WhatsApp para reenviar a proposta de ${req.budget} para ${req.clientName}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sim, reenviar', 
          onPress: async () => {
            try {
              const { data: clientData } = await supabase
                .from('profiles')
                .select('phone, whatsapp')
                .eq('id', req.clientId)
                .maybeSingle();
                
              const telefone = clientData?.whatsapp || clientData?.phone || '';
              const phoneStr = telefone ? telefone.replace(/\D/g, '') : '';
              
              const { data: providerData } = await providerService.getProviderByUserId(user!.id);
              const providerName = providerData?.business_name || 'Profissional Maply';
              
              const mensagem = `*ORÇAMENTO OFICIAL - ${providerName}*\n\n*Cliente:* ${req.clientName}\n*Serviço:* ${req.service}\n*Valor Total:* ${req.budget}\n\n_Emitido via aplicativo Maply_`;
              
              const phoneParam = phoneStr ? `phone=${phoneStr}&` : '';
              const urlWeb = `https://wa.me/${phoneStr}?text=${encodeURIComponent(mensagem)}`;
              const urlApp = `whatsapp://send?${phoneParam}text=${encodeURIComponent(mensagem)}`;
              
              const canOpen = await Linking.canOpenURL(urlApp);
              if (canOpen) {
                await Linking.openURL(urlApp);
              } else {
                await Linking.openURL(urlWeb).catch(() => {});
              }
            } catch (e) {
              Alert.alert('Erro', 'Não foi possível conectar ao WhatsApp do cliente.');
            }
          }
        }
      ]
    );
  };

  const handleDeleteRequest = (id: string, clientName: string) => {
    Alert.alert(
      'Excluir Solicitação',
      `Tem certeza que deseja excluir o pedido de ${clientName}? Essa ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sim, excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('orcamentos')
                .delete()
                .eq('id', id);

              if (error) throw error;

              setRemoteRequests((prev) => prev.filter((req) => req.id !== id));
            } catch (error) {
              console.error("Erro ao excluir:", error);
              Alert.alert('Erro', 'Não foi possível excluir a solicitação. Verifique se as permissões RLS estão desativadas no Supabase.');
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
          
          <Text style={styles.headerTitle}>Solicitações</Text>
          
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
                        <View style={styles.clientInfoRow}>
                          <Image source={{ uri: req.clientAvatar }} style={styles.clientAvatar} />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.clientName} numberOfLines={1}>{req.clientName}</Text>
                            <Text style={styles.dateText}>{timeAgo(req.createdAt, currentTime)}</Text>
                          </View>
                        </View>
                        
                        {req.urgent && !isConfirmado ? (
                          <View style={[styles.statusBadge, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
                            <Ionicons name="flash" size={10} color={RED} style={{ marginRight: 2 }} />
                            <Text style={[styles.statusText, { color: RED }]}>URGENTE</Text>
                          </View>
                        ) : (
                          <View style={[styles.statusBadge, { backgroundColor: isConfirmado ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)' }]}>
                            <Text style={[styles.statusText, { color: isConfirmado ? GREEN : AMBER }]}>
                              {isConfirmado ? 'Confirmado' : 'Pendente'}
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.cardBody}>
                        <Text style={styles.serviceTitle}>{req.service}</Text>
                        <Text style={styles.serviceDetails} numberOfLines={3}>{req.details}</Text>
                      </View>

                      <View style={styles.divider} />

                      <View style={styles.cardFooter}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.valueLabel}>Sua Proposta</Text>
                          <Text style={[styles.valueText, !isConfirmado && { color: AMBER, fontSize: 14 }]}>
                            {req.budget}
                          </Text>
                        </View>

                        <View style={styles.actionRowInline}>
                          {isConfirmado ? (
                            <Pressable 
                              style={styles.btnSecondary} 
                              onPress={() => handleReenviarProposta(req)}
                            >
                              <FontAwesome name="whatsapp" size={16} color={WHATSAPP_GREEN} style={{ marginRight: 6 }} />
                              <Text style={styles.btnSecondaryText}>Reenviar</Text>
                            </Pressable>
                          ) : (
                            <Pressable 
                              style={styles.btnPrimary} 
                              onPress={() => router.push({ 
                                pathname: '/gerar-orcamento', 
                                params: { requestId: req.id, clientId: req.clientId, clientName: req.clientName } 
                              })}
                            >
                              <Ionicons name="document-text-outline" size={16} color="#FFF" style={{ marginRight: 6 }} />
                              <Text style={styles.btnPrimaryText}>Gerar</Text>
                            </Pressable>
                          )}

                          <Pressable 
                            style={styles.btnDelete}
                            onPress={() => handleDeleteRequest(req.id, req.clientName)}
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
                    <Ionicons name="mail-unread-outline" size={48} color="#9CA3AF" />
                  </View>
                  <Text style={styles.emptyTitle}>Caixa vazia</Text>
                  <Text style={styles.emptySub}>Você não tem nenhuma solicitação nesta categoria.</Text>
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
  clientInfoRow: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 10 },
  clientAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', marginRight: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  clientName: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  dateText: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontFamily: fonts.bodyBold, fontSize: 10 },
  cardBody: { marginBottom: 16 },
  serviceTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A', marginBottom: 4 },
  serviceDetails: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', lineHeight: 20 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginBottom: 16 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  valueLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 4 },
  valueText: { fontFamily: fonts.headline, fontSize: 18, color: HEADER_BLUE },
  actionRowInline: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  btnPrimary: { flexDirection: 'row', alignItems: 'center', backgroundColor: HEADER_BLUE, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  btnPrimaryText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FFFFFF' },
  btnSecondary: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  btnSecondaryText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#1A1A1A' },
  btnDelete: { padding: 9, borderRadius: 12, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 40 },
  emptyIconBg: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A', marginBottom: 8 },
  emptySub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center', paddingHorizontal: 20 },
});