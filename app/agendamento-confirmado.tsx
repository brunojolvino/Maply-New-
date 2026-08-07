import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { supabase } from '../services/supabaseClient';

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
  
  // 🚀 Pega o ID do agendamento recém-criado
  const { appointmentId } = useLocalSearchParams<{ appointmentId?: string }>();
  
  const [loading, setLoading] = useState(true);
  const [resumo, setResumo] = useState<any>(null);

  useEffect(() => {
    const buscarResumo = async () => {
      if (!appointmentId) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('appointments')
          .select('*, provider_profiles(business_name, location_text)')
          .eq('id', appointmentId)
          .single();

        if (!error && data) {
          setResumo(data);
        }
      } catch (err) {
        console.error("Erro ao buscar recibo:", err);
      } finally {
        setLoading(false);
      }
    };

    buscarResumo();
  }, [appointmentId]);

  const goHome = () => router.dismissAll();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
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
          <Text style={styles.title}>Solicitação Enviada!</Text>
          <Text style={styles.subtitle}>Seu pedido foi enviado ao prestador. Você será notificado assim que ele confirmar o horário e o valor.</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
        ) : resumo ? (
          <View style={styles.card}>
            <Row 
              icon="check-circle" 
              label="Serviço Solicitado" 
              value={resumo.service_requested} 
              sub={resumo.provider_profiles?.business_name || 'Prestador Parceiro'} 
            />
            <View style={styles.divider} />
            <Row 
              icon="calendar-today" 
              label="Data e Hora Sugerida" 
              value={new Date(resumo.scheduled_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })} 
              sub={new Date(resumo.scheduled_date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} 
            />
            <View style={styles.divider} />
            <Row 
              icon="location-on" 
              label="Localização" 
              value={resumo.provider_profiles?.location_text || 'A combinar com o prestador'} 
            />
          </View>
        ) : (
          <Text style={{ textAlign: 'center', marginTop: 20, fontFamily: fonts.body }}>Não foi possível carregar o recibo.</Text>
        )}

        <Pressable style={styles.primaryBtn} onPress={() => router.replace('/tabs/agenda')}>
          <MaterialIcons name="event-note" size={20} color={colors.secondary} />
          <Text style={styles.primaryBtnText}>Ver Meus Agendamentos</Text>
        </Pressable>

        <Pressable style={styles.secondaryBtn} onPress={goHome}>
          <MaterialIcons name="home" size={20} color={colors.primary} />
          <Text style={styles.secondaryBtnText}>Voltar para a Tela Inicial</Text>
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
});