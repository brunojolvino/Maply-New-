import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Animated, View, Text, StyleSheet, ScrollView, TextInput, Pressable, Image, Platform, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// Componentes e Contextos
import FiltrosModal from '../../components/FiltrosModal';
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { useTabBar } from './_layout';
import { useDrawer } from '../../contexts/DrawerContext';
import { searchService } from '../../services/searchService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 40; // 20 de margem de cada lado

const HEADER_BLUE = '#0066FF';
const HEADER_MAX_HEIGHT_BASE = 130; 
const HEADER_MIN_HEIGHT_BASE = 65;  

// ------------------------------------------------------------------
// SUBCOMPONENTE: CARD PREMIUM COM CARROSSEL REAL E SOMBRA INTENSA
// ------------------------------------------------------------------
const PremiumCard = ({ p, colors, styles }: any) => {
  const [activeImg, setActiveImg] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  // Simulamos 3 imagens para demonstrar o carrossel a funcionar
  const images = [
    p?.image || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517646287270-a569ca4b34cc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=800&q=80'
  ];

  const handleScroll = (e: any) => {
    const slide = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
    if (slide !== activeImg) setActiveImg(slide);
  };

  const navigateToDetails = () => {
    router.push({ pathname: '/prestador/[id]', params: { id: p?.id, name: p?.name } });
  };

  return (
    <View style={styles.premiumCardContainer}>
      <View style={styles.premiumCardInner}>
        
        {/* CARROSSEL DE IMAGENS NATIVO */}
        <View style={styles.carouselContainer}>
          <ScrollView 
            horizontal 
            pagingEnabled 
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScroll}
            snapToInterval={CARD_WIDTH}
            decelerationRate="fast"
            style={{ flex: 1 }}
          >
            {images.map((img, i) => (
              // ERRO CORRIGIDO AQUI: Remoção do activeOpacity
              <Pressable key={i} onPress={navigateToDetails}>
                <Image source={{ uri: img }} style={styles.carouselImage} />
              </Pressable>
            ))}
          </ScrollView>
          
          {/* BOTÃO DE FAVORITO FLUTUANTE (NA ESQUERDA) */}
          <Pressable style={styles.favoriteBtn} onPress={() => setIsFavorite(!isFavorite)}>
            <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={20} color={isFavorite ? "#FF4444" : "#FFFFFF"} />
          </Pressable>

          {/* SELO DE AVALIAÇÃO COM ESTRELA AMARELA (NA DIREITA) */}
          <View style={styles.premiumRatingBadge} pointerEvents="none">
            <MaterialIcons name="star" size={14} color="#fcd400" />
            <Text style={styles.premiumRatingText}>{p?.rating?.toFixed?.(1) ?? '0.0'}</Text>
          </View>

          {/* DOTS (BOLINHAS) DE PAGINAÇÃO DO CARROSSEL */}
          <View style={styles.paginationDots} pointerEvents="none">
            {images.map((_, i) => (
              <View key={i} style={[styles.dot, i === activeImg && styles.activeDot]} />
            ))}
          </View>
        </View>

        {/* CONTEÚDO INFERIOR DO CARD (Clicável) */}
        <Pressable style={styles.cardContent} onPress={navigateToDetails}>
          <View style={styles.cardHeader}>
            <Text style={styles.placeTitle} numberOfLines={1}>{p?.name}</Text>
            {p?.price ? (
              <Text style={styles.placePrice}>{p.price}</Text>
            ) : (
              <View style={styles.budgetBadge}><Text style={styles.budgetText}>Orçamento</Text></View>
            )}
          </View>

          <View style={styles.metaRow}>
            <MaterialIcons name="place" size={14} color={colors.onSurfaceVariant} />
            <Text style={styles.placeMeta}>{p?.distance} • {p?.category || p?.subtitle}</Text>
          </View>

          {/* BOTÕES DE AÇÃO RESTAURADOS (Ver Detalhes + Mapa) */}
          <View style={styles.actionsContainer}>
            <View style={styles.detailsBtn}>
              <Text style={styles.detailsText}>Ver detalhes</Text>
              <MaterialIcons name="chevron-right" size={18} color={HEADER_BLUE} />
            </View>
            <Pressable style={styles.mapIconBtn} onPress={(e) => e.stopPropagation()}>
              <MaterialIcons name="map" size={20} color="#000000" />
            </Pressable>
          </View>
        </Pressable>

      </View>
    </View>
  );
};

