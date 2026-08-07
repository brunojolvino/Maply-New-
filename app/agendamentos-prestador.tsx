import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Platform, Dimensions, FlatList, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient'; // Importação direta para atualizações de status

const HEADER_BLUE = '#0066FF';
const PURPLE = '#8B5CF6';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Gera os próximos 7 dias reais para o cabeçalho
const getNext7Days = () => {
  const days = [];
  const today = new Date();
  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  for (let i = 0; i < 7; i++) {
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + i);
    days.push({
      id: nextDate.toISOString().split('T')[0], // ex: "2026-06-15"
      dayName: i === 0 ? 'Hoje' : dayNames[nextDate.getDay()],
      dayNumber: nextDate.getDate().toString().padStart(2, '0'),
      fullDate: nextDate,
    });
  }
  return days;
};

export default function AgendamentosPrestador() {
  const { user } = useAuth();
  
  const generatedDays = useMemo(() => getNext7Days(), []);
  
  const [activeDate, setActiveDate] = useState(generatedDays[0].id);
  const [activeFilter, setActiveFilter] = useState('próximos'); // 'próximos', 'pendentes', 'histórico'
  
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<any[]>([]);

  // 🚀 BUSCA REAL DOS AGENDAMENTOS NO SUPABASE
  const fetchAppointments = async () => {
    if (!user?.id) return;
    setLoading(true);
    
    try {
      // Pega o ID do prestador
      const { data: providerData } = await supabase
        .from('provider_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!providerData?.id) return;

      // Pega todos os agendamentos desse prestador
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('provider_id', providerData.id)
        .order('scheduled_date', { ascending: true }); // Ordena por data/hora

      if (error) throw error;
      
      if (data) {
        setAppointments(data);
      }
    } catch (error) {
      console.error("Erro ao carregar agenda:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user?.id]);

  // 🚀 AÇÃO REAL DE CONFIRMAR AGENDAMENTO
  const handleConfirmar = async (idAgendamento: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: 'confirmado' })
        .eq('id', idAgendamento);

      if (error) throw error;
      
      Alert.alert("Sucesso", "Agendamento confirmado!");
      fetchAppointments(); // Recarrega a lista para mostrar em roxo
    } catch (error) {
      Alert.alert("Erro", "Falha ao confirmar o agendamento.");
    }
  };

  // LÓGICA DE FILTRAGEM (Data Selecionada + Chip de Status)
  const filteredAppointments = useMemo(() => {
    return appointments.filter(app => {
      // Se não tiver data agendada, não mostra aqui
      if (!app.scheduled_date) return false;

      const appDate = app.scheduled_date.split('T')[0]; // Pega só a data 'YYYY-MM-DD'
      
      // Filtro 1: A Data escolhida lá em cima (se o filtro não for 'histórico')
      if (activeFilter !== 'histórico' && appDate !== activeDate) {
        return false;
      }

      // Filtro 2: O Status (Próximos/Confirmados, Pendentes, Histórico)
      if (activeFilter === 'próximos') {
        return app.status === 'confirmado';
      } else if (activeFilter === 'pendentes') {
        return app.status === 'pendente' || app.status === 'respondido';
      } else if (activeFilter === 'histórico') {
        return app.status === 'concluido' || app.status === 'cancelado';
      }
      
      return true;
    });
  }, [appointments, activeDate, activeFilter]);

  // Quantidade de pendentes para mostrar no botão do filtro
  const pendentesCount = appointments.filter(a => a.status === 'pendente' || a.status === 'respondido').length;

  const filters = [
    { id: 'próximos', label: 'Confirmados' },
    { id: 'pendentes', label: `Pendentes (${pendentesCount})` },
    { id: 'histórico', label: 'Histórico' },
  ];

  const renderAppointment = ({ item }: { item: any }) => {
    const isConfirmed = item.status === 'confirmado';
    
    // Extrai a hora do campo scheduled_date (Ex: 2026-06-15T14:30:00Z -> "14:30")
    const hora = new Date(item.scheduled_date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    return (
      <View style={styles.appointmentCard}>
        {/* Lado Esquerdo: Linha do Tempo e Hora */}
        <View style={styles.timeColumn}>
          <Text style={styles.timeText}>{hora}</Text>
          <Text style={styles.durationText}>1h</Text>
          <View style={[styles.timelineDot, { backgroundColor: isConfirmed ? PURPLE : '#F59E0B' }]} />
          <View style={styles.timelineLine} />
        </View>

        {/* Lado Direito: Informações do Cliente */}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.clientInfoRow}>
              {/* Usa um placeholder caso o cliente não tenha avatar */}
              <View style={styles.clientAvatarPlaceholder}>
                 <Text style={styles.clientAvatarLetter}>{item.client_name?.charAt(0).toUpperCase() || 'C'}</Text>
              </View>
              
              <View>
                <Text style={styles.clientName}>{item.client_name}</Text>
                {/* Se não tiver preço, exibe pendente */}
                {item.offered_price && (
                  <View style={styles.newClientBadge}>
                    <Text style={styles.newClientText}>Valor: R$ {item.offered_price}</Text>
                  </View>
                )}
              </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: isConfirmed ? 'rgba(139, 92, 246, 0.1)' : 'rgba(245, 158, 11, 0.1)' }]}>
              <Text style={[styles.statusText, { color: isConfirmed ? PURPLE : '#F59E0B' }]}>
                {isConfirmed ? 'Confirmado' : 'Aguardando'}
              </Text>
            </View>
          </View>

          <Text style={styles.serviceText}>{item.service_requested}</Text>

          {/* Botões de Ação */}
          <View style={styles.actionRow}>
            <Pressable 
              style={styles.actionBtnSecondary} 
              onPress={() => router.push({ pathname: '/chat/[id]', params: { id: item.client_id, name: item.client_name } })}
            >
              <Ionicons name="chatbubble-outline" size={16} color="#6B7280" />
              <Text style={styles.actionBtnTextSecondary}>Mensagem</Text>
            </Pressable>
            
            {isConfirmed ? (
              <Pressable style={styles.actionBtnSecondary} onPress={() => Alert.alert("Atenção", "Ligue para o cliente para remarcar.")}>
                <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                <Text style={styles.actionBtnTextSecondary}>Remarcar</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.actionBtnPrimary} onPress={() => handleConfirmar(item.id)}>
                <Ionicons name="checkmark" size={16} color="#FFF" />
                <Text style={styles.actionBtnTextPrimary}>Confirmar</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* CABEÇALHO */}
      <View style={styles.headerSafe}>
        <SafeAreaView edges={['top']} />
        
        <View style={styles.headerRow}>
          <View style={styles.headerSide}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <MaterialIcons name="arrow-back" size={26} color="#FFF" />
            </Pressable>
          </View>
          <Text style={styles.headerTitle}>Agendamentos</Text>
          <View style={styles.headerSide} />
        </View>

        {/* SELETOR DE DATAS HORIZONTAL DINÂMICO */}
        <View style={styles.dateSelectorContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateScroll}>
            {generatedDays.map((date) => {
              const isActive = activeDate === date.id;
              return (
                <Pressable 
                  key={date.id} 
                  style={[styles.dateBox, isActive && styles.dateBoxActive]}
                  onPress={() => setActiveDate(date.id)}
                >
                  <Text style={[styles.dayName, isActive && styles.dayNameActive]}>{date.dayName}</Text>
                  <Text style={[styles.dayNumber, isActive && styles.dayNumberActive]}>{date.dayNumber}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* FILTROS DE STATUS */}
      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          {filters.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <Pressable 
                key={filter.id} 
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setActiveFilter(filter.id)}
              >
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>{filter.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* LISTA DE AGENDAMENTOS OU LOADING */}
      {loading ? (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
           <ActivityIndicator size="large" color={PURPLE} />
        </View>
      ) : (
        <FlatList
          data={filteredAppointments}
          keyExtractor={(item) => item.id}
          renderItem={renderAppointment}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="calendar-clear-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>
                {activeFilter === 'histórico' ? 'Sem histórico' : 'Agenda Livre'}
              </Text>
              <Text style={styles.emptySub}>Nenhum agendamento encontrado.</Text>
            </View>
          }
        />
      )}

      {/* BOTÃO FLUTUANTE DE NOVO AGENDAMENTO */}
      <Pressable style={styles.fabBtn} onPress={() => Alert.alert("Novo Agendamento", "Funcionalidade de inserção manual em breve.")}>
        <Ionicons name="add" size={28} color="#FFF" />
      </Pressable>
    </View>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
  default: { elevation: 3 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  headerSafe: { backgroundColor: HEADER_BLUE, paddingBottom: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 40 : 10, paddingBottom: 20 },
  headerSide: { width: 40, alignItems: 'flex-start' },
  backBtn: { padding: 4, marginLeft: -4 },
  headerTitle: { flex: 1, fontFamily: fonts.headline, fontSize: 18, color: '#FFF', textAlign: 'center' },
  dateSelectorContainer: { marginTop: 4 },
  dateScroll: { paddingHorizontal: 20, gap: 12 },
  dateBox: { width: 56, height: 72, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  dateBoxActive: { backgroundColor: '#FFFFFF' },
  dayName: { fontFamily: fonts.bodyBold, fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  dayNameActive: { color: PURPLE },
  dayNumber: { fontFamily: fonts.headline, fontSize: 18, color: '#FFFFFF' },
  dayNumberActive: { color: '#1A1A1A' },
  filtersWrapper: { backgroundColor: '#F8F9FE', paddingTop: 20, paddingBottom: 10 },
  filtersScroll: { paddingHorizontal: 20, gap: 10 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB' },
  filterChipActive: { backgroundColor: 'rgba(139, 92, 246, 0.1)', borderColor: PURPLE },
  filterText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#6B7280' },
  filterTextActive: { color: PURPLE },
  listContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 100 },
  appointmentCard: { flexDirection: 'row', marginBottom: 20 },
  timeColumn: { width: 60, alignItems: 'center', position: 'relative' },
  timeText: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A' },
  durationText: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  timelineDot: { position: 'absolute', right: -5, top: 4, width: 10, height: 10, borderRadius: 5, zIndex: 2, borderWidth: 2, borderColor: '#F8F9FE' },
  timelineLine: { position: 'absolute', right: -1, top: 14, bottom: -20, width: 2, backgroundColor: '#E5E7EB', zIndex: 1 },
  cardContent: { flex: 1, marginLeft: 16, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#F3F4F6', ...ultraShadow },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  clientInfoRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  clientAvatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0, 102, 255, 0.1)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  clientAvatarLetter: { fontFamily: fonts.headline, fontSize: 18, color: HEADER_BLUE },
  clientName: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#1A1A1A' },
  newClientBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start', marginTop: 4 },
  newClientText: { fontFamily: fonts.bodyBold, fontSize: 9, color: '#10B981' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontFamily: fonts.bodyBold, fontSize: 10 },
  serviceText: { fontFamily: fonts.body, fontSize: 14, color: '#4B5563', marginBottom: 16 },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionBtnSecondary: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, backgroundColor: '#F3F4F6' },
  actionBtnTextSecondary: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  actionBtnPrimary: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, backgroundColor: PURPLE },
  actionBtnTextPrimary: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FFF' },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#374151', marginTop: 16 },
  emptySub: { fontFamily: fonts.body, fontSize: 13, color: '#9CA3AF', textAlign: 'center', marginTop: 8 },
  fabBtn: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: HEADER_BLUE, alignItems: 'center', justifyContent: 'center', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
});