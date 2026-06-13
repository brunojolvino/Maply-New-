import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Image, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

const HEADER_BLUE = '#0066FF';
const AMBER = '#F59E0B';

// MOCK DE DADOS: Simulação de mensagens recebidas
const MOCK_CHATS = [
  {
    id: '1',
    clientName: 'Mariana Silva',
    clientAvatar: 'https://randomuser.me/api/portraits/women/12.jpg',
    serviceInterest: 'Drenagem Linfática',
    lastMessage: 'Olá! Você tem horário disponível para esta sexta-feira na parte da tarde?',
    time: '10:32',
    unread: 2,
    isQuote: false,
  },
  {
    id: '2',
    clientName: 'Carlos Mendonça',
    clientAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    serviceInterest: 'Massagem Desportiva',
    lastMessage: 'Gostaria de solicitar um orçamento para um pacote de 5 sessões.',
    time: 'Ontem',
    unread: 1,
    isQuote: true, // Tag especial de orçamento
  },
  {
    id: '3',
    clientName: 'Ana Beatriz',
    clientAvatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    serviceInterest: 'Massagem Relaxante',
    lastMessage: 'Muito obrigada pelo atendimento de hoje, foi excelente!',
    time: 'Ontem',
    unread: 0,
    isQuote: false,
  },
  {
    id: '4',
    clientName: 'Roberto Alves',
    clientAvatar: 'https://randomuser.me/api/portraits/men/44.jpg',
    serviceInterest: 'Liberação Miofascial',
    lastMessage: 'Combinado. Chego em 10 minutos.',
    time: 'Segunda',
    unread: 0,
    isQuote: false,
  },
];

export default function MensagensPrestador() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  
  const [activeFilter, setActiveFilter] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');

  const filters = ['Todas', 'Não Lidas', 'Orçamentos', 'Agendados'];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* CABEÇALHO FIXO PREMIUM */}
      <View style={styles.headerSafe}>
        <SafeAreaView edges={['top']} />
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <MaterialIcons name="arrow-back" size={24} color="#FFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Caixa de Mensagens</Text>
          <Pressable hitSlop={12}>
            <Ionicons name="ellipsis-vertical" size={24} color="#FFF" />
          </Pressable>
        </View>

        {/* BARRA DE PESQUISA INTEGRADA NO CABEÇALHO */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput 
            placeholder="Buscar por cliente ou serviço..." 
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* FILTROS (CHIPS) */}
      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          {filters.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <Pressable 
                key={filter} 
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setActiveFilter(filter)}
              >
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>{filter}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* LISTA DE MENSAGENS */}
      <ScrollView contentContainerStyle={styles.scrollList} showsVerticalScrollIndicator={false}>
        {MOCK_CHATS.map((chat) => (
          <Pressable key={chat.id} style={styles.chatCard} onPress={() => {/* Navegar para o Chat Interno */}}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: chat.clientAvatar }} style={styles.avatar} />
              {chat.unread > 0 && <View style={styles.onlineIndicator} />}
            </View>

            <View style={styles.chatContent}>
              <View style={styles.chatHeader}>
                <Text style={[styles.clientName, chat.unread > 0 && styles.textBold]}>{chat.clientName}</Text>
                <Text style={[styles.timeText, chat.unread > 0 && styles.timeTextUnread]}>{chat.time}</Text>
              </View>

              {/* TAG DE CONTEXTO DO SERVIÇO */}
              <View style={styles.serviceTag}>
                <MaterialIcons name={chat.isQuote ? "request-quote" : "spa"} size={12} color={chat.isQuote ? AMBER : HEADER_BLUE} />
                <Text style={[styles.serviceTagText, { color: chat.isQuote ? AMBER : HEADER_BLUE }]}>
                  {chat.isQuote ? `Orçamento: ${chat.serviceInterest}` : chat.serviceInterest}
                </Text>
              </View>

              <View style={styles.messageRow}>
                <Text style={[styles.lastMessage, chat.unread > 0 && styles.lastMessageUnread]} numberOfLines={2}>
                  {chat.lastMessage}
                </Text>
                {chat.unread > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadBadgeText}>{chat.unread}</Text>
                  </View>
                )}
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 8 },
  default: { elevation: 2 },
});

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  
  headerSafe: { backgroundColor: HEADER_BLUE, paddingBottom: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 40 : 10, paddingBottom: 16 },
  backBtn: { padding: 4 },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#FFF' },
  
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', marginHorizontal: 20, borderRadius: 16, paddingHorizontal: 16, height: 48, ...ultraShadow },
  searchInput: { flex: 1, marginLeft: 10, fontFamily: fonts.body, fontSize: 14, color: '#1A1A1A' },

  filtersWrapper: { backgroundColor: '#F8F9FE', paddingTop: 16, paddingBottom: 8 },
  filtersScroll: { paddingHorizontal: 20, gap: 10 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB' },
  filterChipActive: { backgroundColor: 'rgba(0, 102, 255, 0.1)', borderColor: HEADER_BLUE },
  filterText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#6B7280' },
  filterTextActive: { color: HEADER_BLUE },

  scrollList: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, gap: 12 },
  
  chatCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, ...ultraShadow },
  avatarContainer: { position: 'relative', marginRight: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#E5E7EB' },
  onlineIndicator: { position: 'absolute', bottom: 2, right: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: '#10B981', borderWidth: 2, borderColor: '#FFFFFF' },
  
  chatContent: { flex: 1, justifyContent: 'center' },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  clientName: { fontFamily: fonts.headline, fontSize: 15, color: '#1A1A1A' },
  textBold: { fontFamily: fonts.headline },
  timeText: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#9CA3AF' },
  timeTextUnread: { color: HEADER_BLUE },

  serviceTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginBottom: 8, gap: 4 },
  serviceTagText: { fontFamily: fonts.bodyBold, fontSize: 10 },

  messageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  lastMessage: { flex: 1, fontFamily: fonts.body, fontSize: 13, color: '#6B7280', lineHeight: 18 },
  lastMessageUnread: { fontFamily: fonts.bodyBold, color: '#1A1A1A' },
  
  unreadBadge: { backgroundColor: '#EF4444', minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadBadgeText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#FFFFFF' },
});