export default function Buscar() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const insets = useSafeAreaInsets();
  
  const params = useLocalSearchParams();
  const category = params.category as string | undefined; 
  
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [resultsPage, setResultsPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [filteredResults, setFilteredResults] = useState<any[]>([]);
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  const { openDrawer } = useDrawer();
  const { hideTabBar, showTabBar } = useTabBar();

  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);

  const loadProviders = useCallback(
    async (page = 1, append = false) => {
      try {
        if (append) setIsFetchingMore(true);
        else setIsLoading(true);
        setSearchError(null);

        const response = await searchService.searchProviders({
          term: searchQuery || undefined,
          category: category || undefined,
          page,
          limit: 10,
        });

        if (response.error) {
          setSearchError(response.error);
          return;
        }

        const mapped = (response.items || []).map((p: any) => ({
          id: p.id,
          name: p.business_name,
          rating: Number(p.average_rating || 0),
          subtitle: p.description || 'Prestador profissional',
          category: p.category_main || 'Serviços',
          distance: p.location_text || 'Próximo de você',
          price: p.min_price ? `R$ ${Number(p.min_price).toFixed(2)}` : 'Sob consulta',
          image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
        }));

        setFilteredResults((prev) => (append ? [...prev, ...mapped] : mapped));
        setHasNextPage(response.hasNextPage);
        setResultsPage(response.page);
      } finally {
        setIsLoading(false);
        setIsFetchingMore(false);
      }
    },
    [searchQuery, category],
  );

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ]),
    ).start();

    loadProviders(1, false);
  }, [loadProviders]);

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

  return (
    <View style={styles.containerWholeScreen}>
      <StatusBar style="light" />
      <FiltrosModal visible={filtersOpen} onClose={() => setFiltersOpen(false)} />
      <View style={styles.topBlueBackground} />

      <Animated.ScrollView 
        contentContainerStyle={[styles.scroll, { paddingTop: HEADER_MAX_HEIGHT + 10 }]} 
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
      >
        <View style={styles.whiteContainer}>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
            <Pressable style={styles.activeChip} onPress={() => setFiltersOpen(true)}>
              <MaterialIcons name="tune" size={18} color="#FFFFFF" />
              <Text style={styles.activeChipText}>Filtros</Text>
            </Pressable>
            <Pressable style={styles.inactiveChip}>
              <Text style={styles.inactiveChipText}>Aberto agora</Text>
            </Pressable>
            <Pressable style={styles.inactiveChip}>
              <MaterialIcons name="star" size={14} color="#6B7280" style={{marginRight: 2}} />
              <Text style={styles.inactiveChipText}>Melhor avaliados</Text>
            </Pressable>
            <Pressable style={styles.inactiveChip}>
              <Text style={styles.inactiveChipText}>Ao domicílio</Text>
            </Pressable>
            <Pressable style={styles.inactiveChip}>
              <Text style={styles.inactiveChipText}>Mais próximos</Text>
            </Pressable>
          </ScrollView>

          {category && !searchQuery && (
            <Text style={styles.categoryTitleText}>{category}</Text>
          )}

          {isLoading ? (
            <View style={{ marginTop: 16 }}>
              <SkeletonBox width={200} height={16} borderRadius={4} style={{ marginBottom: 16 }} />
              <View style={styles.listWrap}>
                {[1, 2, 3].map(i => (
                  <View key={i} style={styles.skeletonCard}>
                    <SkeletonBox width="100%" height={220} borderRadius={0} />
                    <View style={{ padding: 16, gap: 12 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <SkeletonBox width={150} height={20} borderRadius={4} />
                        <SkeletonBox width={60} height={20} borderRadius={4} />
                      </View>
                      <SkeletonBox width={200} height={14} borderRadius={4} />
                      <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                        <SkeletonBox width="80%" height={44} borderRadius={14} />
                        <SkeletonBox width={48} height={48} borderRadius={14} />
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : filteredResults.length === 0 ? (
            <View style={styles.emptyStateContainer}>
              <View style={styles.emptyStateIconBg}>
                <MaterialIcons name="search-off" size={48} color="#9CA3AF" />
              </View>
              <Text style={styles.emptyStateTitle}>Nenhum resultado</Text>
              <Text style={styles.emptyStateSubtitle}>
                Não encontrámos prestadores para "{searchQuery || category}". Tente usar outros termos ou remover os filtros.
              </Text>
              <Pressable 
                style={styles.clearSearchBtn} 
                onPress={() => {
                  setSearchQuery('');
                  router.setParams({ category: '' });
                }}
              >
                <Text style={styles.clearSearchBtnText}>Limpar pesquisa</Text>
              </Pressable>
            </View>
          ) : (
            <View>
              {searchError ? (
                <View style={styles.errorBox}>
                  <MaterialIcons name="error-outline" size={16} color="#B91C1C" />
                  <Text style={styles.errorText}>{searchError}</Text>
                </View>
              ) : null}

              <Text style={styles.results}>
                Encontrámos <Text style={styles.boldText}>{filteredResults.length} serviços</Text> perto de si
              </Text>

              <View style={styles.listWrap}>
                {filteredResults.map((p: any) => (
                  <PremiumCard key={p?.id} p={p} colors={colors} styles={styles} />
                ))}
              </View>

              {hasNextPage ? (
                <Pressable style={styles.loadMoreBtn} onPress={() => loadProviders(resultsPage + 1, true)} disabled={isFetchingMore}>
                  <Text style={styles.loadMoreText}>{isFetchingMore ? 'Carregando...' : 'Carregar mais'}</Text>
                </Pressable>
              ) : null}
            </View>
          )}

        </View>
      </Animated.ScrollView>

      <Animated.View style={[styles.headerContainer, { height: scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE], outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT], extrapolate: 'clamp' }) }]}>
        <View style={{ flex: 1, marginTop: insets.top }}>
          
          <View style={styles.row1}>
            <Pressable style={[styles.iconBtn, { zIndex: 11 }]} onPress={() => { if (typeof openDrawer === 'function') openDrawer(); }}>
              <Ionicons name="menu" size={32} color="#FFFFFF" />
            </Pressable>

            <View style={styles.logoContainerAbsolute} pointerEvents="none">
              <Animated.Text style={[styles.headerLogoText, { opacity: logoOpacity }]}>
                Maply
              </Animated.Text>
            </View>
            
            <Pressable style={[styles.bellBtn, { zIndex: 11 }]} onPress={() => router.push('/notificacoes-usuario')}>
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
                placeholder={category ? `Pesquisar em ${category}...` : "O que procura hoje?"} 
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
              <View style={styles.actionDivider} />
              <Pressable style={styles.actionIconBtn} onPress={() => {/* Navegar para o mapa */}} hitSlop={8}>
                <MaterialIcons name="map" size={22} color={HEADER_BLUE} />
              </Pressable>
            </View>

          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

// ------------------------------------------------------------------
// SOMBRAS E ESTILOS
// ------------------------------------------------------------------

const topBarShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
  default: { elevation: 3 },
}) as object;

// Sombra Ultra-Difusa forte (aqui está o segredo do card flutuante)
const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.15, shadowRadius: 24 },
  default: { elevation: 12, shadowColor: '#000' },
}) as object;

