import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, Platform, KeyboardAvoidingView, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../contexts/AuthContext';
import { fonts } from '../constants/theme';
import { supabase } from '../services/supabaseClient';

const HEADER_BLUE = '#0066FF';
const GREEN = '#10B981';

export default function PedirOrcamento() {
  const { providerId, name } = useLocalSearchParams<{ providerId: string; name: string }>();
  const { user } = useAuth();

  const [descricao, setDescricao] = useState('');
  const [prazo, setPrazo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [isSuccess, setIsSuccess] = useState(false);

  const handleEnviarOrcamento = async () => {
    if (!descricao.trim()) {
      Alert.alert('Atenção', 'Por favor, descreva o que você precisa.');
      return;
    }

    if (!user) {
      Alert.alert('Erro', 'Você precisa estar logado.');
      router.push('/auth/login');
      return;
    }

    setIsSubmitting(true);

    try {
      const servicoSolicitado = prazo ? `${descricao}\n\nPrazo desejado: ${prazo}` : descricao;

      const { data: authData } = await supabase.auth.getUser();
      const activeUser = (authData?.user || user) as any;
      const meta = activeUser?.user_metadata || {};

      let nomeCliente = meta.full_name || meta.name || activeUser?.name || activeUser?.email?.split('@')[0] || 'Cliente';
      let avatarCliente = meta.avatar_url || meta.picture || activeUser?.avatar_url || activeUser?.photo_url || null;

      try {
        const { data: profileData } = await supabase.from('profiles').select('name, full_name, avatar_url').eq('id', activeUser.id).maybeSingle();
        if (profileData) {
          if (profileData.avatar_url) avatarCliente = profileData.avatar_url;
          if (profileData.full_name || profileData.name) nomeCliente = profileData.full_name || profileData.name;
        }
      } catch (e) {
        // Ignora silenciosamente
      }

      // Se a foto continuar vazia, gera o avatar com as iniciais para NUNCA salvar NULL no banco
      if (!avatarCliente || avatarCliente === 'null' || avatarCliente === 'undefined') {
        avatarCliente = `https://ui-avatars.com/api/?name=${encodeURIComponent(nomeCliente)}&background=0066FF&color=fff`;
      }

      // Força a inserção da data (created_at) para garantir que a ordenação funcione
      const { error: orcamentoError } = await supabase.from('orcamentos').insert({
        provider_id: providerId,
        client_id: activeUser.id, 
        client_name: nomeCliente, 
        avatar_url: avatarCliente,
        service_requested: servicoSolicitado,
        status: 'pendente',
        created_at: new Date().toISOString() 
      });

      if (orcamentoError) throw orcamentoError;

      const textoMensagem = `📢 NOVO PEDIDO DE ORÇAMENTO\n\nO que eu preciso:\n${descricao}\n\nPrazo desejado:\n${prazo || 'Não informado'}`;
      const { error: chatError } = await supabase.from('messages').insert({
        sender_id: activeUser.id,
        receiver_id: providerId,
        content: textoMensagem 
      });

      if (chatError) console.log('Erro ao enviar mensagem automática', chatError);

      setIsSuccess(true);

    } catch (err) {
      console.error(err);
      Alert.alert('Erro', 'Ocorreu um erro inesperado. Verifique a conexão.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <SafeAreaView style={styles.successContainer}>
        <StatusBar style="dark" />
        <View style={styles.successContent}>
          <View style={styles.successIconOuter}>
            <View style={styles.successIconInner}>
              <Ionicons name="checkmark" size={60} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.successTitle}>Pedido Enviado!</Text>
          <Text style={styles.successSub}>
            Sua solicitação foi encaminhada com sucesso para <Text style={{ fontFamily: fonts.bodyBold }}>{name || 'o profissional'}</Text>. 
            Você será notificado assim que ele enviar uma proposta de valor.
          </Text>
        </View>

        <View style={styles.successFooter}>
          <Pressable style={styles.successBtn} onPress={() => router.back()}>
            <Text style={styles.successBtnText}>Voltar ao Perfil</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
          <MaterialIcons name="arrow-back-ios" size={20} color="#1A1A1A" />
        </Pressable>
        <Text style={styles.headerTitle}>Pedir Orçamento</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.providerCard}>
            <View style={styles.providerIconBg}>
              <Ionicons name="document-text" size={24} color={HEADER_BLUE} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.providerLabel}>Enviando pedido para:</Text>
              <Text style={styles.providerName} numberOfLines={1}>{name || 'Profissional'}</Text>
            </View>
          </View>

          <Text style={styles.introText}>
            Detalhe o máximo possível o que você precisa. Quanto mais informações, mais fácil será para o profissional passar um valor exato.
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>O que você precisa? <Text style={styles.requiredAsterisk}>*</Text></Text>
            <TextInput
              style={styles.textArea}
              placeholder="Ex: Preciso que instale 2 prateleiras..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              value={descricao}
              onChangeText={setDescricao}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Para quando você precisa? (Opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: O quanto antes, Semana que vem..."
              placeholderTextColor="#9CA3AF"
              value={prazo}
              onChangeText={setPrazo}
            />
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <Pressable 
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]} 
          onPress={handleEnviarOrcamento}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitBtnText}>Enviar Pedido</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8 },
  default: { elevation: 2 },
});

const successShadow = Platform.select({
  ios: { shadowColor: GREEN, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
  default: { elevation: 10 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#F8F9FE' },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', ...ultraShadow },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  providerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, marginBottom: 24, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow },
  providerIconBg: { width: 48, height: 48, borderRadius: 12, backgroundColor: 'rgba(0, 102, 255, 0.08)', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  providerLabel: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginBottom: 2 },
  providerName: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#1A1A1A' },
  introText: { fontFamily: fonts.body, fontSize: 14, color: '#4B5563', lineHeight: 22, marginBottom: 24 },
  inputGroup: { marginBottom: 20 },
  inputLabel: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A', marginBottom: 8 },
  requiredAsterisk: { color: '#EF4444' },
  textArea: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 16, padding: 16, fontFamily: fonts.body, fontSize: 15, color: '#1A1A1A', minHeight: 140 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 16, paddingHorizontal: 16, height: 54, fontFamily: fonts.body, fontSize: 15, color: '#1A1A1A' },
  footer: { paddingHorizontal: 20, paddingVertical: Platform.OS === 'ios' ? 24 : 16, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  submitBtn: { backgroundColor: HEADER_BLUE, height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  submitBtnDisabled: { backgroundColor: '#9CA3AF' },
  submitBtnText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#FFFFFF' },

  successContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  successContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  successIconOuter: { width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(16, 185, 129, 0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 32 },
  successIconInner: { width: 100, height: 100, borderRadius: 50, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center', ...successShadow },
  successTitle: { fontFamily: fonts.headline, fontSize: 28, color: '#1A1A1A', marginBottom: 16, textAlign: 'center' },
  successSub: { fontFamily: fonts.body, fontSize: 16, color: '#6B7280', textAlign: 'center', lineHeight: 24 },
  successFooter: { paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 24, paddingTop: 20 },
  successBtn: { backgroundColor: '#F3F4F6', height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  successBtnText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#4B5563' },
});