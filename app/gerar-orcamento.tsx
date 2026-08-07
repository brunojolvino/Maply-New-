import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, Dimensions, KeyboardAvoidingView, ActivityIndicator, Alert, Linking, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons, FontAwesome } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { fonts } from '../constants/theme'; 
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { providerService } from '../services/providerService';

const HEADER_BLUE = '#0066FF';
const GREEN = '#10B981';
const WHATSAPP_GREEN = '#25D366';
const DARK_BLUE = '#1E293B';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function GerarOrcamento() {
  const { user } = useAuth();
  
  // Puxa os dados exatos que a tela de solicitações está enviando
  const { requestId, clientId, clientName } = useLocalSearchParams<{
    requestId?: string;
    clientId?: string;
    clientName?: string;
  }>();

  // O nome do cliente já inicia preenchido automaticamente
  const [cliente, setCliente] = useState(clientName || '');
  const [telefoneCliente, setTelefoneCliente] = useState('');
  const [servico, setServico] = useState('');
  const [valor, setValor] = useState('');
  const [validade, setValidade] = useState('15 dias');
  const [observacoes, setObservacoes] = useState('');
  
  const [providerName, setProviderName] = useState('Profissional Maply');
  const [enviando, setEnviando] = useState(false);

  // Controle das Gavetas (Modais)
  const [modalValidadeVisivel, setModalValidadeVisivel] = useState(false);
  const [modalEnvioVisivel, setModalEnvioVisivel] = useState(false);

  useEffect(() => {
    const carregarDados = async () => {
      if (!user?.id) return;
      
      // Carrega o nome do Profissional
      const { data } = await providerService.getProviderByUserId(user.id);
      if (data?.business_name) {
        setProviderName(data.business_name);
      }

      // Tenta buscar o telefone do cliente para o WhatsApp direto
      if (clientId) {
        try {
          const { data: clientData } = await supabase
            .from('profiles')
            .select('phone, whatsapp')
            .eq('id', clientId)
            .maybeSingle();
            
          if (clientData) {
            setTelefoneCliente(clientData.whatsapp || clientData.phone || '');
          }
        } catch (error) {
          // Ignora silenciosamente
        }
      }
    };
    carregarDados();
  }, [user?.id, clientId]);

  // MÁSCARA AUTOMÁTICA DE MOEDA (Visão do Usuário)
  const handleValorChange = (texto: string) => {
    const apenasNumeros = texto.replace(/\D/g, '');
    if (!apenasNumeros) {
      setValor('');
      return;
    }
    const valorDecimal = parseInt(apenasNumeros, 10) / 100;
    const formatado = valorDecimal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    setValor(formatado);
  };

  // 🚀 GERAR ORÇAMENTO E SALVAR COMO CONFIRMADO NO BANCO
  const handleGerarOrcamento = async () => {
    if (!cliente || !valor || !servico) {
      Alert.alert("Atenção", "Preencha o nome, serviço e valor para gerar o orçamento.");
      return;
    }

    setEnviando(true);

    try {
      const valorParaBanco = valor.replace(/\./g, '').replace(',', '.');

      if (requestId) {
        const { error } = await supabase
          .from('orcamentos') 
          .update({ 
            status: 'confirmado', 
            offered_price: valorParaBanco 
          })
          .eq('id', requestId);

        if (error) throw error;
      }

      setModalEnvioVisivel(true);

    } catch (error) {
      console.error("Erro ao gerar orçamento:", error);
      Alert.alert("Erro", "Não foi possível registrar o orçamento. Verifique se liberou a permissão no Supabase.");
    } finally {
      setEnviando(false);
    }
  };

  // 🚀 ENVIAR PELO WHATSAPP (CORRIGIDO PARA LINK UNIVERSAL SEGURO)
  const handleEnviarWhatsApp = async () => {
    const mensagem = `*ORÇAMENTO OFICIAL - ${providerName}*\n\n*Cliente:* ${cliente}\n*Serviço:* ${servico}\n*Valor Total:* R$ ${valor}\n*Validade:* ${validade}${observacoes ? `\n*Obs:* ${observacoes}` : ''}\n\n_Emitido via aplicativo Maply_`;
    
    const phoneStr = telefoneCliente ? telefoneCliente.replace(/\D/g, '') : '';
    
    // Fallback universal do WhatsApp (Abre pelo navegador e evita erro de "app não instalado")
    const urlWeb = `https://wa.me/${phoneStr}?text=${encodeURIComponent(mensagem)}`;
    const urlApp = `whatsapp://send?phone=${phoneStr}&text=${encodeURIComponent(mensagem)}`;

    setModalEnvioVisivel(false);

    try {
      const canOpen = await Linking.canOpenURL(urlApp);
      if (canOpen) {
        await Linking.openURL(urlApp);
      } else {
        await Linking.openURL(urlWeb);
      }
    } catch (error) {
      // Se a checagem falhar, força o link universal
      await Linking.openURL(urlWeb).catch(() => {});
    }

    // Força o aplicativo a voltar para a tela de pedidos, fechando a janela de gerar
    setTimeout(() => {
      router.back();
    }, 500);
  };

  const listaDeDias = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <View style={styles.rootContainer}>
      <StatusBar style="light" />
      
      <SafeAreaView edges={['top']} style={styles.safeHeaderArea}>
        <View style={styles.fixedHeader}>
          <View style={styles.customHeaderRow}>
            <View style={styles.headerSide}>
              <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
                <MaterialIcons name="close" size={26} color="#FFF" />
              </Pressable>
            </View>
            <Text style={styles.headerTitle}>Novo Orçamento</Text>
            <View style={styles.headerSide} />
          </View>
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={styles.keyboardAvoidingViewStyle}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          
          <Text style={styles.sectionLabel}>Dados do Orçamento</Text>
          
          <View style={styles.formCard}>
            <View style={styles.immersiveInputRow}>
              <View style={styles.inputIconWrap}><MaterialIcons name="person" size={20} color={HEADER_BLUE} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Cliente</Text>
                <TextInput 
                  value={cliente} 
                  onChangeText={setCliente}
                  editable={!clientName} 
                  placeholder="Nome do cliente"
                  style={[styles.textInput, clientName ? { color: '#9CA3AF' } : {}]} 
                />
              </View>
            </View>

            <View style={styles.immersiveInputRow}>
              <View style={styles.inputIconWrap}><MaterialIcons name="work" size={20} color={HEADER_BLUE} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Descrição do Serviço</Text>
                <TextInput 
                  placeholder="Ex: Massagem Terapêutica + Óleos" 
                  value={servico} 
                  onChangeText={setServico} 
                  style={styles.textInput} 
                />
              </View>
            </View>

            <View style={styles.rowInputs}>
              <View style={[styles.immersiveInputRow, { flex: 1, marginRight: 10 }]}>
                <View style={[styles.inputIconWrap, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}><MaterialIcons name="attach-money" size={20} color={GREEN} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Preço (R$)</Text>
                  <TextInput 
                    placeholder="0,00" 
                    keyboardType="numeric"
                    value={valor} 
                    onChangeText={handleValorChange} 
                    style={styles.textInput} 
                  />
                </View>
              </View>

              <Pressable 
                style={[styles.immersiveInputRow, { flex: 1 }]}
                onPress={() => setModalValidadeVisivel(true)}
              >
                <View style={[styles.inputIconWrap, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}><MaterialIcons name="timer" size={20} color="#F59E0B" /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Validade</Text>
                  <TextInput 
                    value={validade} 
                    editable={false}
                    pointerEvents="none"
                    style={[styles.textInput, { color: '#1A1A1A' }]} 
                  />
                </View>
              </Pressable>
            </View>

            <View style={styles.immersiveInputBlock}>
              <Text style={styles.inputLabel}>Informações Adicionais (Incluso no PDF)</Text>
              <TextInput 
                placeholder="Descreva o que está incluso, materiais, prazos..." 
                multiline 
                numberOfLines={3}
                value={observacoes}
                onChangeText={setObservacoes}
                textAlignVertical="top"
                style={styles.textArea} 
              />
            </View>
          </View>

          <Text style={styles.sectionLabel}>Visualização da Proposta</Text>
          <View style={styles.previewCard}>
             <View style={styles.previewHeader}>
                <View style={styles.previewBrandRow}>
                  <Ionicons name="shield-checkmark" size={16} color="#FFF" />
                  <Text style={styles.previewHeaderText}>ORÇAMENTO OFICIAL</Text>
                </View>
                <Text style={styles.previewProName}>{providerName}</Text>
             </View>
             
             <View style={styles.previewBody}>
                <Text style={styles.previewLabel}>Proposta para:</Text>
                <Text style={styles.previewClientName}>{cliente || 'Nome não informado'}</Text>
                
                <View style={styles.previewDivider} />
                
                <Text style={styles.previewLabel}>Serviço / Produto:</Text>
                <Text style={styles.previewService}>{servico || 'Nenhum serviço descrito'}</Text>
                
                {observacoes ? (
                  <Text style={styles.previewObs} numberOfLines={2}>Obs: {observacoes}</Text>
                ) : null}
             </View>

             <View style={styles.dashedLineContainer}>
                <View style={styles.dashedCutoutLeft} />
                <View style={styles.dashedLine} />
                <View style={styles.dashedCutoutRight} />
             </View>

             <View style={styles.previewFooter}>
                <View style={styles.previewValueRow}>
                   <View>
                     <Text style={styles.previewTotalLabel}>Valor Total</Text>
                     <Text style={styles.previewValid}>Válido por {validade}</Text>
                   </View>
                   <Text style={styles.previewTotalValue}>R$ {valor || '0,00'}</Text>
                </View>

                <View style={styles.maplySignature}>
                  <MaterialIcons name="verified" size={12} color="#9CA3AF" />
                  <Text style={styles.maplySignatureText}>Emitido via Maply - Garantia de Profissionalismo</Text>
                </View>
             </View>
          </View>

          {/* BOTÃO ÚNICO DE GERAR ORÇAMENTO */}
          <Pressable 
            style={[styles.btnGerar, enviando && { opacity: 0.7 }]} 
            onPress={handleGerarOrcamento}
            disabled={enviando}
          >
            {enviando ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Ionicons name="document-text" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.btnGerarText}>Gerar Orçamento</Text>
              </>
            )}
          </Pressable>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* MODAL DE VALIDADE DOS DIAS */}
      <Modal visible={modalValidadeVisivel} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Validade do Orçamento</Text>
              <Pressable onPress={() => setModalValidadeVisivel(false)} hitSlop={10}>
                <MaterialIcons name="close" size={24} color="#6B7280" />
              </Pressable>
            </View>
            <FlatList
              data={listaDeDias}
              keyExtractor={(item) => item.toString()}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const textoDia = item === 1 ? '1 dia' : `${item} dias`;
                const selecionado = validade === textoDia;
                return (
                  <Pressable 
                    style={[styles.modalItem, selecionado && styles.modalItemSelecionado]} 
                    onPress={() => {
                      setValidade(textoDia);
                      setModalValidadeVisivel(false);
                    }}
                  >
                    <Text style={[styles.modalItemText, selecionado && styles.modalItemTextSelecionado]}>{textoDia}</Text>
                    {selecionado && <MaterialIcons name="check" size={20} color={HEADER_BLUE} />}
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* GAVETA (BOTTOM SHEET) PARA ENVIAR VIA WHATSAPP */}
      <Modal visible={modalEnvioVisivel} transparent={true} animationType="slide" onRequestClose={() => setModalEnvioVisivel(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setModalEnvioVisivel(false)}>
          <Pressable style={styles.sheetContainer} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHandle} />
            
            <View style={styles.sheetSuccessIcon}>
              <Ionicons name="checkmark-circle" size={48} color={GREEN} />
            </View>
            <Text style={styles.sheetTitle}>Orçamento Confirmado!</Text>
            <Text style={styles.sheetSub}>O pedido já foi salvo no sistema. Clique abaixo para encaminhar os dados para o cliente.</Text>

            <Pressable style={styles.btnWhatsapp} onPress={handleEnviarWhatsApp}>
              <FontAwesome name="whatsapp" size={22} color="#FFF" />
              <Text style={styles.btnWhatsappText}>Abrir WhatsApp do Cliente</Text>
            </Pressable>

            <Pressable style={styles.sheetCancelBtn} onPress={() => { setModalEnvioVisivel(false); router.back(); }}>
              <Text style={styles.sheetCancelText}>Voltar para Pedidos</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

    </View>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16 },
  default: { elevation: 4 },
});

