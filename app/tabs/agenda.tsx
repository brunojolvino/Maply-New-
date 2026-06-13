import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Image, ActivityIndicator, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router'; 
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { useDrawer } from '../../contexts/DrawerContext';
import { useAuth } from '../../contexts/AuthContext';
import { appointmentService } from '../../services/appointmentService';

const HEADER_BLUE = '#0066FF';

const WEEK_DAYS = [
  { day: 'Seg', num: '23' },
  { day: 'Ter', num: '24', hasAppt: true },
  { day: 'Qua', num: '25', hasAppt: true },
  { day: 'Qui', num: '26' },
  { day: 'Sex', num: '27' },
  { day: 'Sáb', num: '28' },
  { day: 'Dom', num: '29' },
];

export default function Agenda() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { openDrawer } = useDrawer();
  const { user } = useAuth();

  const [tab, setTab] = useState<'up' | 'hist'>('up');
  const [selectedDay, setSelectedDay] = useState('24');
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [remoteUpcoming, setRemoteUpcoming] = useState<any[]>([]);
  const [remoteHistory, setRemoteHistory] = useState<any[]>([]);

  useEffect(() => {
    const loadAppointments = async () => {
      if (!user) return;
      setIsLoadingData(true);
      const { data, error } = await appointmentService.listClientAppointments(user.id);
      
      if (!error && data) {
        const mapped = data.map((item) => {
          const date = new Date(item.scheduled_at);
          return {
            ...item,
            id: item.id,
            service: 'Serviço Agendado',
            pro: 'Prestador',
            date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
            time: date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            status: item.status === 'confirmado' ? 'Confirmado' : item.status === 'concluido' ? 'Concluído' : 'Pendente',
            avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
            isToday: date.toDateString() === new Date().toDateString(),
            lat: item.provider_profiles?.latitude,
            lng: item.provider_profiles?.longitude
          };
        });

        setRemoteUpcoming(mapped.filter((a: any) => a.status === 'Pendente' || a.status === 'Confirmado'));
        setRemoteHistory(mapped.filter((a: any) => a.status === 'Concluído' || a.status === 'Cancelado'));
      }
      setIsLoadingData(false);
    };

    loadAppointments();
  }, [user]);

  const data = tab === 'up' ? remoteUpcoming : remoteHistory;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="light" />
      
      <View style={styles.blueHeaderContainer}>
        <View style={styles.customHeaderRow}>
          <Pressable style={styles.iconBtn} onPress={() => { if (typeof openDrawer === 'function') openDrawer(); }}>
            <Ionicons name="menu" size={32} color="#FFFFFF" />
          </Pressable>
          
          <Text style={styles.headerTitleText}>Agenda</Text>
          
          <Pressable style={styles.bellBtn} onPress={() => router.push('/notificacoes-usuario')}>
            <Ionicons name="notifications-outline" size={26} color="#FFFFFF" />
            <View style={styles.bellBadge} />
          </Pressable>
        </View>
        
        <View style={styles.tabContainer}>
          <Pressable onPress={() => setTab('up')} style={[styles.tabBtn, tab === 'up' && styles.activeTabBtn]}>
            <Text style={[styles.tabText, tab === 'up' && styles.activeTabText]}>Próximos</Text>
          </Pressable>
          <Pressable onPress={() => setTab('hist')} style={[styles.tabBtn, tab === 'hist' && styles.activeTabBtn]}>
            <Text style={[styles.tabText, tab === 'hist' && styles.activeTabText]}>Histórico</Text>
          </Pressable>
        </View>

        {tab === 'up' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.calendarScroll}>
            {WEEK_DAYS.map((item, index) => (
              <Pressable 
                key={index} 
                onPress={() => setSelectedDay(item.num)}
                style={[styles.calItem, selectedDay === item.num && styles.calItemActive]}
              >
                <Text style={[styles.calDayText, selectedDay === item.num && styles.calTextActive]}>{item.day}</Text>
                <Text style={[styles.calNumText, selectedDay === item.num && styles.calTextActive]}>{item.num}</Text>
                {item.hasAppt && <View style={[styles.calDot, selectedDay === item.num && { backgroundColor: HEADER_BLUE }]} />}
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.contentArea}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          
          <View style={styles.headerTextRow}>
            <Text style={styles.sectionTitle}>{tab === 'up' ? 'Seus Compromissos' : 'Atividades Passadas'}</Text>
            {tab === 'up' && <View style={styles.countBadge}><Text style={styles.countText}>{data.length}</Text></View>}
          </View>

          {isLoadingData ? (
            <View style={{ paddingVertical: 32, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={HEADER_BLUE} />
            </View>
          ) : data.length > 0 ? (
            data.map((item) => (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Image source={{ uri: item.avatar }} style={styles.proAvatar} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.serviceName}>{item.service}</Text>
                      {item.isToday && (
                         <View style={styles.urgencyTag}>
                            <Text style={styles.urgencyText}>HOJE</Text>
                         </View>
                      )}
                    </View>
                    <Text style={styles.proName}>{item.pro}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <MaterialIcons name="event" size={16} color={HEADER_BLUE} />
                    <Text style={styles.infoText}>{item.date}</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <MaterialIcons name="access-time" size={16} color={HEADER_BLUE} />
                    <Text style={styles.infoText}>{item.time}</Text>
                  </View>
                  <View style={{ flex: 1 }} />
                  <Text style={[
                    styles.statusText, 
                    { color: item.status === 'Confirmado' || item.status === 'Concluído' ? '#10B981' : '#F59E0B' }
                  ]}>
                    ● {item.status}
                  </Text>
                </View>

                <View style={styles.actionRow}>
                  <Pressable 
                    onPress={() => {
                      if (item.isToday && item.lat && item.lng) {
                        Alert.alert('Como Chegar', 'Escolha seu GPS:', [
                          { text: 'Google Maps', onPress: () => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`) },
                          { text: Platform.OS === 'ios' ? 'Apple Maps' : 'Waze', onPress: () => Linking.openURL(Platform.OS === 'ios' ? `http://maps.apple.com/?daddr=${item.lat},${item.lng}` : `https://waze.com/ul?ll=${item.lat},${item.lng}&navigate=yes`) },
                          { text: 'Cancelar', style: 'cancel' }
                        ]);
                      } else {
                        router.push('/agendamento');
                      }
                    }} 
                    style={[styles.mainActionBtn, { backgroundColor: tab === 'hist' ? '#F3F4F6' : HEADER_BLUE }]}
                  >
                    <Text style={[styles.mainActionText, { color: tab === 'hist' ? '#1A1A1A' : '#FFF' }]}>
                      {tab === 'hist' ? 'Agendar Novamente' : item.status === 'Pendente' ? 'Ver Detalhes' : item.isToday ? 'Como Chegar' : 'Reagendar'}
                    </Text>
                  </Pressable>
                  
                  <Pressable style={styles.secondaryActionBtn} onPress={() => router.push(`/chat/${item.id}`)}>
                    <Ionicons name="chatbubble-ellipses-outline" size={20} color={HEADER_BLUE} />
                  </Pressable>
                  
                  <Pressable style={styles.secondaryActionBtn}>
                    <Ionicons name="ellipsis-horizontal" size={20} color="#6B7280" />
                  </Pressable>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
               <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/4076/4076402.png' }} style={styles.emptyImage} />
              <Text style={styles.emptyTitle}>Tudo limpo por aqui!</Text>
              <Text style={styles.emptySub}>Você não tem agendamentos para este filtro.</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.08, shadowRadius: 20 },
  default: { elevation: 6 },
});

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: HEADER_BLUE },
  blueHeaderContainer: { backgroundColor: HEADER_BLUE, paddingBottom: 20 },
  contentArea: { flex: 1, backgroundColor: '#F8F9FE', borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -20 },
  
  customHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 10 : 20, paddingBottom: 10 },
  iconBtn: { padding: 4 },
  headerTitleText: { fontFamily: fonts.headline, fontSize: 20, color: '#FFFFFF' },
  bellBtn: { position: 'relative', padding: 4 },
  bellBadge: { position: 'absolute', top: 6, right: 6, width: 10, height: 10, borderRadius: 5, backgroundColor: '#FF4444', borderWidth: 1.5, borderColor: HEADER_BLUE },

  tabContainer: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 12, gap: 10 },
  tabBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.15)' },
  activeTabBtn: { backgroundColor: '#FFFFFF' },
  tabText: { fontFamily: fonts.bodyBold, fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  activeTabText: { color: HEADER_BLUE },
  
  calendarScroll: { paddingLeft: 20, marginTop: 20, paddingRight: 20, gap: 12 },
  calItem: { width: 55, height: 75, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', gap: 4 },
  calItemActive: { backgroundColor: '#FFFFFF', ...ultraShadow },
  calDayText: { fontFamily: fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  calNumText: { fontFamily: fonts.bodyBold, fontSize: 18, color: '#FFFFFF' },
  calTextActive: { color: HEADER_BLUE },
  calDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#FFFFFF', position: 'absolute', bottom: 10 },
  
  scroll: { paddingHorizontal: 20, paddingTop: 30, paddingBottom: 100 },
  headerTextRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 10 },
  sectionTitle: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A' },
  countBadge: { backgroundColor: HEADER_BLUE, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  countText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#FFF' },
  
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 18, marginBottom: 20, ...ultraShadow },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  proAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#EEE' },
  serviceName: { fontFamily: fonts.headline, fontSize: 17, color: '#1A1A1A' },
  proName: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', marginTop: 2 },
  urgencyTag: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  urgencyText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#EF4444' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  
  infoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 16 },
  infoText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  statusText: { fontFamily: fonts.bodyBold, fontSize: 12 },
  
  actionRow: { flexDirection: 'row', marginTop: 20, gap: 10 },
  mainActionBtn: { flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  mainActionText: { fontFamily: fonts.bodyBold, fontSize: 14 },
  secondaryActionBtn: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 40 },
  emptyImage: { width: 120, height: 120, opacity: 0.8 },
  emptyTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A', marginTop: 20 },
  emptySub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: 8, paddingHorizontal: 40 },
});