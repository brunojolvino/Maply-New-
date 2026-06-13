import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BLUE = '#0066FF';
const CONTENT_WIDTH = SCREEN_WIDTH - 40; 
const TRASH_WIDTH = 80;

type NotifType = 'chat' | 'alert' | 'promo';

const INITIAL_DATA = [
  { id: '1', group: 'Hoje', type: 'chat' as NotifType, icon: 'chatbubble-ellipses', iconBg: 'rgba(0, 102, 255, 0.1)', iconColor: BLUE, title: 'Zenit Massoterapia', body: 'Você recebeu uma nova mensagem: “Estamos com horário livre amanhã às 15h, posso confirmar?”', time: '09:45', unread: true },
  { id: '2', group: 'Hoje', type: 'alert' as NotifType, icon: 'checkmark-circle', iconBg: 'rgba(16, 185, 129, 0.1)', iconColor: '#10B981', title: 'Studio Arkhos', body: 'Seu agendamento foi confirmado! Prepare-se para sua aula.', time: '08:30', unread: true },
  { id: '3', group: 'Ontem', type: 'alert' as NotifType, icon: 'calendar', iconBg: 'rgba(139, 92, 246, 0.1)', iconColor: '#8B5CF6', title: 'Lembrete de Serviço', body: 'Sua sessão de estética facial será amanhã, às 16h. Não se esqueça!', time: '18:10', unread: false },
  { id: '4', group: 'Ontem', type: 'promo' as NotifType, icon: 'pricetag', iconBg: 'rgba(239, 68, 68, 0.1)', iconColor: '#EF4444', title: 'Promoção Exclusiva', body: 'Aproveite 20% off na primeira reserva com novos prestadores até domingo.', time: '12:02', unread: false },
];

const FILTERS = ['Todas', 'Não Lidas', 'Mensagens', 'Promoções'];

