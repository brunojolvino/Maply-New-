import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar'; // <-- Import adicionado aqui
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

type IconName = React.ComponentProps<typeof MaterialIcons>['name'];

const INITIAL: { id: string; icon: IconName; title: string; desc: string; value: boolean }[] = [
  { id: 'projects', icon: 'notifications-active', title: 'Novos Projetos', desc: 'Receba alertas quando surgirem novas solicitações de serviço na sua área.', value: true },
  { id: 'messages', icon: 'chat', title: 'Mensagens', desc: 'Alertas em tempo real quando você receber mensagens de clientes no chat.', value: true },
  { id: 'promo', icon: 'local-offer', title: 'Promoções', desc: 'Novidades, ofertas exclusivas e atualizações do sistema.', value: false },
  { id: 'weekly', icon: 'mail', title: 'Resumo Semanal', desc: 'Um relatório completo de suas métricas e desempenho da semana.', value: true },
  { id: 'security', icon: 'security', title: 'Alertas de Segurança', desc: 'Notificações críticas sobre login e integridade da sua conta.', value: true },
];

export default function Notificacoes() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [items, setItems] = useState(INITIAL);
  const toggle = (id: string) => setItems((s) => s.map((it) => (it.id === id ? { ...it, value: !it.value } : it)));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* DEIXA OS ÍCONES DO TELEMÓVEL (BATERIA/HORA) ESCUROS PARA DAR CONTRASTE */}
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Notificações</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <View style={styles.introIcon}>
            <MaterialIcons name="notifications" size={28} color={colors.secondary} />
          </View>
          <Text style={styles.introTitle}>Preferências</Text>
          <Text style={styles.introDesc}>Escolha como você deseja ser alertado sobre as atividades no Maply.</Text>
        </View>

        <View style={styles.card}>
          {items.map((it, idx) => (
            <View key={it.id} style={[styles.row, idx === items.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={styles.rowIcon}>
                <MaterialIcons name={it.icon} size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1, paddingRight: 8 }}>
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

        <View style={styles.tip}>
          <MaterialIcons name="lightbulb" size={20} color={colors.secondary} />
          <Text style={styles.tipText}>
            <Text style={{ fontFamily: fonts.bodyBold }}>Dica de Performance: </Text>
            ative alertas de mensagens para não perder oportunidades de novos clientes.
          </Text>
        </View>

        <Pressable style={styles.saveBtn} onPress={() => router.back()}>
          <MaterialIcons name="save" size={20} color={colors.secondary} />
          <Text style={styles.saveText}>Salvar Preferências</Text>
        </Pressable>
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
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: colors.primary },

  scroll: { padding: 20, paddingBottom: 60 },
  intro: { alignItems: 'center', paddingVertical: 8, marginBottom: 20 },
  introIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.2)' },
  introTitle: { fontFamily: fonts.headline, fontSize: 22, color: colors.primary, marginTop: 12 },
  introDesc: { fontFamily: fonts.body, fontSize: 13, color: colors.onSurfaceVariant, textAlign: 'center', marginTop: 4, paddingHorizontal: 12, lineHeight: 18 },

  card: { backgroundColor: colors.white, borderRadius: 16, ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant },
  rowIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.15)' },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },
  rowDesc: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant, marginTop: 2, lineHeight: 16 },

  tip: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 20, padding: 14, backgroundColor: 'rgba(0, 134, 255,0.12)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(0, 134, 255,0.4)' },
  tipText: { flex: 1, fontFamily: fonts.body, fontSize: 13, color: colors.onSurface, lineHeight: 18 },

  saveBtn: { marginTop: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 9999, backgroundColor: colors.secondaryContainer },
  saveText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.onSecondaryContainer },
});