import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar'; // <-- Import adicionado aqui
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

type IconName = React.ComponentProps<typeof MaterialIcons>['name'];

const DEVICES: { id: string; icon: IconName; name: string; when: string; current?: boolean }[] = [
  { id: 'd1', icon: 'smartphone', name: 'iPhone 14 Pro Max • São Paulo, Brasil', when: 'Hoje, às 14:32', current: true },
  { id: 'd2', icon: 'desktop-windows', name: 'Chrome no Windows • Rio de Janeiro, Brasil', when: 'Ontem, às 09:15' },
  { id: 'd3', icon: 'laptop-mac', name: 'MacBook Air • Belo Horizonte, Brasil', when: '12 de Outubro, 2023 às 18:44' },
];

export default function Seguranca() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [twoFA, setTwoFA] = useState(true);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* DEIXA OS ÍCONES DO TELEMÓVEL (BATERIA/HORA) ESCUROS PARA DAR CONTRASTE */}
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Segurança</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <View style={styles.introIcon}>
            <MaterialIcons name="shield" size={28} color={colors.secondary} />
          </View>
          <Text style={styles.introTitle}>Proteja sua conta</Text>
          <Text style={styles.introDesc}>Gerencie sua senha, autenticação e acessos recentes para manter sua conta segura.</Text>
        </View>

        <Pressable style={styles.card}>
          <View style={styles.rowIcon}><MaterialIcons name="lock-reset" size={22} color={colors.primary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Alterar Senha</Text>
            <Text style={styles.rowDesc}>Recomendamos uma senha forte e única.</Text>
          </View>
          <MaterialIcons name="chevron-right" size={22} color={colors.onSurfaceVariant} />
        </Pressable>

        <View style={[styles.card, { marginTop: 12 }]}>
          <View style={styles.rowIcon}><MaterialIcons name="verified-user" size={22} color={colors.primary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Autenticação em Dois Fatores (2FA)</Text>
            <Text style={styles.rowDesc}>Sua senha é o primeiro nível de segurança.</Text>
          </View>
          <Switch
            value={twoFA}
            onValueChange={setTwoFA}
            trackColor={{ false: colors.outlineVariant, true: colors.secondaryContainer }}
            thumbColor={Platform.OS === 'android' ? (twoFA ? colors.secondary : '#f4f4f4') : undefined}
          />
        </View>

        <View style={styles.sectionHeader}>
          <MaterialIcons name="history" size={20} color={colors.primary} />
          <Text style={styles.sectionTitle}>Histórico de Acesso</Text>
        </View>

        <View style={styles.deviceList}>
          {DEVICES.map((d, idx) => (
            <View key={d.id} style={[styles.deviceRow, idx === DEVICES.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={styles.rowIcon}><MaterialIcons name={d.icon} size={22} color={colors.primary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle} numberOfLines={1}>{d.name}</Text>
                <Text style={styles.rowDesc}>
                  {d.when}
                  {d.current ? <Text style={{ color: '#0a5a14', fontFamily: fonts.bodyBold }}> • Este dispositivo</Text> : null}
                </Text>
              </View>
              {d.current ? (
                <MaterialIcons name="chevron-right" size={22} color={colors.onSurfaceVariant} />
              ) : (
                <Pressable style={styles.logoutBtn}><Text style={styles.logoutText}>Sair</Text></Pressable>
              )}
            </View>
          ))}
        </View>

        <View style={[styles.infoCard, { marginTop: 20 }]}>
          <View style={styles.rowIcon}><MaterialIcons name="security" size={22} color={colors.secondary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Conta Verificada</Text>
            <Text style={styles.rowDesc}>Seus dados de identidade foram confirmados pela equipe Maply.</Text>
          </View>
        </View>

        <View style={[styles.infoCard, { marginTop: 12 }]}>
          <View style={styles.rowIcon}><MaterialIcons name="shield" size={22} color={colors.secondary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Proteção de Dados</Text>
            <Text style={styles.rowDesc}>Utilizamos criptografia ponta a ponta em todas as transações.</Text>
          </View>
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
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: colors.primary },

  scroll: { padding: 20, paddingBottom: 60 },
  intro: { alignItems: 'center', paddingVertical: 8, marginBottom: 20 },
  introIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.2)' },
  introTitle: { fontFamily: fonts.headline, fontSize: 22, color: colors.primary, marginTop: 12 },
  introDesc: { fontFamily: fonts.body, fontSize: 13, color: colors.onSurfaceVariant, textAlign: 'center', marginTop: 4, paddingHorizontal: 12, lineHeight: 18 },

  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: colors.white, borderRadius: 14, ...shadow },
  rowIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.15)' },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },
  rowDesc: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant, marginTop: 2, lineHeight: 16 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, marginBottom: 12, paddingHorizontal: 4 },
  sectionTitle: { fontFamily: fonts.headline, fontSize: 16, color: colors.primary },
  deviceList: { backgroundColor: colors.white, borderRadius: 14, ...shadow },
  deviceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant },
  logoutBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 9999, backgroundColor: '#ffdad6' },
  logoutText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.error },

  infoCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: 'rgba(0, 134, 255,0.1)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(0, 134, 255,0.35)' },
});