export default function NotificacoesUsuario() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  
  const [notifications, setNotifications] = useState(INITIAL_DATA);
  const [activeFilter, setActiveFilter] = useState('Todas');

  const filteredData = notifications.filter(n => {
    if (activeFilter === 'Não Lidas') return n.unread;
    if (activeFilter === 'Mensagens') return n.type === 'chat';
    if (activeFilter === 'Promoções') return n.type === 'promo';
    return true; 
  });

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
  };

  const renderQuickAction = (type: NotifType, isUnread: boolean) => {
    if (type === 'chat') {
      return (
        <View style={styles.quickActionBtn}>
          <Ionicons name="arrow-undo" size={14} color={BLUE} />
          <Text style={styles.quickActionText}>Responder</Text>
        </View>
      );
    }
    if (type === 'promo') {
      return (
        <View style={styles.quickActionBtn}>
          <Ionicons name="star" size={14} color="#F59E0B" />
          <Text style={[styles.quickActionText, { color: '#F59E0B' }]}>Aproveitar</Text>
        </View>
      );
    }
    return null; 
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
        </Pressable>
        <Text style={styles.headerTitle}>Notificações</Text>
        <Pressable onPress={markAllAsRead} style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="checkmark-done" size={24} color={BLUE} />
        </Pressable>
      </View>

      <View style={styles.filterWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTERS.map(filter => (
            <Pressable 
              key={filter} 
              style={[styles.filterChip, activeFilter === filter && styles.filterChipActive]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        {['Hoje', 'Ontem'].map((groupName) => {
          const items = filteredData.filter((d) => d.group === groupName);
          if (!items.length) return null;
          
          return (
            <View key={groupName} style={{ marginBottom: 24 }}>
              <Text style={styles.groupLabel}>{groupName}</Text>
              
              <View style={styles.cardsList}>
                {items.map((n) => (
                  <View key={n.id} style={styles.swipeContainer}>
                    
                    <View style={styles.hiddenTrashArea}>
                      <Pressable style={styles.trashBtn} onPress={() => removeNotification(n.id)}>
                        <Ionicons name="trash-outline" size={24} color="#FFF" />
                        <Text style={styles.trashText}>Apagar</Text>
                      </Pressable>
                    </View>

                    <ScrollView 
                      horizontal 
                      showsHorizontalScrollIndicator={false} 
                      pagingEnabled 
                      snapToInterval={TRASH_WIDTH} 
                      decelerationRate="fast"
                      contentContainerStyle={{ width: CONTENT_WIDTH + TRASH_WIDTH }}
                    >
                      <Pressable 
                        style={[
                          styles.cardFace, 
                          n.unread && styles.cardUnread 
                        ]}
                        onPress={() => markAsRead(n.id)}
                      >
                        {n.unread && <View style={styles.unreadDotAbsolute} />}

                        <View style={styles.cardHeader}>
                          <View style={[styles.iconWrap, { backgroundColor: n.iconBg }]}>
                            <Ionicons name={n.icon as any} size={20} color={n.iconColor} />
                          </View>
                          <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={[styles.title, n.unread && styles.titleUnread]} numberOfLines={1}>{n.title}</Text>
                            <Text style={styles.time}>{n.time}</Text>
                          </View>
                        </View>
                        
                        <Text style={[styles.body, n.unread && styles.bodyUnread]}>{n.body}</Text>
                        
                        {renderQuickAction(n.type, !!n.unread)}
                        
                      </Pressable>
                      
                      <View style={{ width: TRASH_WIDTH }} />
                    </ScrollView>
                  </View>
                ))}
              </View>
            </View>
          );
        })}

        {filteredData.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>Nenhuma notificação</Text>
            <Text style={styles.emptySub}>Você está em dia com os seus avisos.</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12 },
  default: { elevation: 3 },
});

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, backgroundColor: '#FFFFFF' },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A' },

  filterWrapper: { backgroundColor: '#FFFFFF', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  filterScroll: { paddingHorizontal: 20, gap: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: 'transparent' },
  filterChipActive: { backgroundColor: 'rgba(0, 102, 255, 0.1)', borderColor: BLUE },
  filterText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#6B7280' },
  filterTextActive: { color: BLUE },

  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60, backgroundColor: '#F8F9FE' }, 
  
  groupLabel: { fontFamily: fonts.headline, fontSize: 14, color: '#9CA3AF', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  
  cardsList: { gap: 12 },

  swipeContainer: {
    width: CONTENT_WIDTH,
    backgroundColor: '#EF4444', 
    borderRadius: 20,
    overflow: 'hidden',
    ...ultraShadow,
  },
  hiddenTrashArea: {
    position: 'absolute', right: 0, top: 0, bottom: 0, width: TRASH_WIDTH,
    alignItems: 'center', justifyContent: 'center',
  },
  trashBtn: { alignItems: 'center', justifyContent: 'center' },
  trashText: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#FFFFFF', marginTop: 4 },

  cardFace: {
    width: CONTENT_WIDTH,
    backgroundColor: '#FFFFFF',
    padding: 16,
    position: 'relative',
  },
  
  cardUnread: { backgroundColor: '#F0F6FF' }, 
  unreadDotAbsolute: { position: 'absolute', top: 16, right: 16, width: 8, height: 8, borderRadius: 4, backgroundColor: BLUE },
  titleUnread: { color: BLUE, fontFamily: fonts.headline }, 
  bodyUnread: { color: '#1A1A1A', fontFamily: fonts.bodyBold }, 

  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#1A1A1A', paddingRight: 16 },
  time: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  
  body: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', lineHeight: 20 },

  quickActionBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginTop: 12, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(0, 102, 255, 0.08)', borderRadius: 10, gap: 6 },
  quickActionText: { fontFamily: fonts.bodyBold, fontSize: 12, color: BLUE },

  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A', marginTop: 16, marginBottom: 8 },
  emptySub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280' },
});