const styles = StyleSheet.create({
  rootContainer: { flex: 1, backgroundColor: '#F8F9FE' },
  safeHeaderArea: { backgroundColor: HEADER_BLUE },
  keyboardAvoidingViewStyle: { flex: 1, backgroundColor: '#F8F9FE' },

  fixedHeader: { backgroundColor: HEADER_BLUE, paddingBottom: 12, paddingTop: Platform.OS === 'ios' ? 10 : 16 },
  customHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 44 },
  headerSide: { width: 40, alignItems: 'flex-start' },
  backBtn: { padding: 4, marginLeft: -4 },
  headerTitle: { flex: 1, fontFamily: fonts.headline, fontSize: 18, color: '#FFFFFF', textAlign: 'center' },

  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60, backgroundColor: '#F8F9FE' },
  sectionLabel: { fontFamily: fonts.headline, fontSize: 13, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16, marginTop: 10 },

  formCard: { marginBottom: 24 },
  immersiveInputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow },
  inputIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0, 102, 255, 0.06)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  inputLabel: { fontFamily: fonts.body, fontSize: 10, color: '#9CA3AF', textTransform: 'uppercase' },
  textInput: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A', marginTop: 2, padding: 0 },
  rowInputs: { flexDirection: 'row', justifyContent: 'space-between' },
  immersiveInputBlock: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow },
  textArea: { minHeight: 80, fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A', marginTop: 8, padding: 0 },

  previewCard: { backgroundColor: '#FFFFFF', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow, marginBottom: 32 },
  previewHeader: { backgroundColor: DARK_BLUE, padding: 20, alignItems: 'center' },
  previewBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  previewHeaderText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#FFFFFF', letterSpacing: 1 },
  previewProName: { fontFamily: fonts.headline, fontSize: 20, color: '#FFFFFF' },
  previewBody: { padding: 20 },
  previewLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 4 },
  previewClientName: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A' },
  previewDivider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 16 },
  previewService: { fontFamily: fonts.body, fontSize: 15, color: '#4B5563', lineHeight: 22 },
  previewObs: { fontFamily: fonts.body, fontSize: 12, color: '#9CA3AF', fontStyle: 'italic', marginTop: 12 },

  dashedLineContainer: { position: 'relative', height: 20, justifyContent: 'center', overflow: 'hidden' },
  dashedLine: { height: 1, borderWidth: 1, borderColor: '#E5E7EB', borderStyle: 'dashed', marginHorizontal: 10 },
  dashedCutoutLeft: { position: 'absolute', left: -10, top: 0, width: 20, height: 20, borderRadius: 10, backgroundColor: '#F8F9FE', borderWidth: 1, borderColor: '#E5E7EB' },
  dashedCutoutRight: { position: 'absolute', right: -10, top: 0, width: 20, height: 20, borderRadius: 10, backgroundColor: '#F8F9FE', borderWidth: 1, borderColor: '#E5E7EB' },

  previewFooter: { padding: 20, backgroundColor: '#FAFAFA' },
  previewValueRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  previewTotalLabel: { fontFamily: fonts.headline, fontSize: 14, color: '#1A1A1A' },
  previewValid: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  previewTotalValue: { fontFamily: fonts.headline, fontSize: 24, color: GREEN },
  maplySignature: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  maplySignatureText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#9CA3AF' },

  btnGerar: { backgroundColor: HEADER_BLUE, height: 56, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', ...ultraShadow },
  btnGerarText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#FFFFFF' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: Dimensions.get('window').height * 0.6, paddingBottom: Platform.OS === 'ios' ? 30 : 10 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  modalTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A' },
  modalItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
  modalItemSelecionado: { backgroundColor: 'rgba(0, 102, 255, 0.05)' },
  modalItemText: { fontFamily: fonts.body, fontSize: 15, color: '#4B5563' },
  modalItemTextSelecionado: { fontFamily: fonts.bodyBold, color: HEADER_BLUE },

  sheetContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, ...ultraShadow },
  sheetHandle: { width: 44, height: 5, backgroundColor: '#E5E7EB', borderRadius: 3, alignSelf: 'center', marginBottom: 20 },
  sheetSuccessIcon: { alignItems: 'center', marginBottom: 12 },
  sheetTitle: { fontFamily: fonts.headline, fontSize: 22, color: '#1A1A1A', textAlign: 'center', marginBottom: 8 },
  sheetSub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center', marginBottom: 24, paddingHorizontal: 10 },
  
  btnWhatsapp: { backgroundColor: WHATSAPP_GREEN, height: 54, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 },
  btnWhatsappText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#FFFFFF' },
  sheetCancelBtn: { marginTop: 16, paddingVertical: 12, alignItems: 'center' },
  sheetCancelText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#9CA3AF' },
});