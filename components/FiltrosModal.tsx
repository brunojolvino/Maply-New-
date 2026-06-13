import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, Animated, Easing, Platform, Switch, ScrollView, PanResponder } from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

const BLUE = '#0066FF';
const GREEN = '#10B981';
const AMBER = '#F59E0B';

type Props = { visible: boolean; onClose: () => void };

const SORT_OPTIONS = [
  { id: 'near', label: 'Mais próximos', icon: 'near-me' as const },
  { id: 'rated', label: 'Melhor avaliados', icon: 'star' as const },
  { id: 'recent', label: 'Mais recentes', icon: 'schedule' as const },
];

const PRICES = ['$', '$$', '$$$', '$$$$'];

const RATINGS = [
  { id: 'any', label: 'Qualquer' },
  { id: '4.0', label: '4.0+' },
  { id: '4.5', label: '4.5+' },
  { id: '5.0', label: '5.0' },
];

const shadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12 },
  default: { elevation: 4 },
}) as object;

export default function FiltrosModal({ visible, onClose }: Props) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  
  // ESTADOS DOS FILTROS
  const [sort, setSort] = useState('near');
  const [onlineOnly, setOnlineOnly] = useState(true);
  const [distance, setDistance] = useState(10);
  const [priceRange, setPriceRange] = useState<string[]>([]);
  const [minRating, setMinRating] = useState('any');
  
  const translate = useRef(new Animated.Value(600)).current;
  const trackWidth = useRef(0);
  const prevDist = useRef(10); // Para controlar a vibração

  // Simulação de "Resultados Encontrados"
  const [resultCount, setResultCount] = useState(24);

  // Lógica de Animação do Modal
  useEffect(() => {
    if (visible) {
      Animated.timing(translate, { toValue: 0, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    } else {
      translate.setValue(600);
    }
  }, [visible, translate]);

  // Efeito para simular mudança no número de resultados ao alterar filtros
  useEffect(() => {
    setResultCount(Math.floor(Math.random() * 40) + 5);
  }, [sort, onlineOnly, distance, priceRange, minRating]);

  const reset = () => { 
    setSort('near'); 
    setOnlineOnly(false); 
    setDistance(10); 
    setPriceRange([]);
    setMinRating('any');
  };

  const togglePrice = (p: string) => {
    Haptics.selectionAsync();
    if (priceRange.includes(p)) {
      setPriceRange(priceRange.filter(x => x !== p));
    } else {
      setPriceRange([...priceRange, p]);
    }
  };

  const handleRatingSelect = (r: string) => {
    Haptics.selectionAsync();
    setMinRating(r);
  };

  // Lógica do Arrastar com Vibração Háptica
  const updateDistance = (x: number) => {
    if (trackWidth.current === 0) return;
    let percent = x / trackWidth.current;
    if (percent < 0) percent = 0;
    if (percent > 1) percent = 1;
    
    const val = Math.round(1 + percent * 49);
    
    if (val !== prevDist.current) {
      // Vibra levemente ao passar por marcos exatos
      if ([10, 25, 50].includes(val)) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      prevDist.current = val;
      setDistance(val);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => updateDistance(evt.nativeEvent.locationX),
      onPanResponderMove: (evt) => updateDistance(evt.nativeEvent.locationX),
    })
  ).current;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <Animated.View style={[styles.sheet, { transform: [{ translateY: translate }] }]}>
        
        {/* GRABBER E CABEÇALHO */}
        <View style={styles.grabberWrap}>
          <View style={styles.grabber} />
        </View>
        <View style={styles.header}>
          <Text style={styles.title}>Filtros</Text>
          <Pressable hitSlop={8} onPress={reset}>
            <Text style={styles.clear}>Limpar tudo</Text>
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* ORDENAÇÃO */}
          <Text style={styles.sectionTitle}>Ordenar por</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScrollRow}>
            {SORT_OPTIONS.map((opt) => {
              const active = sort === opt.id;
              return (
                <Pressable 
                  key={opt.id} 
                  onPress={() => { Haptics.selectionAsync(); setSort(opt.id); }} 
                  style={[styles.sortChip, active && styles.sortChipActive]}
                >
                  <MaterialIcons name={opt.icon} size={16} color={active ? BLUE : colors.onSurfaceVariant} />
                  <Text style={[styles.sortText, active && styles.sortTextActive]}>{opt.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.divider} />

          {/* FAIXA DE PREÇO */}
          <View style={styles.priceHeaderRow}>
            <Text style={styles.sectionTitle}>Faixa de Preço</Text>
            {priceRange.length > 0 && <Text style={styles.selectionCountLabel}>{priceRange.length} selecionados</Text>}
          </View>
          <View style={styles.priceRow}>
            {PRICES.map((p) => {
              const active = priceRange.includes(p);
              return (
                <Pressable 
                  key={p} 
                  onPress={() => togglePrice(p)}
                  style={[styles.pricePill, active && styles.pricePillActive]}
                >
                  <Text style={[styles.pricePillText, active && styles.pricePillTextActive]}>{p}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.divider} />

          {/* AVALIAÇÃO MÍNIMA */}
          <Text style={styles.sectionTitle}>Avaliação Mínima</Text>
          <View style={styles.ratingRow}>
            {RATINGS.map((r) => {
              const active = minRating === r.id;
              return (
                <Pressable 
                  key={r.id} 
                  onPress={() => handleRatingSelect(r.id)}
                  style={[styles.ratingPill, active && styles.ratingPillActive]}
                >
                  {r.id !== 'any' && <MaterialIcons name="star" size={14} color={active ? '#FFFFFF' : AMBER} style={{ marginRight: 4 }} />}
                  <Text style={[styles.ratingPillText, active && styles.ratingPillTextActive]}>{r.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.divider} />

          {/* TOGGLE ONLINE PREMIUM */}
          <View style={styles.preferenceCard}>
            <View style={styles.preferenceHeader}>
              <View style={[styles.iconCircle, { backgroundColor: onlineOnly ? 'rgba(16, 185, 129, 0.1)' : 'rgba(107, 114, 128, 0.1)' }]}>
                <View style={[styles.onlineDot, { backgroundColor: onlineOnly ? GREEN : '#9CA3AF' }]} />
              </View>
              <View style={styles.preferenceTexts}>
                <Text style={styles.preferenceTitle}>Apenas Disponíveis Agora</Text>
                <Text style={styles.preferenceSub}>Mostra apenas quem atende neste momento.</Text>
              </View>
              <Switch 
                value={onlineOnly} 
                onValueChange={(val) => { Haptics.selectionAsync(); setOnlineOnly(val); }} 
                trackColor={{ false: '#D1D5DB', true: '#34D399' }}
                thumbColor="#FFF"
              />
            </View>
          </View>

          {/* DISTÂNCIA (ARRASTÁVEL COM VIBRAÇÃO) */}
          <View style={styles.distanceBox}>
            <View style={styles.distanceHeader}>
              <Text style={styles.sectionTitle}>Distância Máxima</Text>
              <Text style={styles.distanceValue}>{distance} km</Text>
            </View>
            
            <View 
              style={styles.trackWrap} 
              onLayout={(e) => { trackWidth.current = e.nativeEvent.layout.width; }}
              {...panResponder.panHandlers}
            >
              <View style={styles.track} pointerEvents="none">
                <View style={[styles.fill, { width: `${((distance - 1) / 49) * 100}%` }]} />
                <View style={[styles.thumb, { left: `${((distance - 1) / 49) * 100}%` }]} />
              </View>
            </View>
            
            <View style={styles.scaleRow}>
              {[1, 10, 25, 50].map((v) => (
                <Pressable key={v} hitSlop={12} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setDistance(v); }}>
                  <Text style={[styles.scaleText, distance === v && styles.scaleTextActive]}>{v} km</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* BOTÃO APLICAR INTELIGENTE */}
        <View style={styles.footer}>
          <Pressable style={styles.applyBtn} onPress={onClose}>
            <Text style={styles.applyBtnText}>Mostrar {resultCount} profissionais</Text>
          </Pressable>
        </View>

      </Animated.View>
    </Modal>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  
  sheet: { 
    position: 'absolute', 
    left: 0, 
    right: 0, 
    bottom: 0, 
    maxHeight: '90%', 
    backgroundColor: '#FFFFFF', 
    borderTopLeftRadius: 28, 
    borderTopRightRadius: 28, 
    ...shadow
  },
  
  grabberWrap: { alignItems: 'center', paddingTop: 12, paddingBottom: 8 },
  grabber: { width: 48, height: 5, borderRadius: 3, backgroundColor: '#E5E7EB' },
  
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 24, 
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6'
  },
  title: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A' },
  clear: { fontFamily: fonts.bodyBold, fontSize: 14, color: BLUE },
  
  scrollContent: { padding: 24, paddingBottom: 40 },
  
  sectionTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A', marginBottom: 12 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 24 },
  
  horizontalScrollRow: { gap: 10, paddingBottom: 4 },
  sortChip: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6, 
    paddingHorizontal: 16, 
    paddingVertical: 10, 
    borderRadius: 20, 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1, 
    borderColor: '#E5E7EB',
  },
  sortChipActive: { backgroundColor: 'rgba(0, 102, 255, 0.08)', borderColor: BLUE },
  sortText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  sortTextActive: { color: BLUE },
  
  priceHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  selectionCountLabel: { fontFamily: fonts.bodyBold, fontSize: 12, color: BLUE, marginBottom: 12 },
  priceRow: { flexDirection: 'row', gap: 10 },
  pricePill: { flex: 1, paddingVertical: 14, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center', backgroundColor: '#FFFFFF' },
  pricePillActive: { backgroundColor: '#1A1A1A', borderColor: '#1A1A1A' },
  pricePillText: { fontFamily: fonts.headline, fontSize: 16, color: '#4B5563' },
  pricePillTextActive: { color: '#FFFFFF' },

  ratingRow: { flexDirection: 'row', gap: 10 },
  ratingPill: { flexDirection: 'row', flex: 1, paddingVertical: 12, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  ratingPillActive: { backgroundColor: '#1A1A1A', borderColor: '#1A1A1A' },
  ratingPillText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  ratingPillTextActive: { color: '#FFFFFF' },
  
  preferenceCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: '#E5E7EB', ...shadow },
  preferenceHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  onlineDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#FFFFFF' },
  preferenceTexts: { flex: 1 },
  preferenceTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  preferenceSub: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2 },
  
  distanceBox: { marginTop: 8 },
  distanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  distanceValue: { fontFamily: fonts.headline, fontSize: 18, color: BLUE },
  
  trackWrap: { paddingVertical: 14 },
  track: { height: 6, borderRadius: 3, backgroundColor: '#E5E7EB', position: 'relative' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 3, backgroundColor: BLUE },
  thumb: { 
    position: 'absolute', 
    top: -11, 
    marginLeft: -14, 
    width: 28, 
    height: 28, 
    borderRadius: 14, 
    backgroundColor: '#FFFFFF', 
    borderWidth: 2, 
    borderColor: BLUE,
    ...shadow
  },
  
  scaleRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  scaleText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#9CA3AF' },
  scaleTextActive: { color: '#1A1A1A' },
  
  footer: { 
    paddingHorizontal: 24, 
    paddingTop: 16, 
    paddingBottom: Platform.OS === 'ios' ? 34 : 24, 
    borderTopWidth: 1, 
    borderTopColor: '#F3F4F6',
    backgroundColor: '#FFFFFF' 
  },
  applyBtn: { 
    paddingVertical: 16, 
    borderRadius: 16, 
    backgroundColor: '#1A1A1A', 
    alignItems: 'center',
    ...shadow
  },
  applyBtnText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#FFFFFF' },
});