import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar'; // <-- Import adicionado aqui
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

type IconName = React.ComponentProps<typeof MaterialIcons>['name'];

function Row({ icon, label, value, sub }: { icon: IconName; label: string; value: string; sub?: string }) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}><MaterialIcons name={icon} size={20} color={colors.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
    </View>
  );
}

export default function AgendamentoConfirmado() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const goHome = () => router.dismissTo('/tabs');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* DEIXA OS ÍCONES DO CELULAR (BATERIA/HORA) ESCUROS PARA DAR CONTRASTE */}
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={goHome} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </Pressable>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.successWrap}>
          <View style={styles.successCircle}>
            <MaterialIcons name="check-circle" size={72} color={colors.secondary} />
          </View>
          <Text style={styles.title}>Agendamento Confirmado</Text>
          <Text style={styles.subtitle}>Seu horário foi reservado com sucesso. Você receberá um lembrete antes do atendimento.</Text>
        </View>

        <View style={styles.card}>
          <Row icon="check-circle" label="Serviço" value="Massagem Terapêutica" sub="Lumina Wellness Center" />
          <View style={styles.divider} />
          <Row icon="calendar-today" label="Data e Hora" value="15 de Outubro, 2023" sub="14:30 - 15:30" />
          <View style={styles.divider} />
          <Row icon="location-on" label="Localização" value="Av. Paulista, 1200" sub="Bela Vista, São Paulo" />
        </View>

        <Pressable style={styles.primaryBtn} onPress={() => router.replace('/tabs/agenda')}>
          <MaterialIcons name="event-note" size={20} color={colors.secondary} />
          <Text style={styles.primaryBtnText}>Ver Meus Agendamentos</Text>
        </Pressable>

        <Pressable style={styles.secondaryBtn} onPress={goHome}>
          <MaterialIcons name="home" size={20} color={colors.primary} />
          <Text style={styles.secondaryBtnText}>Voltar para Home</Text>
        </Pressable>

        <Pressable style={styles.ghostBtn}>
          <Text style={styles.ghostText}>Fale conosco</Text>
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
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },

  scroll: { padding: 20, paddingBottom: 60 },
  successWrap: { alignItems: 'center', paddingVertical: 12 },
  successCircle: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.18)' },
  title: { fontFamily: fonts.headline, fontSize: 24, color: colors.primary, marginTop: 20, textAlign: 'center' },
  subtitle: { fontFamily: fonts.body, fontSize: 13, color: colors.onSurfaceVariant, marginTop: 8, textAlign: 'center', paddingHorizontal: 16, lineHeight: 18 },

  card: { marginTop: 28, padding: 6, backgroundColor: colors.white, borderRadius: 16, ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  rowIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.18)' },
  rowLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.onSurfaceVariant, letterSpacing: 0.4, textTransform: 'uppercase' },
  rowValue: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.primary, marginTop: 2 },
  rowSub: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant, marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.outlineVariant, marginHorizontal: 14 },

  primaryBtn: { marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 9999, backgroundColor: colors.secondaryContainer },
  primaryBtnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.onSecondaryContainer },
  secondaryBtn: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 9999, borderWidth: 1, borderColor: colors.outlineVariant, backgroundColor: colors.white },
  secondaryBtnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.primary },
  ghostBtn: { marginTop: 18, alignItems: 'center', paddingVertical: 8 },
  ghostText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.onTertiaryContainer, textDecorationLine: 'underline' },
});