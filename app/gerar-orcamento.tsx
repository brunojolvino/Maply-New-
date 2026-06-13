import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, Dimensions, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons, FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme'; 

const HEADER_BLUE = '#0066FF';
const GREEN = '#10B981';
const WHATSAPP_GREEN = '#25D366';
const DARK_BLUE = '#1E293B';

export default function GerarOrcamento() {
  const [cliente, setCliente] = useState('Mariana Souza');
  const [servico, setServico] = useState('');
  const [valor, setValor] = useState('');
  const [validade, setValidade] = useState('15 dias');
  const [observacoes, setObservacoes] = useState('');

  const handleEnviarWhatsApp = () => {
    alert('Redirecionando para o WhatsApp com o PDF gerado...');
    router.back();
  };

  const handleEnviarChat = () => {
    alert('Orçamento enviado no chat da Maply!');
    router.back();
  };

  return (
    // FIX AQUI: A View principal segura a cor branca de fundo para o teclado
    <View style={styles.rootContainer}>
      <StatusBar style="light" />
      
      {/* SafeAreaView agora só afeta a cor do topo (azul) */}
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
            {/* INPUT CLIENTE */}
            <View style={styles.immersiveInputRow}>
              <View style={styles.inputIconWrap}><MaterialIcons name="person" size={20} color={HEADER_BLUE} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Cliente</Text>
                <TextInput value={cliente} editable={false} style={[styles.textInput, { color: '#9CA3AF' }]} />
              </View>
            </View>

            {/* INPUT SERVIÇO */}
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
               {/* VALOR */}
              <View style={[styles.immersiveInputRow, { flex: 1, marginRight: 10 }]}>
                <View style={[styles.inputIconWrap, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}><MaterialIcons name="attach-money" size={20} color={GREEN} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Preço (R$)</Text>
                  <TextInput 
                    placeholder="0,00" 
                    keyboardType="numeric"
                    value={valor} 
                    onChangeText={setValor} 
                    style={styles.textInput} 
                  />
                </View>
              </View>

              {/* VALIDADE */}
              <View style={[styles.immersiveInputRow, { flex: 1 }]}>
                <View style={[styles.inputIconWrap, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}><MaterialIcons name="timer" size={20} color="#F59E0B" /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Validade</Text>
                  <TextInput 
                    value={validade} 
                    onChangeText={setValidade} 
                    style={styles.textInput} 
                  />
                </View>
              </View>
            </View>

            {/* OBSERVAÇÕES */}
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

          {/* PREVIEW DO ORÇAMENTO (DESIGN DE DOCUMENTO OFICIAL) */}
          <Text style={styles.sectionLabel}>Visualização da Proposta</Text>
          <View style={styles.previewCard}>
             
             {/* CABEÇALHO DO DOCUMENTO */}
             <View style={styles.previewHeader}>
                <View style={styles.previewBrandRow}>
                  <Ionicons name="shield-checkmark" size={16} color="#FFF" />
                  <Text style={styles.previewHeaderText}>ORÇAMENTO OFICIAL</Text>
                </View>
                <Text style={styles.previewProName}>Zenit Massoterapia</Text>
             </View>
             
             {/* CORPO DO DOCUMENTO */}
             <View style={styles.previewBody}>
                <Text style={styles.previewLabel}>Proposta para:</Text>
                <Text style={styles.previewClientName}>{cliente}</Text>
                
                <View style={styles.previewDivider} />
                
                <Text style={styles.previewLabel}>Serviço / Produto:</Text>
                <Text style={styles.previewService}>{servico || 'Nenhum serviço descrito'}</Text>
                
                {observacoes ? (
                  <Text style={styles.previewObs} numberOfLines={2}>Obs: {observacoes}</Text>
                ) : null}
             </View>

             {/* LINHA TRACEJADA DE "RECIBO" */}
             <View style={styles.dashedLineContainer}>
                <View style={styles.dashedCutoutLeft} />
                <View style={styles.dashedLine} />
                <View style={styles.dashedCutoutRight} />
             </View>

             {/* TOTAL E ASSINATURA MAPLY */}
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

          {/* BOTÕES DE AÇÃO DUPLA */}
          <View style={styles.actionButtonsContainer}>
            <Pressable style={styles.btnWhatsapp} onPress={handleEnviarWhatsApp}>
              <FontAwesome name="whatsapp" size={22} color="#FFF" />
              <Text style={styles.btnWhatsappText}>Enviar pelo WhatsApp</Text>
            </Pressable>

            <Pressable style={styles.btnInApp} onPress={handleEnviarChat}>
              <Ionicons name="chatbubbles-outline" size={20} color={HEADER_BLUE} />
              <Text style={styles.btnInAppText}>Enviar no Chat do App</Text>
            </Pressable>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16 },
  default: { elevation: 4 },
});

const styles = StyleSheet.create({
  // LAYOUT FIX PARA O AZUL NÃO VAZAR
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

  // ESTILO DO PREVIEW PREMIUM ("DOCUMENTO REAL")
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

  // LINHA TRACEJADA DE RECIBO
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

  // BOTÕES DE AÇÃO
  actionButtonsContainer: { gap: 12 },
  btnWhatsapp: { backgroundColor: WHATSAPP_GREEN, height: 56, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, ...ultraShadow },
  btnWhatsappText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#FFFFFF' },
  
  btnInApp: { backgroundColor: '#FFFFFF', height: 56, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 1, borderColor: HEADER_BLUE },
  btnInAppText: { fontFamily: fonts.bodyBold, fontSize: 15, color: HEADER_BLUE },
});