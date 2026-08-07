import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Image, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';

const HEADER_BLUE = '#0066FF';
const AMBER = '#F59E0B';

// Função para exibir o tempo de forma amigável
const formatMessageTime = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  
  const isToday = date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  if (isToday) return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = date.getDate() === yesterday.getDate() && date.getMonth() === yesterday.getMonth() && date.getFullYear() === yesterday.getFullYear();
  if (isYesterday) return 'Ontem';

  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
};

export default function MensagensPrestador() {
  const { user } = useAuth();
  
  const [activeFilter, setActiveFilter] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [chats, setChats] = useState<any[]>([]);

  const filters = ['Todas', 'Não Lidas'];

  // 🚀 BUSCA OS CHATS NO SUPABASE
  useEffect(() => {
    const fetchChats = async () => {
      if (!user?.id) return;
      setLoading(true);

      try {
        // 1. Busca mensagens onde o prestador está envolvido (como sender ou receiver)
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order('created_at', { ascending: false });

        if (error) throw error;

        // 2. Agrupa por cliente para criar a lista de conversas
        const chatMap = new Map();

        data?.forEach((msg) => {
          // O "outro lado" da conversa (o cliente)
          const partnerId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;

          if (!chatMap.has(partnerId)) {
            chatMap.set(partnerId, {
              id: partnerId, // ID do cliente
              clientName: 'Cliente', // Como ainda não temos join com profiles aqui, fica um nome base
              clientAvatar: 'https://randomuser.me/api/portraits/women/12.jpg', // Placeholder
              lastMessage: msg.content,
              time: msg.created_at,
              unreadCount: (msg.receiver_id === user.id && !msg.is_read) ? 1 : 0,
            });
          } else {
            // Se já tem o chat, soma as não lidas
            if (msg.receiver_id === user.id && !msg.is_read) {
              const current = chatMap.get(partnerId);
              current.unreadCount += 1;
            }
          }
        });

        setChats(Array.from(chatMap.values()));
      } catch (err) {
        console.error("Erro ao carregar mensagens:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChats();
  }, [user?.id]);

  // 🚀 FILTRO E BUSCA
  const filteredChats = chats.filter((chat) => {
    // Filtro por texto
    if (searchQuery && !chat.clientName.toLowerCase().includes(searchQuery.toLowerCase()) && !chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    // Filtro pelas abas (Pílulas)
    if (activeFilter === 'Não Lidas') {
      return chat.unreadCount > 0;
    }
    return true;
  });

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
            placeholder="Buscar mensagens..." 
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

      {/* LISTA DE MENSAGENS OU LOADING */}
      {loading ? (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
           <ActivityIndicator size="large" color={HEADER_BLUE} />
        </View>
      ) : filteredChats.length === 0 ? (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20}}>
           <Ionicons name="chatbubbles-outline" size={48} color="#D1D5DB" />
           <Text style={{fontFamily: fonts.headline, fontSize: 16, color: '#4B5563', marginTop: 12}}>Nenhuma mensagem</Text>
           <Text style={{fontFamily: fonts.body, fontSize: 13, color: '#9CA3AF', textAlign: 'center', marginTop: 6}}>Você não possui conversas que correspondam a este filtro.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollList} showsVerticalScrollIndicator={false}>
          {filteredChats.map((chat) => (
            <Pressable 
              key={chat.id} 
              style={styles.chatCard} 
              onPress={() => router.push({ pathname: '/chat/[id]', params: { id: chat.id, name: chat.clientName } })}
            >
              <View style={styles.avatarContainer}>
                <Image source={{ uri: chat.clientAvatar }} style={styles.avatar} />
                {chat.unreadCount > 0 && <View style={styles.onlineIndicator} />}
              </View>

              <View style={styles.chatContent}>
                <View style={styles.chatHeader}>
                  <Text style={[styles.clientName, chat.unreadCount > 0 && styles.textBold]}>{chat.clientName}</Text>
                  <Text style={[styles.timeText, chat.unreadCount > 0 && styles.timeTextUnread]}>{formatMessageTime(chat.time)}</Text>
                </View>

                <View style={styles.messageRow}>
                  <Text style={[styles.lastMessage, chat.unreadCount > 0 && styles.lastMessageUnread]} numberOfLines={2}>
                    {chat.lastMessage}
                  </Text>
                  {chat.unreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadBadgeText}>{chat.unreadCount}</Text>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 8 },
  default: { elevation: 2 },
});

const styles = StyleSheet.create({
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

  messageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 4 },
  lastMessage: { flex: 1, fontFamily: fonts.body, fontSize: 13, color: '#6B7280', lineHeight: 18 },
  lastMessageUnread: { fontFamily: fonts.bodyBold, color: '#1A1A1A' },
  
  unreadBadge: { backgroundColor: '#EF4444', minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadBadgeText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#FFFFFF' },
});