const createStyles = (colors: any) => StyleSheet.create({
  containerWholeScreen: { flex: 1, backgroundColor: colors.surface },
  topBlueBackground: { position: 'absolute', top: 0, left: 0, right: 0, height: '50%', backgroundColor: HEADER_BLUE },
  headerContainer: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: HEADER_BLUE, zIndex: 1000, overflow: 'hidden' },
  
  row1: { position: 'absolute', top: 12, left: 20, right: 20, height: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 },
  row2: { position: 'absolute', top: 72, height: 48, backgroundColor: '#FFFFFF', borderRadius: 24, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, ...topBarShadow },
  
  logoContainerAbsolute: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', zIndex: -1 },
  headerLogoText: { fontFamily: fonts.headline, fontSize: 32, color: '#FFFFFF' },
  
  iconBtn: { padding: 4 },
  bellBtn: { position: 'relative', padding: 4 },
  bellBadge: { position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF4444', borderWidth: 1.5, borderColor: HEADER_BLUE },
  
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.onSurface, padding: 0, height: '100%' },
  
  rightActionsRow: { flexDirection: 'row', alignItems: 'center', paddingLeft: 8 },
  actionIconBtn: { paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  actionDivider: { width: 1, height: 24, backgroundColor: '#E5E7EB', marginHorizontal: 4 },
  
  scroll: { flexGrow: 1, paddingBottom: 120 },
  whiteContainer: { flex: 1, backgroundColor: colors.surface, paddingHorizontal: 20, paddingTop: 16, minHeight: 600 },
  
  chipsScroll: { paddingBottom: 16, gap: 10, marginTop: 4 },
  activeChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0066FF', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 24, gap: 6 },
  activeChipText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FFFFFF' },
  inactiveChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceContainer, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 24, borderWidth: 1, borderColor: colors.outlineVariant },
  inactiveChipText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.onSurfaceVariant },

  categoryTitleText: { fontFamily: fonts.headline, fontSize: 26, color: colors.primary, marginTop: 8 },
  results: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', marginVertical: 12 },
  boldText: { fontFamily: fonts.bodyBold, color: '#1A1A1A' },
  listWrap: { gap: 24 },
  
  skeletonCard: { backgroundColor: '#FFFFFF', borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#F3F4F6' },

  emptyStateContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 80, paddingHorizontal: 20 },
  emptyStateIconBg: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.surfaceContainer, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyStateTitle: { fontFamily: fonts.headline, fontSize: 20, color: colors.primary, marginBottom: 8, textAlign: 'center' },
  emptyStateSubtitle: { fontFamily: fonts.body, fontSize: 14, color: colors.onSurfaceVariant, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  clearSearchBtn: { backgroundColor: 'rgba(0, 102, 255, 0.1)', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  clearSearchBtnText: { fontFamily: fonts.bodyBold, fontSize: 14, color: HEADER_BLUE },
  errorBox: {
    marginBottom: 12,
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
  loadMoreBtn: { marginTop: 16, alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10, backgroundColor: 'rgba(0, 102, 255, 0.1)' },
  loadMoreText: { fontFamily: fonts.bodyBold, fontSize: 13, color: HEADER_BLUE },

  // ESTILOS DO PREMIUM CARD
  premiumCardContainer: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 24, 
    ...ultraShadow, 
  },
  premiumCardInner: {
    borderRadius: 24,
    overflow: 'hidden', 
    backgroundColor: '#FFFFFF'
  },
  carouselContainer: { height: 220, position: 'relative', backgroundColor: colors.surfaceContainer },
  carouselImage: { width: CARD_WIDTH, height: 220, resizeMode: 'cover' },
  
  premiumRatingBadge: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 4, zIndex: 10 },
  premiumRatingText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#111827' },
  
  favoriteBtn: { position: 'absolute', top: 12, left: 12, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  
  paginationDots: { position: 'absolute', bottom: 12, flexDirection: 'row', alignSelf: 'center', gap: 6, zIndex: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  activeDot: { width: 14, backgroundColor: '#FFFFFF' },

  cardContent: { padding: 16, gap: 6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  placeTitle: { fontFamily: fonts.headline, fontSize: 19, color: '#111827', flex: 1, paddingRight: 8 },
  placePrice: { fontFamily: fonts.bodyBold, fontSize: 15, color: HEADER_BLUE },
  budgetBadge: { backgroundColor: 'rgba(0, 102, 255, 0.08)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  budgetText: { fontFamily: fonts.bodyBold, fontSize: 12, color: HEADER_BLUE },
  
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  placeMeta: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280' },

  actionsContainer: { marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  detailsBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 16, backgroundColor: 'rgba(0, 102, 255, 0.08)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(0, 102, 255, 0.15)' },
  detailsText: { fontFamily: fonts.bodyBold, fontSize: 13, color: HEADER_BLUE },
  mapIconBtn: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.surfaceContainer, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.outlineVariant },
});