import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../services/supabaseClient';
import { useThemeColors } from '../../contexts/ThemeContext';

export default function Mensagens() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const [chats, setChats] = useState<any[]>([]);

  useEffect(() => {
    const carregarChats = async () => {
      if (!user?.id) return;

      // 1. Busca todas as mensagens do usuário
      const { data: mensagens } = await supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (mensagens) {
        const otherIds = [...new Set(mensagens.map(m => m.sender_id === user.id ? m.recipient_id : m.sender_id))];

        // 2. Busca nomes tanto em 'profiles' quanto em 'provider_profiles'
        const { data: perfis } = await supabase.from('profiles').select('id, name');
        const { data: prestadores } = await supabase.from('provider_profiles').select('id, name');
        
        const todosPerfis = [...(perfis || []), ...(prestadores || [])];
        const profileMap = Object.fromEntries(todosPerfis.map(p => [p.id, p.name]));

        // 3. Agrupa e atribui os nomes
        const agrupado: Record<string, any> = {};
        mensagens.forEach((m: any) => {
          const otherId = m.sender_id === user.id ? m.recipient_id : m.sender_id;
          if (!agrupado[otherId]) {
            agrupado[otherId] = {
              id: otherId,
              name: profileMap[otherId] || 'Usuário',
              lastMessage: m.body,
              time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
          }
        });
        setChats(Object.values(agrupado));
      }
    };
    carregarChats();
  }, [user]);

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <Text style={styles.title}>Mensagens</Text>
      </SafeAreaView>

      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable 
            style={styles.card} 
            onPress={() => router.push(`/chat/${item.id}?name=${encodeURIComponent(item.name)}`)}
          >
            <View style={styles.avatar} />
            <View style={styles.content}>
              <Text style={styles.name}>{item.name}</Text>
              <Text numberOfLines={1}>{item.lastMessage}</Text>
            </View>
            <Text style={styles.time}>{item.time}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 24, fontWeight: 'bold' },
  card: { flexDirection: 'row', padding: 15, backgroundColor: '#fff', marginHorizontal: 20, marginVertical: 5, borderRadius: 15, alignItems: 'center' },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#ddd', marginRight: 15 },
  content: { flex: 1 },
  name: { fontWeight: 'bold', fontSize: 16 },
  time: { fontSize: 12, color: '#999' }
});