import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Platform, Dimensions, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { providerService } from '../services/providerService';
import { appointmentService } from '../services/appointmentService';

const HEADER_BLUE = '#0066FF';
const PURPLE = '#8B5CF6';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 1. MOCK DE DATAS PARA O SELETOR HORIZONTAL
const MOCK_DATES = [
  { id: '1', dayName: 'Hoje', dayNumber: '22', active: true },
  { id: '2', dayName: 'Sex', dayNumber: '23', active: false },
  { id: '3', dayName: 'Sáb', dayNumber: '24', active: false },
  { id: '4', dayName: 'Dom', dayNumber: '25', active: false },
  { id: '5', dayName: 'Seg', dayNumber: '26', active: false },
  { id: '6', dayName: 'Ter', dayNumber: '27', active: false },
  { id: '7', dayName: 'Qua', dayNumber: '28', active: false },
];

// 2. MOCK DE AGENDAMENTOS
const MOCK_APPOINTMENTS = [
  {
    id: '101',
    clientName: 'Mariana Silva',
    clientAvatar: 'https://randomuser.me/api/portraits/women/12.jpg',
    service: 'Massagem Relaxante',
    time: '14:00',
    duration: '1h',
    status: 'confirmado',
    isFirstTime: true,
  },
  {
    id: '102',
    clientName: 'Carlos Mendonça',
    clientAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    service: 'Drenagem Linfática',
    time: '16:30',
    duration: '45min',
    status: 'pendente',
    isFirstTime: false,
  },
  {
    id: '103',
    clientName: 'Ana Beatriz',
    clientAvatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    service: 'Limpeza de Pele',
    time: '18:00',
    duration: '1h 30min',
    status: 'confirmado',
    isFirstTime: false,
  },
];

export default function AgendamentosPrestador() {
  const { user } = useAuth();
  const [activeDate, setActiveDate] = useState('1');
  const [activeFilter, setActiveFilter] = useState('próximos');
  const [remoteAppointments, setRemoteAppointments] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) return;
      const providerProfile = await providerService.getProviderByUserId(user.id);
      if (!providerProfile.data?.id) return;

      const { data } = await appointmentService.listProviderAppointments(providerProfile.data.id);
      if (data?.length) {
        setRemoteAppointments(
          data.map((a) => {
            const date = new Date(a.scheduled_at);
            return {
              id: a.id,
              clientName: 'Cliente',
              clientAvatar: 'https://randomuser.me/api/portraits/women/12.jpg',
              service: 'Serviço Agendado',
              time: date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
              duration: `${a.duration_minutes || 60}min`,
              status: a.status === 'confirmado' ? 'confirmado' : 'pendente',
              isFirstTime: false,
            };
          }),
        );
      }
    };

    load();
  }, [user?.id]);

  const filters = [
    { id: 'próximos', label: 'Próximos' },
    { id: 'pendentes', label: 'Pendentes (1)' },
    { id: 'histórico', label: 'Histórico' },
  ];

  // Componente de Cartão de Agendamento
  const renderAppointment = ({ item }: { item: typeof MOCK_APPOINTMENTS[0] }) => {
    const isConfirmed = item.status === 'confirmado';

    return (
      <View style={styles.appointmentCard}>
        {/* Lado Esquerdo: Linha do Tempo e Hora */}
        <View style={styles.timeColumn}>
          <Text style={styles.timeText}>{item.time}</Text>
          <Text style={styles.durationText}>{item.duration}</Text>
          <View style={[styles.timelineDot, { backgroundColor: isConfirmed ? PURPLE : '#F59E0B' }]} />
          <View style={styles.timelineLine} />
        </View>

        {/* Lado Direito: Informações do Cliente */}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.clientInfoRow}>
              <Image source={{ uri: item.clientAvatar }} style={styles.clientAvatar} />
              <View>
                <Text style={styles.clientName}>{item.clientName}</Text>
                {item.isFirstTime && (
                  <View style={styles.newClientBadge}>
                    <Text style={styles.newClientText}>Novo Cliente</Text>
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

          <Text style={styles.serviceText}>{item.service}</Text>

          {/* Botões de Ação */}
          <View style={styles.actionRow}>
            <Pressable style={styles.actionBtnSecondary} onPress={() => {/* Abrir Chat */}}>
              <Ionicons name="chatbubble-outline" size={16} color="#6B7280" />
              <Text style={styles.actionBtnTextSecondary}>Mensagem</Text>
            </Pressable>
            
            {isConfirmed ? (
              <Pressable style={styles.actionBtnSecondary} onPress={() => {/* Remarcar/Cancelar */}}>
                <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                <Text style={styles.actionBtnTextSecondary}>Remarcar</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.actionBtnPrimary} onPress={() => {/* Confirmar */}}>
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
        
        {/* CABEÇALHO COM CENTRALIZAÇÃO PERFEITA E SEM ENGRENAGEM */}
        <View style={styles.headerRow}>
          {/* Espaço à esquerda (Seta) */}
          <View style={styles.headerSide}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <MaterialIcons name="arrow-back" size={26} color="#FFF" />
            </Pressable>
          </View>

          {/* Título Centralizado */}
          <Text style={styles.headerTitle}>Agendamentos</Text>

          {/* Espaço à direita vazio para manter o equilíbrio */}
          <View style={styles.headerSide} />
        </View>

        {/* SELETOR DE DATAS HORIZONTAL */}
        <View style={styles.dateSelectorContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateScroll}>
            {MOCK_DATES.map((date) => {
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

      {/* LISTA DE AGENDAMENTOS */}
      <FlatList
        data={remoteAppointments.length ? remoteAppointments : MOCK_APPOINTMENTS}
        keyExtractor={(item) => item.id}
        renderItem={renderAppointment}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="calendar-clear-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>Livre</Text>
            <Text style={styles.emptySub}>Nenhum agendamento para esta data.</Text>
          </View>
        }
      />

      {/* BOTÃO FLUTUANTE DE NOVO AGENDAMENTO */}
      <Pressable style={styles.fabBtn}>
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
  
  // ESTILOS DO CABEÇALHO ATUALIZADOS
  headerRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingTop: Platform.OS === 'android' ? 40 : 10, 
    paddingBottom: 20 
  },
  headerSide: { width: 40, alignItems: 'flex-start' }, // Mantém o balanço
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
  clientAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E5E7EB', marginRight: 12 },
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