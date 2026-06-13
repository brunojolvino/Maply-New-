import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { appointmentService } from '../services/appointmentService';

const WEEK = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

const PERIODS: { label: string; slots: string[] }[] = [
  { label: 'Manhã', slots: ['08:00', '09:30', '11:00'] },
  { label: 'Tarde', slots: ['14:00', '15:30', '16:45', '18:00'] },
  { label: 'Noite', slots: ['19:30', '21:00'] },
];

function buildGrid(year: number, month: number) {
  // month: 0-indexed
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = first.getDay();
  const prevDays = new Date(year, month, 0).getDate();
  const cells: { day: number; current: boolean }[] = [];
  for (let i = startWeekday - 1; i >= 0; i--) cells.push({ day: prevDays - i, current: false });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, current: true });
  while (cells.length % 7 !== 0) cells.push({ day: cells.length - (startWeekday + daysInMonth) + 1, current: false });
  return cells;
}

export default function Agendamento() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { name, providerId, serviceId } = useLocalSearchParams<{ name?: string; providerId?: string; serviceId?: string }>();
  const providerName = name || 'Zenith Wellness Center';
  const { user } = useAuth();

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(10);
  const [selectedTime, setSelectedTime] = useState<string | null>('14:00');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const cells = useMemo(() => buildGrid(year, month), [year, month]);

  const goPrev = () => { const d = new Date(year, month - 1, 1); setYear(d.getFullYear()); setMonth(d.getMonth()); setSelectedDay(null); };
  const goNext = () => { const d = new Date(year, month + 1, 1); setYear(d.getFullYear()); setMonth(d.getMonth()); setSelectedDay(null); };

  const summaryEnabled = selectedDay && selectedTime;

  const handleSubmitAppointment = async () => {
    if (!summaryEnabled) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }

    try {
      setSubmitError(null);
      setIsSubmitting(true);

      const [hour, minute] = String(selectedTime).split(':').map(Number);
      const scheduledDate = new Date(year, month, Number(selectedDay), hour, minute, 0);

      if (!providerId) {
        setSubmitError('Prestador não identificado para o agendamento.');
        return;
      }

      const { data, error } = await appointmentService.createAppointment({
        client_id: user.id,
        provider_id: String(providerId),
        service_id: serviceId ? String(serviceId) : null,
        scheduled_at: scheduledDate.toISOString(),
        duration_minutes: 60,
        total_price: 180,
        status: 'pendente',
      });

      if (error) {
        setSubmitError(error);
        return;
      }

      router.replace({ pathname: '/agendamento-confirmado', params: { appointmentId: data?.id || '' } });
    } catch (err: any) {
      setSubmitError(err?.message || 'Não foi possível concluir o agendamento.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Agendamento</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.providerCard}>
          <View style={styles.providerImg}>
            <MaterialIcons name="spa" size={28} color={colors.secondary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.providerName} numberOfLines={1}>{providerName}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
              <MaterialIcons name="star" size={14} color={colors.secondary} />
              <Text style={styles.providerMeta}>4.9</Text>
              <MaterialIcons name="location-on" size={14} color={colors.onSurfaceVariant} style={{ marginLeft: 6 }} />
              <Text style={styles.providerMeta}>1.2km</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Serviço Selecionado</Text>
        <View style={styles.serviceCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.serviceName}>Massagem Terapêutica</Text>
            <Text style={styles.serviceDuration}>Duração: 60 minutos</Text>
          </View>
          <Text style={styles.servicePrice}>R$ 180,00</Text>
        </View>

        <Text style={styles.sectionTitle}>Informações Importantes</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialIcons name="info-outline" size={20} color={colors.primary} />
            <Text style={styles.infoText}>Cancelamento gratuito até 24h antes do horário.</Text>
          </View>
          <View style={[styles.infoRow, { marginTop: 10 }]}>
            <MaterialIcons name="payments" size={20} color={colors.primary} />
            <Text style={styles.infoText}>Pagamento realizado presencialmente ou via app.</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Selecione a Data</Text>
        <View style={styles.calendarCard}>
          <View style={styles.calHeader}>
            <Pressable onPress={goPrev} style={styles.calNav} hitSlop={6}><MaterialIcons name="chevron-left" size={22} color={colors.primary} /></Pressable>
            <Text style={styles.calTitle}>{MONTHS[month]} {year}</Text>
            <Pressable onPress={goNext} style={styles.calNav} hitSlop={6}><MaterialIcons name="chevron-right" size={22} color={colors.primary} /></Pressable>
          </View>
          <View style={styles.weekRow}>
            {WEEK.map((w) => <Text key={w} style={styles.weekLabel}>{w}</Text>)}
          </View>
          <View style={styles.grid}>
            {cells.map((c, i) => {
              const active = c.current && c.day === selectedDay;
              return (
                <Pressable
                  key={i}
                  disabled={!c.current}
                  onPress={() => setSelectedDay(c.day)}
                  style={styles.dayCell}
                >
                  {/* AJUSTADO: Centralização perfeita usando View interna */}
                  <View style={active ? styles.activeCircleView : styles.inactiveCircleView}>
                    <Text 
                      style={[
                        styles.dayText, 
                        !c.current && styles.dayTextMuted, // Cinza para dias fora do mês
                        active && styles.dayTextActive     // Branco apenas quando selecionado
                      ]}
                    >
                      {c.day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Escolha um Horário</Text>
        <View style={{ gap: 14 }}>
          {PERIODS.map((p) => (
            <View key={p.label}>
              <Text style={styles.periodLabel}>{p.label}</Text>
              <View style={styles.slotsWrap}>
                {p.slots.map((s) => {
                  const active = selectedTime === s;
                  return (
                    <Pressable key={s} onPress={() => setSelectedTime(s)} style={[styles.slot, active && styles.slotActive]}>
                      <Text style={[styles.slotText, active && styles.slotTextActive]}>{s}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>

        {summaryEnabled ? (
          <View style={styles.summary}>
            <Text style={styles.summaryLabel}>Resumo do agendamento:</Text>
            <Text style={styles.summaryValue}>{selectedDay} de {MONTHS[month]}, às {selectedTime}</Text>
          </View>
        ) : null}

        {submitError ? (
          <View style={styles.errorBox}>
            <MaterialIcons name="error-outline" size={18} color="#B91C1C" />
            <Text style={styles.errorText}>{submitError}</Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.cta, (!summaryEnabled || isSubmitting) && { opacity: 0.5 }]}
          disabled={!summaryEnabled || isSubmitting}
          onPress={handleSubmitAppointment}
        >
          {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaText}>Agendar Agora</Text>}
        </Pressable>
      </View>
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

  scroll: { padding: 20, paddingBottom: 120 },

  providerCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: colors.white, borderRadius: 14, ...shadow },
  providerImg: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.18)' },
  providerName: { fontFamily: fonts.headline, fontSize: 16, color: colors.primary },
  providerMeta: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant },

  sectionTitle: { fontFamily: fonts.headline, fontSize: 16, color: colors.primary, marginTop: 22, marginBottom: 10 },

  serviceCard: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: colors.white, borderRadius: 14, ...shadow },
  serviceName: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },
  serviceDuration: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant, marginTop: 4 },
  servicePrice: { fontFamily: fonts.headline, fontSize: 16, color: colors.secondary },

  infoCard: { padding: 14, backgroundColor: colors.white, borderRadius: 14, ...shadow },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoText: { flex: 1, fontFamily: fonts.body, fontSize: 13, color: colors.onSurface, lineHeight: 18 },

  calendarCard: { padding: 12, backgroundColor: colors.white, borderRadius: 14, ...shadow },
  calHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, marginBottom: 8 },
  calNav: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  calTitle: { fontFamily: fonts.headline, fontSize: 14, color: colors.primary, textTransform: 'capitalize' },
  weekRow: { flexDirection: 'row' },
  weekLabel: { flex: 1, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 10, color: colors.onSurfaceVariant, paddingVertical: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  
  dayCell: { 
    width: `${100 / 7}%`, 
    aspectRatio: 1, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  
  activeCircleView: { 
    width: '85%', 
    height: '85%',
    backgroundColor: '#0066FF', 
    borderRadius: 9999, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },

  inactiveCircleView: {
    width: '85%', 
    height: '85%',
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  
  dayText: { fontFamily: fonts.body, fontSize: 14, color: colors.primary },
  dayTextMuted: { color: colors.outlineVariant },
  dayTextActive: { color: colors.white, fontFamily: fonts.bodyBold },

  periodLabel: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.onSurfaceVariant, marginBottom: 8 },
  slotsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 9999, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.outlineVariant },
  slotActive: { backgroundColor: colors.secondaryContainer, borderColor: colors.secondary },
  slotText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary },
  slotTextActive: { color: colors.onSecondaryContainer },

  summary: { marginTop: 24, padding: 14, borderRadius: 14, backgroundColor: 'rgba(0, 134, 255,0.12)', borderWidth: 1, borderColor: 'rgba(0, 134, 255,0.4)' },
  summaryLabel: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant },
  summaryValue: { fontFamily: fonts.headline, fontSize: 16, color: colors.primary, marginTop: 4 },
  errorBox: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  errorText: { flex: 1, color: '#B91C1C', fontFamily: fonts.bodyBold, fontSize: 12 },

  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, paddingBottom: Platform.OS === 'ios' ? 28 : 16, backgroundColor: colors.surface, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.outlineVariant },
  cta: { paddingVertical: 14, borderRadius: 9999, backgroundColor: colors.secondaryContainer, alignItems: 'center' },
  ctaText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.onSecondaryContainer },
});