import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { Animated, View, Text, StyleSheet, ScrollView, TextInput, Pressable, Image, Platform, Dimensions, Linking, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import FiltrosModal from '../../components/FiltrosModal';
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { useTabBar } from './_layout';
import { useDrawer } from '../../contexts/DrawerContext';
import { supabase } from '../../services/supabaseClient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEADER_BLUE = '#0066FF';
const HEADER_MAX_HEIGHT_BASE = 115; 
const HEADER_MIN_HEIGHT_BASE = 60;  

// 🚀 FÓRMULA DE HAVERSINE PARA CALCULAR DISTÂNCIA REAL EM KM
const calcularDistancia = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null; 
  const R = 6371; 
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// 🚀 CARD MODERNO E BLINDADO
const PrestadorCard = ({ p }: any) => {
  const [isSaved, setIsSaved] = useState(false);
  const imageUrl = p?.images?.length > 0 ? p.images[0] : (p?.image || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80');

  const navigateToDetails = () => {
    if (!p.id) {
      Alert.alert("Erro", "ID do prestador inválido.");
      return;
    }
    router.push(`/prestador/${p.id}`);
  };

  const openMap = (e: any) => {
    e.stopPropagation();
    const address = encodeURIComponent(p.location_for_map);
    const url = Platform.OS === 'ios' ? `maps://app?q=${address}` : `geo:0,0?q=${address}`;
    const webUrl = `https://www.google.com/maps/search/?api=1&query=${address}`;

    Linking.canOpenURL(url).then(supported => {
      if (supported) Linking.openURL(url);
      else Linking.openURL(webUrl);
    }).catch(() => Alert.alert("Aviso", "Não foi possível abrir o mapa."));
  };

  const toggleSave = (e: any) => {
    e.stopPropagation();
    setIsSaved(!isSaved);
  };

  return (
    <Pressable style={styles.modernCard} onPress={navigateToDetails}>
      <View style={styles.modernCardImageWrap}>
        <Image source={{ uri: imageUrl }} style={styles.modernCardImage} />
      </View>

      <View style={styles.modernCardContent}>
        <View style={styles.modernCardHeader}>
          <Text style={styles.modernCardTitle} numberOfLines={1}>{p.name}</Text>
          <Pressable hitSlop={15} style={styles.saveClick} onPress={toggleSave}>
            <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={22} color={HEADER_BLUE} />
          </Pressable>
        </View>

        <View style={styles.modernRatingRow}>
          <MaterialIcons name="star" size={14} color="#F59E0B" />
          <Text style={styles.modernRatingText}>{p.rating?.toFixed(1) || 'Novo'}</Text>
          <Text style={styles.modernDot}>•</Text>
          <Text style={styles.modernCategory} numberOfLines={1}>{p.category}</Text>
        </View>

        <View style={styles.modernMetaRow}>
          <Text style={styles.modernDistance} numberOfLines={1}>
            {p._hasCoords ? `${p._distKm.toFixed(1)} km` : 'Na sua região'}
          </Text>
          <Text style={styles.modernDot}>•</Text>
          <Text style={styles.modernPrice}>{p.price}</Text>
          <Pressable hitSlop={10} style={{marginLeft: 8}} onPress={openMap}>
            <MaterialIcons name="directions" size={16} color={HEADER_BLUE} />
          </Pressable>
        </View>

        <View style={{ marginTop: 4, gap: 2 }}>
          <View style={styles.infoRowIcon}>
            <Ionicons name="time-outline" size={12} color="#6B7280" />
            <Text style={styles.infoRowText} numberOfLines={1}>{p.business_hours}</Text>
          </View>
          <View style={styles.infoRowIcon}>
            <Ionicons name="wallet-outline" size={12} color="#6B7280" />
            <Text style={styles.infoRowText} numberOfLines={1}>{p.payment_methods}</Text>
          </View>
        </View>

        <View style={styles.modernTagsRow}>
          {p.bloquear_hoje ? (
            <View style={[styles.modernTag, { backgroundColor: '#FEF2F2' }]}>
              <Ionicons name="lock-closed" size={10} color="#DC2626"/>
              <Text style={[styles.modernTagText, { color: '#DC2626' }]}>Fechado</Text>
            </View>
          ) : p.is_online ? (
            <View style={[styles.modernTag, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="flash" size={10} color="#059669"/>
              <Text style={[styles.modernTagText, { color: '#059669' }]}>Plantão</Text>
            </View>
          ) : null}

          {p.domicilio && (
            <View style={[styles.modernTag, { backgroundColor: '#F3F4F6' }]}>
              <Ionicons name="home" size={10} color="#4B5563"/>
              <Text style={[styles.modernTagText, { color: '#4B5563' }]}>Domicílio</Text>
            </View>
          )}
        </View>

      </View>
    </Pressable>
  );
};

export default function Buscar() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  
  const params = useLocalSearchParams();
  const categoryParam = params.category as string | undefined; 
  
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [modalFilters, setModalFilters] = useState({
    sort: 'near',
    onlineOnly: false,
    distance: 10, 
    priceRange: [] as string[],
    minRating: 'any'
  });

  const [filterAbertoAgora, setFilterAbertoAgora] = useState(false);
  const [filterMelhorAvaliados, setFilterMelhorAvaliados] = useState(false);
  const [filterAoDomicilio, setFilterAoDomicilio] = useState(false);
  
  const [isLoading, setIsLoading] = useState(true);
  const [allProviders, setAllProviders] = useState<any[]>([]);
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  const { openDrawer } = useDrawer();
  const { hideTabBar, showTabBar } = useTabBar();
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);

  // 1. 🚀 BUSCA DOS DADOS DO BANCO
  const fetchAllData = async () => {
    try {
      const { data, error } = await supabase.from('provider_profiles').select('*');
      if (!error && data) {
        const userLatAtual = -16.6869; 
        const userLonAtual = -49.2643;

        const mapped = data.map((p: any) => {
          const avail = typeof p.availability === 'string' ? JSON.parse(p.availability) : (p.availability || {});
          const modes = typeof p.service_modalities === 'string' ? JSON.parse(p.service_modalities) : (p.service_modalities || {});
          
          let payMethodsArray = [];
          try { payMethodsArray = typeof p.payment_methods === 'string' ? JSON.parse(p.payment_methods) : (p.payment_methods || []); } catch(e){}
          
          const nomeReal = p.business_name || p.full_name || p.name || 'Profissional';
          const categoriaReal = p.category_main || p.category || 'Serviços';
          const precoReal = p.min_price || p.price || 0;

          const latReal = parseFloat(p.latitude);
          const lonReal = parseFloat(p.longitude);
          const temCoordenadas = !isNaN(latReal) && !isNaN(lonReal);

          const distanciaCalculada = temCoordenadas 
            ? (calcularDistancia(userLatAtual, userLonAtual, latReal, lonReal) || 1.5)
            : 1.5;

          return {
            id: p.id,
            user_id: p.user_id,
            name: nomeReal,
            rating: Number(p.average_rating || 0),
            category: categoriaReal,
            _distKm: distanciaCalculada, 
            _hasCoords: temCoordenadas,
            
            business_hours: p.business_hours || 'Horário não informado',
            payment_methods: payMethodsArray.length > 0 ? payMethodsArray.join(', ') : 'A combinar',
            
            is_online: String(p.is_online) === 'true',
            bloquear_hoje: String(avail.bloquear_hoje) === 'true',
            ferias_mode: String(avail.ferias_mode) === 'true',
            domicilio: String(modes.domicilio) === 'true',
            
            price_num: Number(precoReal),
            distance_text: p.location_text || `Na sua região`,
            location_for_map: p.location_text || nomeReal,
            price: precoReal > 0 ? `R$ ${Number(precoReal).toFixed(2)}` : 'Sob orçamento',
            image: p.avatar_url || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
            images: p.portfolio_urls || [],
            created_at: p.created_at
          };
        });
        setAllProviders(mapped);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAllData();
    }, []) 
  );

  // REALTIME
  useEffect(() => {
    const channelName = `providers_realtime_${Date.now()}`;
    const channel = supabase.channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'provider_profiles' }, () => {
        fetchAllData(); 
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // 2. 🚀 FILTRAGEM ULTRA-RÁPIDA COM useMemo
  const filteredResults = useMemo(() => {
    let result = [...allProviders];

    result = result.filter(p => !p.ferias_mode);

    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    
    if (categoryParam) {
      result = result.filter(p => p.category === categoryParam);
    }

    if (filterAbertoAgora || modalFilters.onlineOnly) {
      result = result.filter(p => p.is_online === true && p.bloquear_hoje !== true);
    }

    if (filterAoDomicilio) {
      result = result.filter(p => p.domicilio === true);
    }

    if (modalFilters.minRating !== 'any') {
      const min = parseFloat(modalFilters.minRating);
      result = result.filter(p => p.rating >= min);
    }

    if (modalFilters.priceRange.length > 0) {
      result = result.filter(p => {
        if (p.price_num === 0) return true; 
        let sym = '$';
        if (p.price_num > 150) sym = '$$$$';
        else if (p.price_num > 80) sym = '$$$';
        else if (p.price_num > 40) sym = '$$';
        return modalFilters.priceRange.includes(sym);
      });
    }

    if (modalFilters.distance) {
      result = result.filter(p => p._distKm <= modalFilters.distance);
    }

    if (modalFilters.sort === 'rated' || filterMelhorAvaliados) {
      result.sort((a, b) => b.rating - a.rating); 
    } else if (modalFilters.sort === 'recent') {
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else {
      result.sort((a, b) => a._distKm - b._distKm);
    }

    return result;
  }, [allProviders, searchQuery, categoryParam, filterAbertoAgora, filterMelhorAvaliados, filterAoDomicilio, modalFilters]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ]),
    ).start();
  }, [pulseAnim]);

  useEffect(() => {
    const listenerId = scrollY.addListener(({ value }) => {
      const currentY = value;
      if (currentY <= 20) {
        showTabBar();
        lastScrollY.current = currentY;
        return;
      }
      const diff = currentY - lastScrollY.current;
      if (diff > 5) {
        hideTabBar();
        lastScrollY.current = currentY;
      } else if (diff < -5) {
        showTabBar();
        lastScrollY.current = currentY;
      }
    });
    return () => scrollY.removeListener(listenerId);
  }, [hideTabBar, showTabBar, scrollY]);

  const HEADER_MAX_HEIGHT = HEADER_MAX_HEIGHT_BASE + insets.top;
  const HEADER_MIN_HEIGHT = HEADER_MIN_HEIGHT_BASE + insets.top;
  const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT; 

  const logoOpacity = scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE * 0.4], outputRange: [1, 0], extrapolate: 'clamp' });
  const searchTranslateY = scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE], outputRange: [0, -60], extrapolate: 'clamp' });
  const searchMargin = scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE], outputRange: [20, 64], extrapolate: 'clamp' });

  const SkeletonBox = ({ width, height, borderRadius, style }: any) => (
    <Animated.View style={[{ width, height, borderRadius, backgroundColor: '#E5E7EB', opacity: pulseAnim }, style]} />
  );

  // 🚀 CABEÇALHO DA FLATLIST (CHIPS E TÍTULOS)
  const renderHeader = () => (
    <View style={{ paddingBottom: 12 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
        <Pressable style={[styles.baseChip, styles.activeChip]} onPress={() => setFiltersOpen(true)}>
          <MaterialIcons name="tune" size={16} color="#FFFFFF" />
          <Text style={styles.activeChipText}>Filtros</Text>
        </Pressable>
        
        <Pressable 
          style={[styles.baseChip, filterAbertoAgora ? styles.activeChip : styles.inactiveChip]}
          onPress={() => setFilterAbertoAgora(!filterAbertoAgora)}
        >
          <Text style={filterAbertoAgora ? styles.activeChipText : styles.inactiveChipText}>Aberto agora</Text>
        </Pressable>
        
        <Pressable 
          style={[styles.baseChip, filterMelhorAvaliados ? styles.activeChip : styles.inactiveChip]}
          onPress={() => setFilterMelhorAvaliados(!filterMelhorAvaliados)}
        >
          <MaterialIcons name="star" size={16} color={filterMelhorAvaliados ? "#FFF" : "#6B7280"} />
          <Text style={filterMelhorAvaliados ? styles.activeChipText : styles.inactiveChipText}>Melhor avaliados</Text>
        </Pressable>
        
        <Pressable 
          style={[styles.baseChip, filterAoDomicilio ? styles.activeChip : styles.inactiveChip]}
          onPress={() => setFilterAoDomicilio(!filterAoDomicilio)}
        >
          <Text style={filterAoDomicilio ? styles.activeChipText : styles.inactiveChipText}>Ao domicílio</Text>
        </Pressable>
      </ScrollView>

      {categoryParam && !searchQuery && (
        <Text style={styles.categoryTitleText}>{categoryParam}</Text>
      )}

      {!isLoading && filteredResults.length > 0 && (
        <Text style={styles.results}>
          Encontramos <Text style={styles.boldText}>{filteredResults.length} profissionais</Text>
        </Text>
      )}
    </View>
  );

  // 🚀 ESTADOS VAZIOS OU CARREGANDO DA FLATLIST
  const renderEmptyComponent = () => {
    if (isLoading) {
      return (
        <View style={{ paddingHorizontal: 20, gap: 14 }}>
          {[1, 2, 3, 4].map((i: number) => (
            <View key={i} style={styles.skeletonCard}>
              <SkeletonBox width={80} height={80} borderRadius={12} />
              <View style={{ flex: 1, gap: 6, justifyContent: 'center' }}>
                <SkeletonBox width="70%" height={14} borderRadius={4} />
                <SkeletonBox width="40%" height={12} borderRadius={4} />
                <SkeletonBox width="90%" height={12} borderRadius={4} />
              </View>
            </View>
          ))}
        </View>
      );
    }

    return (
      <View style={styles.emptyStateContainer}>
        <View style={styles.emptyStateIconBg}>
          <MaterialIcons name="search-off" size={48} color="#9CA3AF" />
        </View>
        <Text style={styles.emptyStateTitle}>Nenhum resultado</Text>
        <Text style={styles.emptyStateSubtitle}>
          Não encontramos prestadores. Tente aumentar a distância ou remover os filtros aplicados.
        </Text>
        <Pressable 
          style={styles.clearSearchBtn} 
          onPress={() => {
            setSearchQuery('');
            setFilterAbertoAgora(false);
            setFilterMelhorAvaliados(false);
            setFilterAoDomicilio(false);
            setModalFilters({ sort: 'near', onlineOnly: false, distance: 50, priceRange: [], minRating: 'any' });
            router.setParams({ category: '' });
          }}
        >
          <Text style={styles.clearSearchBtnText}>Limpar pesquisa</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.containerWholeScreen}>
      <StatusBar style="light" />
      
      <FiltrosModal 
        visible={filtersOpen} 
        onClose={() => setFiltersOpen(false)} 
        initialFilters={modalFilters}
        onApply={(filtrosEscolhidos) => {
          setModalFilters(filtrosEscolhidos);
          setFilterAbertoAgora(filtrosEscolhidos.onlineOnly); 
          setFiltersOpen(false);
        }}
      />
      
      <View style={styles.topBlueBackground} />

      {/* 🚀 TROCA DA SCROLLVIEW PELA FLATLIST ANIMADA */}
      <Animated.FlatList
        data={isLoading ? [] : filteredResults}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <PrestadorCard p={item} />
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyComponent}
        contentContainerStyle={{
          flexGrow: 1,
          backgroundColor: '#F8F9FE',
          paddingTop: HEADER_MAX_HEIGHT + 16,
          paddingBottom: 120,
          minHeight: 600
        }}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
      />

      {/* HEADER FIXO ANIMADO NO TOPO */}
      <Animated.View style={[styles.headerContainer, { height: scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE], outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT], extrapolate: 'clamp' }) }]}>
        <View style={{ flex: 1, marginTop: insets.top }}>
          
          <View style={styles.row1}>
            <Pressable style={styles.iconBtn} onPress={() => { if (typeof openDrawer === 'function') openDrawer(); }}>
              <Ionicons name="menu" size={32} color="#FFFFFF" />
            </Pressable>

            <View style={styles.logoContainerAbsolute} pointerEvents="none">
              <Animated.Text style={[styles.headerLogoText, { opacity: logoOpacity }]}>Maply</Animated.Text>
            </View>
            
            <Pressable style={styles.bellBtn} onPress={() => router.push('/notificacoes-usuario')}>
              <Ionicons name="notifications-outline" size={26} color="#FFFFFF" />
              <View style={styles.bellBadge} />
            </Pressable>
          </View>

          <Animated.View style={[
            styles.row2, 
            { left: searchMargin, right: searchMargin, transform: [{ translateY: searchTranslateY }] }
          ]}>
            <View style={styles.searchBar}>
              <MaterialIcons name="search" size={22} color="#6B7280" />
              
              <TextInput 
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={categoryParam ? `Pesquisar em ${categoryParam}...` : "O que procura hoje?"} 
                placeholderTextColor="#9CA3AF" 
                style={styles.searchInput} 
                underlineColorAndroid="transparent"
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery('')} style={{ padding: 4 }}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </Pressable>
              )}
            </View>
            
            <View style={styles.rightActionsRow}>
              <Pressable style={styles.actionIconBtn} onPress={() => setFiltersOpen(true)} hitSlop={8}>
                <MaterialIcons name="tune" size={22} color={colors.onSurface} />
              </Pressable>
            </View>

          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

const topBarShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
  default: { elevation: 3 },
}) as object;

const cardShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 10 },
  default: { elevation: 3, shadowColor: '#000' },
}) as object;

const styles = StyleSheet.create({
  containerWholeScreen: { flex: 1, backgroundColor: '#FFFFFF' },
  topBlueBackground: { position: 'absolute', top: 0, left: 0, right: 0, height: '50%', backgroundColor: HEADER_BLUE },
  headerContainer: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: HEADER_BLUE, zIndex: 1000, overflow: 'hidden' },
  
  row1: { position: 'absolute', top: 12, left: 20, right: 20, height: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 },
  row2: { position: 'absolute', top: 72, height: 48, backgroundColor: '#FFFFFF', borderRadius: 24, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, ...topBarShadow },
  
  logoContainerAbsolute: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', zIndex: -1 },
  headerLogoText: { fontFamily: fonts.headline, fontSize: 32, color: '#FFFFFF' },
  
  iconBtn: { padding: 4, zIndex: 11 },
  bellBtn: { position: 'relative', padding: 4, zIndex: 11 },
  bellBadge: { position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF4444', borderWidth: 1.5, borderColor: HEADER_BLUE },
  
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: '#1A1A1A', paddingVertical: 0, height: 40 },
  
  rightActionsRow: { flexDirection: 'row', alignItems: 'center', paddingLeft: 8 },
  actionIconBtn: { paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  
  chipsScroll: { paddingBottom: 16, gap: 10, paddingHorizontal: 20 },
  baseChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 38, borderRadius: 19, borderWidth: 1, gap: 6 },
  activeChip: { backgroundColor: '#0066FF', borderColor: '#0066FF' },
  activeChipText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FFFFFF' },
  inactiveChip: { backgroundColor: '#FFFFFF', borderColor: '#E5E7EB' },
  inactiveChipText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },

  categoryTitleText: { fontFamily: fonts.headline, fontSize: 26, color: '#1A1A1A', marginTop: 8, paddingHorizontal: 20 },
  results: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', marginVertical: 12, paddingHorizontal: 20 },
  boldText: { fontFamily: fonts.bodyBold, color: '#1A1A1A' },
  
  skeletonCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', padding: 12, borderRadius: 16, borderWidth: 1, borderColor: '#F3F4F6' },

  emptyStateContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 80, paddingHorizontal: 20 },
  emptyStateIconBg: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyStateTitle: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A', marginBottom: 8, textAlign: 'center' },
  emptyStateSubtitle: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  clearSearchBtn: { backgroundColor: 'rgba(0, 102, 255, 0.1)', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  clearSearchBtnText: { fontFamily: fonts.bodyBold, fontSize: 14, color: HEADER_BLUE },

  modernCard: { backgroundColor: '#FFFFFF', borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB', flexDirection: 'row', padding: 12, ...cardShadow },
  modernCardImageWrap: { width: 90, height: 115, borderRadius: 12, backgroundColor: '#F3F4F6', overflow: 'hidden' },
  modernCardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  modernCardContent: { flex: 1, marginLeft: 12, justifyContent: 'center', overflow: 'hidden' },
  modernCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  modernCardTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#111827', flexShrink: 1, paddingRight: 8 },
  saveClick: { padding: 2 },

  modernRatingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2, gap: 4 },
  modernRatingText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  modernDot: { fontSize: 10, color: '#D1D5DB' },
  modernCategory: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', flexShrink: 1 },

  modernMetaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2, gap: 4 },
  modernDistance: { fontFamily: fonts.body, fontSize: 13, color: '#9CA3AF', flexShrink: 1 },
  modernPrice: { fontFamily: fonts.bodyBold, fontSize: 13, color: HEADER_BLUE },

  infoRowIcon: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  infoRowText: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', flexShrink: 1 },

  modernTagsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  modernTag: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, gap: 4 },
  modernTagText: { fontFamily: fonts.bodyBold, fontSize: 10, textTransform: 'uppercase' },
});