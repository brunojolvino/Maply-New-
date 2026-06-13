import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform, Image, ActivityIndicator, Alert, ActionSheetIOS } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useThemeColors } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { chatService } from '../../services/chatService';
import { supabase } from '../../services/supabaseClient';

import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as Linking from 'expo-linking';

type Msg = { id: string; from: 'me' | 'them'; text: string; time: string; imageUrl?: string };
type MidiaPendente = { uri: string; nome: string; mime: string; tipo: 'image' | 'doc' };

export default function Chat() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  
  const { user } = useAuth(); 
  const { id, name, avatar } = useLocalSearchParams<{ id?: string; name?: string; avatar?: string }>();
  
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [enviandoMidia, setEnviandoMidia] = useState(false);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [midiaPendente, setMidiaPendente] = useState<MidiaPendente | null>(null);
  
  const [meuId, setMeuId] = useState<string>('');

  const scrollRef = useRef<ScrollView>(null);
  const recipientId = String(id || '');

  useEffect(() => {
    const garantirUsuario = async () => {
      if (user?.id) {
        setMeuId(user.id);
      } else {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user?.id) {
          setMeuId(data.session.user.id);
        }
      }
    };
    garantirUsuario();
  }, [user]);

  useEffect(() => {
    const load = async () => {
      if (!meuId || !recipientId) return;
      const { data } = await chatService.listMessages(meuId, recipientId);
      if (data) {
        setMessages(data.map((m: any) => ({
          id: m.id, from: m.sender_id === meuId ? 'me' : 'them', text: m.body || '',
          time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          imageUrl: m.image_url
        })));
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 100);
      }
    };
    load();

    if (meuId) {
      const channel = chatService.subscribeToConversation(chatService.buildConversationKey(meuId, recipientId), (msg: any) => {
        setMessages(prev => {
          if (prev.some(p => p.id === msg.id)) return prev;
          return [...prev, { id: msg.id, from: msg.sender_id === meuId ? 'me' : 'them', text: msg.body || '', time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), imageUrl: msg.image_url }];
        });
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
      });
      return () => { channel.unsubscribe(); };
    }
  }, [meuId, recipientId]);

  const abrirMenuAnexo = () => {
    if (Platform.OS === 'ios') {
      // VISUAL NATIVO DA APPLE
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancelar', '📷 Foto da Galeria', '📄 Documento'],
          cancelButtonIndex: 0,
          userInterfaceStyle: 'light', 
        },
        (buttonIndex) => {
          if (buttonIndex === 1) selecionarMidia('image');
          else if (buttonIndex === 2) selecionarMidia('doc');
        }
      );
    } else {
      // VISUAL NATIVO DO ANDROID (Material Design Bottom Sheet)
      setModalVisivel(true);
    }
  };

  const selecionarMidia = async (tipo: 'image' | 'doc') => {
    setModalVisivel(false);
    
    let idConfirmado = meuId;
    if (!idConfirmado) {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.user?.id) {
         idConfirmado = data.session.user.id;
         setMeuId(idConfirmado);
      } else {
         Alert.alert('Erro', 'Sua sessão expirou. Faça login novamente.');
         return;
      }
    }

    setTimeout(async () => {
      try {
        let uri = '', nome = '', mime = '';
        
        if (tipo === 'image') {
          const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5 });
          if (res.canceled) return; 
          uri = res.assets[0].uri; nome = `${Date.now()}.jpg`; mime = 'image/jpeg';
        } else {
          const res = await DocumentPicker.getDocumentAsync({ type: '*/*' });
          if (res.canceled) return;
          uri = res.assets[0].uri; nome = `${Date.now()}-${res.assets[0].name}`; mime = res.assets[0].mimeType || 'application/pdf';
        }

        setMidiaPendente({ uri, nome, mime, tipo });

      } catch (e: any) { 
        Alert.alert('Erro ao selecionar', e.message); 
      }
    }, 150); 
  };

  const enviarMensagem = async () => {
    const textoDigitado = input.trim();
    const temArquivo = midiaPendente !== null;

    if (!textoDigitado && !temArquivo) return;
    
    let idParaEnvio = meuId;
    if (!idParaEnvio) {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.user?.id) {
         idParaEnvio = data.session.user.id;
      } else {
        return;
      }
    }

    setInput('');
    const midiaParaEnviar = midiaPendente;
    setMidiaPendente(null);
    setEnviandoMidia(true);

    try {
      let urlPublicaDoArquivo = '';

      if (midiaParaEnviar) {
        const formData = new FormData();
        formData.append('file', {
          uri: midiaParaEnviar.uri,
          name: midiaParaEnviar.nome,
          type: midiaParaEnviar.mime,
        } as any);

        const { error: uploadError } = await supabase.storage.from('chat_arquivos').upload(midiaParaEnviar.nome, formData);

        if (uploadError) {
          Alert.alert('Erro ao enviar arquivo', uploadError.message);
          setEnviandoMidia(false);
          return; 
        }

        const { data } = supabase.storage.from('chat_arquivos').getPublicUrl(midiaParaEnviar.nome);
        urlPublicaDoArquivo = data.publicUrl;
      }

      await chatService.sendMessage(idParaEnvio, recipientId, textoDigitado, urlPublicaDoArquivo || undefined);

    } catch (e: any) {
      Alert.alert('Erro ao enviar', e.message);
    } finally {
      setEnviandoMidia(false);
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
          {messages.map((m) => {
             const isImage = m.imageUrl && (m.imageUrl.includes('.jpg') || m.imageUrl.includes('.png') || m.imageUrl.includes('.jpeg'));
             return (
              <View key={m.id} style={[styles.bubbleRow, m.from === 'me' ? styles.rowMe : styles.rowThem]}>
                <View style={[styles.bubble, m.from === 'me' ? styles.bubbleMe : styles.bubbleThem]}>
                  {m.imageUrl && (isImage ? <Image source={{ uri: m.imageUrl }} style={styles.chatImage} /> : <Pressable onPress={() => Linking.openURL(m.imageUrl!)}><Text style={styles.docText}>📄 Documento Anexado</Text></Pressable>)}
                  {!!m.text && <Text style={[styles.bubbleText, m.from === 'me' ? styles.textMe : styles.textThem]}>{m.text}</Text>}
                </View>
              </View>
             );
          })}
        </ScrollView>

        {midiaPendente && (
          <View style={styles.previewContainer}>
            <View style={styles.previewBox}>
              {midiaPendente.tipo === 'image' ? (
                <Image source={{ uri: midiaPendente.uri }} style={styles.previewImg} />
              ) : (
                <View style={styles.previewDocIcon}>
                  <MaterialIcons name="insert-drive-file" size={30} color={colors.primary} />
                  <Text style={styles.previewDocText} numberOfLines={1}>{midiaPendente.nome}</Text>
                </View>
              )}
              <Pressable style={styles.previewCloseBtn} onPress={() => setMidiaPendente(null)}>
                <MaterialIcons name="close" size={16} color="#fff" />
              </Pressable>
            </View>
          </View>
        )}

        <View style={styles.inputBar}>
          <Pressable onPress={abrirMenuAnexo} style={styles.attachBtn} disabled={enviandoMidia}>
            <MaterialIcons name="add-circle" size={28} color={colors.secondary} />
          </Pressable>
          
          <TextInput 
            value={input} 
            onChangeText={setInput} 
            style={styles.input} 
            placeholder="Mensagem..." 
            editable={!enviandoMidia}
          />
          <Pressable onPress={enviarMensagem} style={styles.sendBtn} disabled={enviandoMidia}>
            {enviandoMidia ? (
               <ActivityIndicator size="small" color="#fff" />
            ) : (
               <MaterialIcons name="send" size={20} color="#fff" />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* ESTE MENU SÓ APARECE NO ANDROID (Com visual Material Design oficial) */}
      {Platform.OS !== 'ios' && modalVisivel && (
        <View style={styles.absoluteModal}>
          <Pressable style={styles.modalOverlay} onPress={() => setModalVisivel(false)}>
             <View style={styles.modalContentAndroid}>
               {/* A clássica "pílula" cinza de arrastar do Android */}
               <View style={styles.dragHandle} />
               
               <Text style={styles.modalTitleAndroid}>Adicionar</Text>
               
               {/* Usando android_ripple para o efeito de toque nativo de onda */}
               <Pressable android_ripple={{ color: '#E0E0E0' }} style={styles.modalOptionAndroid} onPress={() => selecionarMidia('image')}>
                 <MaterialIcons name="image" size={28} color="#49454F" />
                 <Text style={styles.modalBtnTextAndroid}>Foto da Galeria</Text>
               </Pressable>
               
               <Pressable android_ripple={{ color: '#E0E0E0' }} style={styles.modalOptionAndroid} onPress={() => selecionarMidia('doc')}>
                 <MaterialIcons name="description" size={28} color="#49454F" />
                 <Text style={styles.modalBtnTextAndroid}>Documento</Text>
               </Pressable>
             </View>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { height: 60, flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: colors.primary, marginLeft: 15 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginLeft: 15 },
  scroll: { padding: 16, gap: 8, paddingBottom: 20 },
  bubbleRow: { width: '100%', flexDirection: 'row', marginVertical: 4 },
  rowMe: { justifyContent: 'flex-end' },
  rowThem: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '80%', padding: 14, borderRadius: 20, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  bubbleMe: { backgroundColor: '#0066FF', borderBottomRightRadius: 4 },
  bubbleThem: { backgroundColor: '#fff', borderBottomLeftRadius: 4 },
  chatImage: { width: 200, height: 200, borderRadius: 12, marginBottom: 5 },
  docText: { textDecorationLine: 'underline', color: '#fff', fontWeight: 'bold', paddingVertical: 5 },
  bubbleText: { fontSize: 15 },
  textMe: { color: '#fff' },
  textThem: { color: '#333' },
  
  previewContainer: { backgroundColor: '#fff', padding: 10, borderTopWidth: 1, borderTopColor: '#eee', flexDirection: 'row' },
  previewBox: { position: 'relative', width: 70, height: 70, borderRadius: 10, backgroundColor: '#F5F7FA', overflow: 'hidden', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#ddd' },
  previewImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  previewDocIcon: { alignItems: 'center', justifyContent: 'center', padding: 5 },
  previewDocText: { fontSize: 10, color: '#666', marginTop: 2, textAlign: 'center' },
  previewCloseBtn: { position: 'absolute', top: 2, right: 2, backgroundColor: 'rgba(0,0,0,0.6)', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 15, paddingVertical: 10, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  input: { flex: 1, padding: 12, backgroundColor: '#F5F7FA', borderRadius: 20, fontSize: 15 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#0066FF', alignItems: 'center', justifyContent: 'center' },
  attachBtn: { padding: 5 },
  
  // ESTILOS EXCLUSIVOS DO ANDROID MATERIAL DESIGN 3
  absoluteModal: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, zIndex: 999, elevation: 999 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContentAndroid: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: 40 },
  dragHandle: { width: 32, height: 4, backgroundColor: '#79747E', borderRadius: 2, alignSelf: 'center', marginTop: 16, marginBottom: 16 },
  modalTitleAndroid: { fontSize: 16, fontWeight: '500', color: '#1D1B20', paddingHorizontal: 24, paddingBottom: 16 },
  modalOptionAndroid: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 24 },
  modalBtnTextAndroid: { fontSize: 16, color: '#1D1B20', marginLeft: 16, fontWeight: '400' }
});