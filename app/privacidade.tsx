import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, Platform, LayoutAnimation, UIManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar'; // <-- Import adicionado aqui
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TOGGLES_INIT = [
  { id: 'analytics', title: 'Compartilhamento de Dados Analíticos', desc: 'Ajude-nos a melhorar o Maply enviando dados anônimos sobre o uso do aplicativo.', value: true },
  { id: 'ads', title: 'Anúncios Personalizados', desc: 'Receba ofertas e recomendações de serviços baseadas no seu perfil de interesse.', value: false },
  { id: 'location', title: 'Histórico de Localização', desc: 'Permite que o app salve os locais onde você encontrou prestadores para facilitar buscas futuras.', value: true },
];

const ACCORDION = [
  { id: 'coleta', title: 'Coleta de Dados', body: 'Coletamos apenas informações essenciais para o funcionamento do Maply: nome, e-mail, telefone, localização aproximada e histórico de buscas. Você pode revisar ou ajustar isso a qualquer momento.' },
  { id: 'uso', title: 'Uso de Informações', body: 'Suas informações são utilizadas para personalizar recomendações, conectar você a prestadores próximos e melhorar a qualidade do serviço. Nunca vendemos seus dados.' },
  { id: 'terceiros', title: 'Compartilhamento com Terceiros', body: 'Compartilhamos dados estritamente necessários com parceiros de pagamento e prestadores contratados por você, sempre sob acordos de confidencialidade.' },
];

export default function Privacidade() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [items, setItems] = useState(TOGGLES_INIT);
  const [openId, setOpenId] = useState<string | null>('coleta');

  const toggle = (id: string) => setItems((s) => s.map((it) => (it.id === id ? { ...it, value: !it.value } : it)));
  const toggleAcc = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenId((cur) => (cur === id ? null : id));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* DEIXA OS ÍCONES DO TELEMÓVEL (BATERIA/HORA) ESCUROS PARA DAR CONTRASTE */}
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Maply</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Privacidade e Transparência</Text>
        <Text style={styles.subtitle}>Gerencie como seus dados são utilizados e entenda nossos compromissos com sua segurança.</Text>

        <View style={styles.sectionHeader}>
          <MaterialIcons name="security" size={20} color={colors.primary} />
          <Text style={styles.sectionTitle}>Preferências de Dados</Text>
        </View>

        <View style={styles.card}>
          {items.map((it, idx) => (
            <View key={it.id} style={[styles.row, idx === items.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.rowTitle}>{it.title}</Text>
                <Text style={styles.rowDesc}>{it.desc}</Text>
              </View>
              <Switch
                value={it.value}
                onValueChange={() => toggle(it.id)}
                trackColor={{ false: colors.outlineVariant, true: colors.secondaryContainer }}
                thumbColor={Platform.OS === 'android' ? (it.value ? colors.secondary : '#f4f4f4') : undefined}
              />
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <MaterialIcons name="description" size={20} color={colors.primary} />
          <Text style={styles.sectionTitle}>Políticas e Transparência</Text>
        </View>

        <View style={styles.card}>
          {ACCORDION.map((a, idx) => {
            const open = openId === a.id;
            return (
              <View key={a.id} style={[styles.accItem, idx === ACCORDION.length - 1 && { borderBottomWidth: 0 }]}>
                <Pressable onPress={() => toggleAcc(a.id)} style={styles.accHeader}>
                  <Text style={styles.accTitle}>{a.title}</Text>
                  <MaterialIcons name={open ? 'expand-less' : 'expand-more'} size={22} color={colors.onSurfaceVariant} />
                </Pressable>
                {open ? <Text style={styles.accBody}>{a.body}</Text> : null}
              </View>
            );
          })}
        </View>

        <View style={[styles.actionCard, { marginTop: 24 }]}>
          <View style={styles.actionIcon}><MaterialIcons name="download" size={22} color={colors.primary} /></View>
          <Text style={styles.actionTitle}>Exportar Meus Dados</Text>
          <Text style={styles.actionDesc}>Solicite um arquivo com todas as suas informações armazenadas no Maply. O processamento pode levar até 24h.</Text>
          <Pressable style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Solicitar Exportação</Text>
          </Pressable>
        </View>

        <View style={[styles.actionCard, styles.dangerCard]}>
          <View style={[styles.actionIcon, { backgroundColor: '#ffdad6' }]}><MaterialIcons name="person-remove" size={22} color={colors.error} /></View>
          <Text style={[styles.actionTitle, { color: colors.error }]}>Excluir Conta</Text>
          <Text style={styles.actionDesc}>Esta ação é permanente e removerá todo o seu histórico de serviços e avaliações da plataforma.</Text>
          <Pressable style={styles.dangerBtn}>
            <Text style={styles.dangerBtnText}>Excluir Definitivamente</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const shadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  default: { elevation: 2 },
}) as object;

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant, backgroundColor: colors.surface },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: fonts.headline, fontSize: 22, color: colors.primary },

  scroll: { padding: 20, paddingBottom: 60 },
  title: { fontFamily: fonts.headline, fontSize: 26, color: colors.primary },
  subtitle: { fontFamily: fonts.body, fontSize: 13, color: colors.onSurfaceVariant, marginTop: 6, lineHeight: 18 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, marginBottom: 12, paddingHorizontal: 4 },
  sectionTitle: { fontFamily: fonts.headline, fontSize: 16, color: colors.primary },

  card: { backgroundColor: colors.white, borderRadius: 14, ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },
  rowDesc: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant, marginTop: 4, lineHeight: 16 },

  accItem: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant },
  accHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  accTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },
  accBody: { fontFamily: fonts.body, fontSize: 13, color: colors.onSurfaceVariant, paddingHorizontal: 14, paddingBottom: 14, lineHeight: 18 },

  actionCard: { padding: 16, backgroundColor: colors.white, borderRadius: 14, marginBottom: 12, ...shadow },
  actionIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.18)', marginBottom: 10 },
  actionTitle: { fontFamily: fonts.headline, fontSize: 16, color: colors.primary },
  actionDesc: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant, marginTop: 4, lineHeight: 16, marginBottom: 12 },
  primaryBtn: { alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 9999, backgroundColor: colors.secondaryContainer },
  primaryBtnText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.onSecondaryContainer },

  dangerCard: { borderWidth: 1, borderColor: '#ffdad6', backgroundColor: '#fff5f4' },
  dangerBtn: { alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 9999, backgroundColor: colors.error },
  dangerBtnText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.white },
});