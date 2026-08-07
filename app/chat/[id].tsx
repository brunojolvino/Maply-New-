import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform, Image, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useThemeColors } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../services/supabaseClient';

type Msg = { id: string; from: 'me' | 'them'; text: string; time: string; };

export default function Chat() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  
  const { user } = useAuth(); 
  const { id, name, avatar } = useLocalSearchParams<{ id?: string; name?: string; avatar?: string }>();
  
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [meuId, setMeuId] = useState<string>('');

  const scrollRef = useRef<ScrollView>(null);
  const recipientId = String(id || '');

  useEffect(() => {
    if (user?.id) setMeuId(user.id);
  }, [user]);

  useEffect(() => {
    if (!meuId || !recipientId || recipientId === 'undefined') return;

    const conversationKey = [meuId, recipientId].sort().join('_');

    const loadMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_key', conversationKey)
        .order('created_at', { ascending: true });

      if (data) {
        setMessages(data.map((m: any) => ({
          id: m.id, 
          from: m.sender_id === meuId ? 'me' : 'them', 
          text: m.body || '',
          time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        })));
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 100);
      }
    };
    
    loadMessages();

    const channel = supabase.channel(`room_${conversationKey}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages', 
        filter: `conversation_key=eq.${conversationKey}` 
      }, (payload) => {
        const msg = payload.new;
        setMessages(prev => [...prev, { 
          id: msg.id, 
          from: msg.sender_id === meuId ? 'me' : 'them', 
          text: msg.body || '', 
          time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [meuId, recipientId]);

  const enviarMensagem = async () => {
    if (!input.trim()) return;
    setEnviando(true);

    try {
      const conversationKey = [meuId, recipientId].sort().join('_');

      // Inserção direta utilizando os nomes de colunas exatos que estão na sua tabela
      const { error } = await supabase.from('messages').insert({
        conversation_key: conversationKey,
        sender_id: meuId,
        recipient_id: recipientId, 
        body: input.trim(),
      });

      if (error) throw error;
      setInput('');
    } catch (e: any) {
      Alert.alert('Erro no envio', 'Verifique sua conexão ou as permissões do banco.');
      console.error(e);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><MaterialIcons name="arrow-back" size={24} color={colors.primary}/></Pressable>
        <Image source={{ uri: avatar || 'https://i.pravatar.cc/100' }} style={styles.avatar} />
        <Text style={styles.headerTitle}>{name || 'Chat'}</Text>
      </View>
      
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.scroll} onContentSizeChange={() => scrollRef.current?.scrollToEnd()}>
          {messages.map((m) => (
             <View key={m.id} style={[styles.bubbleRow, m.from === 'me' ? styles.rowMe : styles.rowThem]}>
               <View style={[styles.bubble, m.from === 'me' ? styles.bubbleMe : styles.bubbleThem]}>
                 <Text style={m.from === 'me' ? styles.textMe : styles.textThem}>{m.text}</Text>
               </View>
             </View>
          ))}
        </ScrollView>

        <View style={styles.inputBar}>
          <TextInput value={input} onChangeText={setInput} style={styles.input} placeholder="Mensagem..." />
          <Pressable onPress={enviarMensagem} style={styles.sendBtn} disabled={enviando}>
            {enviando ? <ActivityIndicator color="#fff" /> : <MaterialIcons name="send" size={20} color="#fff" />}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { height: 60, flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', marginLeft: 15 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginLeft: 15 },
  scroll: { padding: 16, gap: 8 },
  bubbleRow: { width: '100%', flexDirection: 'row', marginVertical: 4 },
  rowMe: { justifyContent: 'flex-end' },
  rowThem: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '80%', padding: 14, borderRadius: 20 },
  bubbleMe: { backgroundColor: '#0066FF', borderBottomRightRadius: 4 },
  bubbleThem: { backgroundColor: '#e5e5ea', borderBottomLeftRadius: 4 },
  textMe: { color: '#fff' },
  textThem: { color: '#000' },
  inputBar: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  input: { flex: 1, padding: 12, backgroundColor: '#F0F0F0', borderRadius: 20, marginRight: 10 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#0066FF', alignItems: 'center', justifyContent: 'center' }
});