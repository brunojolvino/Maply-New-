import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput, Image, Platform, StatusBar as RNStatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { fonts } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

const HEADER_BLUE = '#0066FF';

// MOCK DE DADOS: Simulação de conversas do lado do cliente
const MOCK_CHATS = [
  {
    id: '1',
    providerName: 'Zenit Massoterapia',
    avatar: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=200',
    service: 'Massagem Relaxante',
    lastMessage: 'Seu horário está confirmado para amanhã às 14h. Te espero!',
    time: '10:32',
    unread: 2,
    isOnline: true,
  },
  {
    id: '2',
    providerName: 'Roberto Alves Eletricista',
    avatar: 'https://randomuser.me/api/portraits/men/44.jpg',
    service: 'Reparo Residencial',
    lastMessage: 'O orçamento dos cabos ficou em R$ 150,00. Posso passar aí hoje?',
    time: 'Ontem',
    unread: 1,
    isOnline: false,
  },
  {
    id: '3',
    providerName: 'Dra. Ana Beatriz',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    service: 'Limpeza de Pele',
    lastMessage: 'Muito obrigada pela preferência! Se precisar de algo, estou à disposição.',
    time: 'Segunda',
    unread: 0,
    isOnline: true,
  },
  {
    id: '4',
    providerName: 'Carlos Mendonça',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    service: 'Pintura',
    lastMessage: 'Combinado. Chego em 10 minutos com o material.',
    time: '24/04',
    unread: 0,
    isOnline: false,
  },
];

export default function ChatUsuario() {
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();
  const [remoteChats, setRemoteChats] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) return;

      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (!data?.length) return;

      const grouped: Record<string, any> = {};
      data.forEach((m: any) => {
        const otherId = m.sender_id === user.id ? m.recipient_id : m.sender_id;
        if (!grouped[otherId]) {
          grouped[otherId] = {
            id: otherId,
            providerName: 'Contato',
            avatar: 'https://randomuser.me/api/portraits/men/44.jpg',
            service: 'Chat',
            lastMessage: m.body,
            time: new Date(m.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            unread: m.read_at ? 0 : 1,
            isOnline: false,
          };
        }
      });

      setRemoteChats(Object.values(grouped));
    };

    load();
  }, [user?.id]);

  // Controla e restaura o comportamento da StatusBar dinamicamente
  useFocusEffect(
    useCallback(() => {
      // 1. Ao entrar na tela de Chat: Ícones pretos e fundo claro
      RNStatusBar.setBarStyle('dark-content');
      if (Platform.OS === 'android') {
        RNStatusBar.setBackgroundColor('#F8F9FE');
      }

      // 2. Ao sair da tela de Chat: Restaura os ícones brancos e o fundo azul padrão
      return () => {
        RNStatusBar.setBarStyle('light-content');
        if (Platform.OS === 'android') {
          RNStatusBar.setBackgroundColor(HEADER_BLUE);
        }
      };
    }, [])
  );

  const renderChatCard = ({ item }: { item: typeof MOCK_CHATS[0] | any }) => (
    <Pressable style={styles.chatCard} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: item.id, name: item.providerName } })}>
      {/* AVATAR COM INDICADOR ONLINE */}
      <View style={styles.avatarContainer}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        {item.isOnline && <View style={styles.onlineIndicator} />}
      </View>

      {/* CONTEÚDO DA CONVERSA */}
      <View style={styles.chatContent}>
        {/* Nome e Tempo */}
        <View style={styles.chatHeader}>
          <Text style={[styles.providerName, item.unread > 0 && styles.textBold]} numberOfLines={1}>
            {item.providerName}
          </Text>
          <Text style={[styles.timeText, item.unread > 0 && styles.timeTextUnread]}>
            {item.time}
          </Text>
        </View>

        {/* Tag do Serviço */}
        <View style={styles.serviceTag}>
          <MaterialIcons name="work-outline" size={10} color={HEADER_BLUE} />
          <Text style={styles.serviceTagText}>{item.service}</Text>
        </View>

        {/* Última Mensagem e Contador */}
        <View style={styles.messageRow}>
          <Text style={[styles.lastMessage, item.unread > 0 && styles.lastMessageUnread]} numberOfLines={1}>
            {item.lastMessage}
          </Text>
          {item.unread > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{item.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );

  const sourceChats = (remoteChats.length ? remoteChats : MOCK_CHATS).filter((chat: any) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return String(chat.providerName || '').toLowerCase().includes(q) || String(chat.service || '').toLowerCase().includes(q);
  });

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Mensagens</Text>
          <Pressable style={styles.iconBtn}>
            <Ionicons name="options-outline" size={24} color="#1A1A1A" />
          </Pressable>
        </View>

        {/* BARRA DE PESQUISA */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput 
            placeholder="Buscar profissional ou serviço..." 
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </SafeAreaView>

      {/* LISTA DE CONVERSAS */}
      <FlatList
        data={sourceChats}
        keyExtractor={(item) => item.id}
        renderItem={renderChatCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="chatbubbles-outline" size={48} color={HEADER_BLUE} />
            </View>
            <Text style={styles.emptyTitle}>Nenhuma mensagem</Text>
            <Text style={styles.emptySub}>
              Quando você entrar em contato com um profissional, as conversas aparecerão aqui.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 8 },
  default: { elevation: 2 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  headerSafe: { backgroundColor: '#F8F9FE', paddingBottom: 10 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 16 },
  headerTitle: { fontFamily: fonts.headline, fontSize: 28, color: '#1A1A1A', letterSpacing: -0.5 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', marginHorizontal: 20, borderRadius: 16, paddingHorizontal: 16, height: 50, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow },
  searchInput: { flex: 1, marginLeft: 10, fontFamily: fonts.body, fontSize: 14, color: '#1A1A1A' },
  listContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40, gap: 12 },
  chatCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#F3F4F6', ...ultraShadow },
  avatarContainer: { position: 'relative', marginRight: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#E5E7EB' },
  onlineIndicator: { position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: '#10B981', borderWidth: 2, borderColor: '#FFFFFF' },
  chatContent: { flex: 1, justifyContent: 'center' },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  providerName: { flex: 1, fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A', marginRight: 8 },
  textBold: { fontFamily: fonts.headline },
  timeText: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#9CA3AF' },
  timeTextUnread: { color: HEADER_BLUE },
  serviceTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 102, 255, 0.08)', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginBottom: 8, gap: 4 },
  serviceTagText: { fontFamily: fonts.bodyBold, fontSize: 10, color: HEADER_BLUE },
  messageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  lastMessage: { flex: 1, fontFamily: fonts.body, fontSize: 14, color: '#6B7280', lineHeight: 20 },
  lastMessageUnread: { fontFamily: fonts.bodyBold, color: '#1A1A1A' },
  unreadBadge: { backgroundColor: HEADER_BLUE, minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadBadgeText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#FFFFFF' },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: '30%', paddingHorizontal: 20 },
  emptyIconCircle: { width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(0, 102, 255, 0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyTitle: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A', marginBottom: 8 },
  emptySub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
});