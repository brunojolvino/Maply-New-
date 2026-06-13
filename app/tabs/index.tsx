import React, { useRef, useEffect, useState } from 'react';
import { Animated, View, Text, StyleSheet, ScrollView, TextInput, Pressable, Image, Platform, Dimensions, Modal, Alert, DeviceEventEmitter } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import * as Location from 'expo-location';
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { places } from '../../constants/mockData';
import { useTabBar } from './_layout';
import { useDrawer } from '../../contexts/DrawerContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HEADER_BLUE = '#0066FF';
const HEADER_MAX_HEIGHT_BASE = 130; 
const HEADER_MIN_HEIGHT_BASE = 65;  

const EMERGENCIES = [
  { id: 'e1', label: 'Chaveiro 24h', icon: 'vpn-key', color: '#EF4444', bg: '#FEE2E2' },
  { id: 'e2', label: 'Vazamento', icon: 'water-drop', color: '#3B82F6', bg: '#DBEAFE' },
  { id: 'e3', label: 'Pane Elétrica', icon: 'bolt', color: '#F59E0B', bg: '#FEF3C7' },
  { id: 'e4', label: 'Reboque', icon: 'car-repair', color: '#8B5CF6', bg: '#EDE9FE' },
];

const CATEGORIES = [
  { id: 'rest', label: 'Restaurantes', emoji: '🍽️' },
  { id: 'farm', label: 'Farmácias', emoji: '💊' },
  { id: 'serv', label: 'Serviços', emoji: '🔧' },
  { id: 'merc', label: 'Mercados', emoji: '🛒' },
  { id: 'post', label: 'Postos', emoji: '⛽' },
  { id: 'pet', label: 'Pet Shops', emoji: '🐶' },
];

const REVIEWS = [
  { id: '1', name: 'Ana Souza', avatar: 'https://randomuser.me/api/portraits/women/12.jpg', text: 'O João chegou em 10 minutos e resolveu o vazamento. Profissional super educado, recomendo de olhos fechados!', place: 'João Encanador', rating: 5 },
  { id: '2', name: 'Carlos M.', avatar: 'https://randomuser.me/api/portraits/men/11.jpg', text: 'Melhor hambúrguer artesanal da região. Chegou quentinho, bem embalado e antes do prazo previsto.', place: 'Burger House', rating: 5 },
  { id: '3', name: 'Beatriz L.', avatar: 'https://randomuser.me/api/portraits/women/33.jpg', text: 'A faxina da Maria deixou minha casa brilhando. Muito caprichosa e atenta aos detalhes.', place: 'Maria Diarista', rating: 5 },
];

// 🚀 ADICIONADO: A propriedade 'action' indica para onde o botão vai redirecionar
const PROMO_BANNERS = [
  { id: 'p1', title: 'Torne-se um prestador', subtitle: 'Aumente sua renda oferecendo seus serviços para milhares de clientes na região.', cta: 'Cadastrar agora', btnColor: '#0066FF', image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80', action: '/auth/cadastro' },
  { id: 'p2', title: 'Seja um prestador Premium', subtitle: 'Destaque seu perfil no topo das buscas e receba um selo de confiança exclusivo.', cta: 'Ver planos Premium', btnColor: '#8B5CF6', image: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=800&q=80', action: '/premium' },
  { id: 'p3', title: 'Serviços Premium', subtitle: 'Encontre os melhores profissionais na sua região ou perto de você.', cta: 'Explorar serviços', btnColor: '#10B981', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=80', action: '/explorar' }
];

export default function Index() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const insets = useSafeAreaInsets();
  const { hideTabBar, showTabBar } = useTabBar();
  const { openDrawer } = useDrawer();

  const [isLoading, setIsLoading] = useState(true);
  const [localAtual, setLocalAtual] = useState('Goiânia, GO'); // Modificado para aceitar endereços completos
  const [modalLocalVisible, setModalLocalVisible] = useState(false);

  const pulseAnim = useRef(new Animated.Value(0.4)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const bannerScrollX = useRef(new Animated.Value(0)).current;

  // 🚀 RECEPTOR DO SINAL DO MAPA: Agora prioriza o 'endereco' completo antes da cidade
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('updateLocation', (data) => {
      if (data.endereco) {
        setLocalAtual(data.endereco);
      } else if (data.cidade) {
        setLocalAtual(data.cidade);
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 800, useNativeDriver: true })
      ])
    ).start();

    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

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

  // 🚀 ATUALIZADO: Trazendo o endereço completo do GPS
  const obterLocalizacaoGPS = async () => {
    setModalLocalVisible(false);
    setLocalAtual('Buscando GPS...');
    
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Precisamos do GPS para encontrar sua localização.');
        setLocalAtual('Goiânia, GO');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      let geocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        // Formata igual ao mapa (Rua, Bairro - Cidade, Estado)
        const formatado = `${place.street || place.name || 'Endereço desconhecido'}${place.district ? `, ${place.district}` : ''} - ${place.city || place.subregion || ''}, ${place.region || ''}`;
        setLocalAtual(formatado);
      } else {
        setLocalAtual('Localização Encontrada');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível encontrar o sinal do GPS.');
      setLocalAtual('Goiânia, GO');
    }
  };

  const HEADER_MAX_HEIGHT = HEADER_MAX_HEIGHT_BASE + insets.top;
  const HEADER_MIN_HEIGHT = HEADER_MIN_HEIGHT_BASE + insets.top;
  const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT; 

  const logoOpacity = scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE * 0.4], outputRange: [1, 0], extrapolate: 'clamp' });
  const searchTranslateY = scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE], outputRange: [0, -60], extrapolate: 'clamp' });
  const searchMargin = scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE], outputRange: [20, 64], extrapolate: 'clamp' });

  const SkeletonBox = ({ width, height, borderRadius, style }: any) => (
    <Animated.View style={[{ width, height, borderRadius, backgroundColor: '#E5E7EB', opacity: pulseAnim }, style]} />
  );

  const renderCompactList = (data: any[], type: 'perto' | 'alta' | 'recomendado' | 'recentes') => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.compactListScroll}>
      {data.map((p: any, index: number) => (
        <Pressable key={`${p?.id}-${type}-${index}`} style={styles.compactCard} onPress={() => router.push({ pathname: '/prestador/[id]', params: { id: p?.id, name: p?.name } })}>
          <View style={styles.compactImageWrap}>
            <Image source={{ uri: p?.image }} style={styles.compactImage} />
            <View style={styles.compactRatingBadge}>
              <MaterialIcons name="star" size={12} color="#fcd400" />
              <Text style={styles.compactRatingText}>{p?.rating?.toFixed?.(1) ?? '0.0'}</Text>
            </View>
            {type === 'alta' && index === 0 && (
              <View style={styles.sponsoredBadge}><Text style={styles.sponsoredText}>Patrocinado</Text></View>
            )}
          </View>
          <View style={styles.compactContent}>
            <Text style={styles.compactTitle} numberOfLines={1}>{p?.name}</Text>
            {type === 'recomendado' && index === 1 && (
              <View style={[styles.trustBadge, { backgroundColor: '#10B981' }]}><Ionicons name="flash" size={10} color="#FFF" /><Text style={styles.trustText}>Responde rápido</Text></View>
            )}
            {type === 'perto' && index === 0 && (
              <View style={[styles.trustBadge, { backgroundColor: '#8B5CF6' }]}><Ionicons name="shield-checkmark" size={10} color="#FFF" /><Text style={styles.trustText}>Mais contratado</Text></View>
            )}
            <View style={[styles.compactRow, { marginTop: 4 }]}>
              {p?.price ? <Text style={styles.compactPrice}>{p.price}</Text> : <View style={styles.compactBudgetBadge}><Text style={styles.compactBudgetText}>Orçamento</Text></View>}
            </View>
            <View style={styles.compactMetaRow}>
              <MaterialIcons name="place" size={12} color={colors.onSurfaceVariant} />
              <Text style={styles.compactMetaText} numberOfLines={1}>{p?.distance} • {p?.category}</Text>
            </View>
            <View style={styles.compactActions}>
              <View style={styles.compactDetailsBtn}><Text style={styles.compactDetailsText}>Detalhes</Text></View>
              <Pressable style={styles.compactMapBtn} onPress={(e) => e.stopPropagation()}><MaterialIcons name="map" size={16} color="#000" /></Pressable>
            </View>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.containerWholeScreen}>
      <StatusBar style="light" />
      <View style={styles.topBlueBackground} />

      <Animated.ScrollView 
        contentContainerStyle={[styles.scroll, { paddingTop: HEADER_MAX_HEIGHT + 10 }]} 
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
      >
        <View style={styles.whiteContainer}>
          
          <Pressable style={styles.locationHeader} onPress={() => setModalLocalVisible(true)}>
            <View style={styles.locationIconBg}>
              <Ionicons name="location-sharp" size={20} color={HEADER_BLUE} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.locationLabelText}>Entregar em / Buscando em</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.locationMainText} numberOfLines={1}>{localAtual}</Text>
                <MaterialIcons name="keyboard-arrow-down" size={20} color={HEADER_BLUE} />
              </View>
            </View>
          </Pressable>

          {isLoading ? (
            <View>
              <View style={{ paddingHorizontal: 20, marginTop: 28, marginBottom: 12 }}>
                 <SkeletonBox width={160} height={20} borderRadius={4} />
                 <SkeletonBox width={220} height={14} borderRadius={4} style={{ marginTop: 6 }} />
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
                 {[1, 2, 3, 4].map(i => <SkeletonBox key={i} width={130} height={42} borderRadius={21} />)}
              </ScrollView>
              <View style={[styles.sectionHeader, { marginTop: 24 }]}><SkeletonBox width={120} height={24} borderRadius={4} /></View>
              <View style={{ flexDirection: 'row', paddingHorizontal: 20, gap: 12 }}>
                {[1, 2, 3, 4].map(i => <View key={i} style={{ alignItems: 'center', gap: 8 }}><SkeletonBox width={70} height={70} borderRadius={20} /><SkeletonBox width={50} height={12} borderRadius={4} /></View>)}
              </View>
              <View style={{ paddingHorizontal: 20, marginTop: 32 }}>
                <SkeletonBox width={SCREEN_WIDTH - 40} height={160} borderRadius={20} />
              </View>
              <View style={[styles.sectionHeader, { marginTop: 32 }]}><SkeletonBox width={160} height={24} borderRadius={4} /></View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}>
                {[1, 2].map(i => <SkeletonBox key={i} width={160} height={220} borderRadius={16} />)}
              </ScrollView>
            </View>
          ) : (
            <View>
              <View style={styles.emergencyHeader}>
                <View style={styles.emergencyTitleRow}>
                  <View style={styles.emergencyPulse} />
                  <Text style={styles.emergencyTitle}>Precisa para agora?</Text>
                </View>
                <Text style={styles.emergencySub}>Profissionais de plantão disponíveis de imediato</Text>
              </View>
              
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.emergencyScroll}>
                {EMERGENCIES.map((item) => (
                  <Pressable 
                    key={item.id} 
                    style={[styles.emergencyChip, { backgroundColor: item.bg, borderColor: item.color + '40' }]}
                    onPress={() => router.push({ pathname: '/tabs/buscar', params: { category: item.label, urgent: 'true', location: localAtual } })}
                  >
                    <MaterialIcons name={item.icon as any} size={18} color={item.color} />
                    <Text style={[styles.emergencyChipText, { color: item.color }]}>{item.label}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={[styles.sectionHeader, { marginTop: 24 }]}>
                <Text style={styles.sectionTitle}>Categorias</Text>
                <Pressable onPress={() => router.push('/categorias')}><Text style={styles.linkText}>Ver todas</Text></Pressable>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
                {CATEGORIES.map((c) => (
                  <Pressable key={c.id} style={styles.catItem} onPress={() => router.push({ pathname: '/tabs/buscar', params: { category: c.label, location: localAtual } })}>
                    <View style={styles.catCard}><Text style={styles.catEmoji}>{c.emoji}</Text></View>
                    <Text style={styles.catLabel} numberOfLines={1}>{c.label}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={styles.promoCarouselContainer}>
                <Animated.ScrollView 
                  horizontal 
                  pagingEnabled 
                  showsHorizontalScrollIndicator={false} 
                  onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: bannerScrollX } } }], { useNativeDriver: false })}
                  scrollEventThrottle={16}
                >
                  {PROMO_BANNERS.map((banner) => (
                    // 🚀 ATUALIZADO: Action do clique configurado
                    <Pressable 
                      key={banner.id} 
                      style={styles.promoCardPaging}
                      onPress={() => {
                        if (banner.action) router.push(banner.action as any);
                      }}
                    >
                      <Image source={{ uri: banner.image }} style={StyleSheet.absoluteFillObject} />
                      <LinearGradient colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.85)']} style={StyleSheet.absoluteFillObject} />
                      <View style={styles.promoBottom}>
                        <Text style={styles.promoTitle}>{banner.title}</Text>
                        <Text style={styles.promoSubtitle}>{banner.subtitle}</Text>
                        <View style={[styles.promoBtn, { backgroundColor: banner.btnColor }]}>
                          <Text style={styles.promoBtnText}>{banner.cta}</Text>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </Animated.ScrollView>
                
                <View style={styles.paginationContainer}>
                  {PROMO_BANNERS.map((_, i) => {
                    const dotWidth = bannerScrollX.interpolate({
                      inputRange: [(i - 1) * (SCREEN_WIDTH - 40), i * (SCREEN_WIDTH - 40), (i + 1) * (SCREEN_WIDTH - 40)],
                      outputRange: [8, 16, 8],
                      extrapolate: 'clamp'
                    });
                    const dotColor = bannerScrollX.interpolate({
                      inputRange: [(i - 1) * (SCREEN_WIDTH - 40), i * (SCREEN_WIDTH - 40), (i + 1) * (SCREEN_WIDTH - 40)],
                      outputRange: ['#E5E7EB', HEADER_BLUE, '#E5E7EB'],
                      extrapolate: 'clamp'
                    });
                    return <Animated.View key={i} style={[styles.dot, { width: dotWidth, backgroundColor: dotColor }]} />;
                  })}
                </View>
              </View>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Vistos Recentemente</Text>
                <MaterialIcons name="history" size={24} color="#9CA3AF" />
              </View>
              {renderCompactList((places ?? []).slice(0, 3), 'recentes')}

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Perto de Você</Text>
                <MaterialIcons name="chevron-right" size={24} color={HEADER_BLUE} />
              </View>
              {renderCompactList(places ?? [], 'perto')}

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>O que dizem na região</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.reviewsScroll}>
                {REVIEWS.map(r => (
                  <View key={r.id} style={styles.reviewCard}>
                    <View style={{ flexDirection: 'row', gap: 2, marginBottom: 8 }}>
                      {[1,2,3,4,5].map(i => <MaterialIcons key={i} name="star" size={16} color="#fcd400" />)}
                    </View>
                    <Text style={styles.reviewText} numberOfLines={3}>"{r.text}"</Text>
                    <View style={styles.reviewUserRow}>
                      <Image source={{ uri: r.avatar }} style={styles.reviewAvatar} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.reviewUserName}>{r.name}</Text>
                        <Text style={styles.reviewPlaceName}>Avaliando: {r.place}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </ScrollView>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Em Alta na Região</Text>
                <MaterialIcons name="chevron-right" size={24} color={HEADER_BLUE} />
              </View>
              {renderCompactList([...(places ?? [])].reverse(), 'alta')}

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
              <Animated.Text style={[styles.headerLogoText, { opacity: logoOpacity }]}>Maply</Animated.Text>
            </View>
            
            <Pressable style={[styles.bellBtn, { zIndex: 11 }]} onPress={() => router.push('/notificacoes-usuario')}>
              <Ionicons name="notifications-outline" size={26} color="#FFFFFF" />
              <View style={styles.bellBadge} />
            </Pressable>
          </View>

          <Animated.View style={[styles.row2, { left: searchMargin, right: searchMargin, transform: [{ translateY: searchTranslateY }] }]}>
            <MaterialIcons name="search" size={22} color="#6B7280" />
            <TextInput 
              placeholder="O que você está procurando hoje?" 
              placeholderTextColor="#9CA3AF" 
              style={styles.searchInput}
              onFocus={() => router.push({ pathname: '/tabs/buscar', params: { location: localAtual } })}
            />
          </Animated.View>
        </View>
      </Animated.View>

      <Modal visible={modalLocalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalLocalVisible(false)}>
        <View style={{ flex: 1, backgroundColor: '#F8F9FE', paddingTop: Platform.OS === 'ios' ? 20 : 40 }}>
          
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setModalLocalVisible(false)} hitSlop={15} style={{ padding: 8 }}>
              <MaterialIcons name="close" size={28} color="#1A1A1A" />
            </Pressable>
            <Text style={styles.modalTitle}>Onde você está?</Text>
            <View style={{ width: 44 }} />
          </View>

          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 10 }}>
            
            <View style={{ zIndex: 9999, height: 60 }}>
              <GooglePlacesAutocomplete
                placeholder="Digite seu endereço completo..."
                fetchDetails={false}
                enablePoweredByContainer={false}
                onPress={(data) => {
                  setLocalAtual(data.description);
                  setModalLocalVisible(false);
                }}
                query={{
                  key: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
                  language: 'pt-BR',
                  components: 'country:br'
                  // 🚀 ATUALIZADO: "types" foi removido. Agora ele aceita Ruas e Endereços completos!
                }}
                styles={{
                  textInputContainer: { backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 5 },
                  textInput: { height: 50, fontFamily: fonts.bodyBold, fontSize: 16, color: '#1A1A1A', backgroundColor: 'transparent' },
                  listView: { position: 'absolute', top: 55, left: 0, right: 0, borderRadius: 12, backgroundColor: '#FFF', elevation: 5, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, zIndex: 9999 },
                  row: { paddingVertical: 15, paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
                  description: { fontFamily: fonts.body, fontSize: 15, color: '#1A1A1A' }
                }}
              />
            </View>

            <View style={styles.actionButtonsContainer}>
              <Pressable style={styles.actionBtn} onPress={obterLocalizacaoGPS}>
                <MaterialIcons name="my-location" size={22} color={HEADER_BLUE} />
                <View>
                  <Text style={styles.actionBtnTitle}>Usar localização atual</Text>
                  <Text style={styles.actionBtnSub}>Buscar via GPS do aparelho</Text>
                </View>
              </Pressable>

              <Pressable style={styles.actionBtn} onPress={() => { setModalLocalVisible(false); router.push({ pathname: '/mapa', params: { origem: 'home' } }); }}>
                <MaterialIcons name="map" size={22} color={HEADER_BLUE} />
                <View>
                  <Text style={styles.actionBtnTitle}>Selecionar no mapa</Text>
                  <Text style={styles.actionBtnSub}>Mover o pino manualmente</Text>
                </View>
              </Pressable>
            </View>

          </View>
        </View>
      </Modal>

    </View>
  );
}

const shadow = Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 }, default: { elevation: 6 } }) as object;
const lightShadow = Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 }, default: { elevation: 2 } }) as object;

const createStyles = (colors: any) => StyleSheet.create({
  containerWholeScreen: { flex: 1, backgroundColor: colors.surface },
  topBlueBackground: { position: 'absolute', top: 0, left: 0, right: 0, height: '50%', backgroundColor: HEADER_BLUE },
  headerContainer: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: HEADER_BLUE, zIndex: 1000, overflow: 'hidden' },
  
  row1: { position: 'absolute', top: 12, left: 20, right: 20, height: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 },
  row2: { position: 'absolute', top: 72, height: 48, backgroundColor: '#FFFFFF', borderRadius: 24, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 10, ...shadow },
  
  logoContainerAbsolute: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  headerLogoText: { fontFamily: fonts.headline, fontSize: 32, color: '#FFFFFF', textAlign: 'center' },
  
  iconBtn: { padding: 4 },
  bellBtn: { position: 'relative', padding: 4 },
  bellBadge: { position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF4444', borderWidth: 1.5, borderColor: HEADER_BLUE },
  searchInput: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: '#1A1A1A', padding: 0 },
  
  scroll: { flexGrow: 1, paddingBottom: 120 },
  whiteContainer: { flex: 1, backgroundColor: colors.surface, paddingTop: 16, minHeight: 500 },
  
  locationHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 8, gap: 12 },
  locationIconBg: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0, 102, 255, 0.1)', alignItems: 'center', justifyContent: 'center' },
  locationLabelText: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.onSurfaceVariant, textTransform: 'uppercase', letterSpacing: 0.5 },
  locationMainText: { fontFamily: fonts.headline, fontSize: 16, color: colors.primary, marginRight: 4 },

  emergencyHeader: { paddingHorizontal: 20, marginTop: 16, marginBottom: 12 },
  emergencyTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  emergencyPulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444' },
  emergencyTitle: { fontFamily: fonts.headline, fontSize: 17, color: '#1A1A1A' },
  emergencySub: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2, paddingLeft: 16 },
  emergencyScroll: { paddingHorizontal: 20, gap: 12 },
  emergencyChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 24, borderWidth: 1 },
  emergencyChipText: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 0.3 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 32, marginBottom: 16 },
  sectionTitle: { fontFamily: fonts.headline, fontSize: 22, color: colors.primary },
  linkText: { fontFamily: fonts.bodyBold, fontSize: 14, color: HEADER_BLUE },
  hScroll: { paddingHorizontal: 20, gap: 12 },
  
  catItem: { alignItems: 'center', width: 75 },
  catCard: { width: 70, height: 70, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.outlineVariant, alignItems: 'center', justifyContent: 'center', ...lightShadow },
  catEmoji: { fontSize: 30 },
  catLabel: { marginTop: 8, fontFamily: fonts.bodyBold, fontSize: 12, color: colors.primary },

  promoCarouselContainer: { marginTop: 24, marginBottom: 8 },
  promoCardPaging: { width: SCREEN_WIDTH - 40, height: 160, borderRadius: 20, overflow: 'hidden', marginHorizontal: 20, ...shadow },
  promoBottom: { position: 'absolute', bottom: 16, left: 16, right: 16 },
  promoTitle: { fontFamily: fonts.headline, fontSize: 20, color: '#FFFFFF', marginBottom: 4 },
  promoSubtitle: { fontFamily: fonts.body, fontSize: 13, color: 'rgba(255,255,255,0.9)', marginBottom: 12 },
  promoBtn: { alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  promoBtnText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#FFFFFF' },
  paginationContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 12, gap: 6 },
  dot: { height: 6, borderRadius: 3 },

  compactListScroll: { paddingHorizontal: 20, gap: 16, paddingBottom: 10 },
  compactCard: { width: 160, backgroundColor: colors.white, borderRadius: 16, overflow: 'hidden', ...lightShadow },
  compactImageWrap: { position: 'relative' },
  compactImage: { width: '100%', height: 110, backgroundColor: colors.surfaceContainer },
  compactRatingBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: '#fff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 2 },
  compactRatingText: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.onSurface },
  sponsoredBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  sponsoredText: { fontFamily: fonts.bodyBold, fontSize: 9, color: '#FFF', textTransform: 'uppercase' },
  trustBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, gap: 4, marginTop: 2 },
  trustText: { fontFamily: fonts.bodyBold, fontSize: 9, color: '#FFF', textTransform: 'uppercase' },
  compactContent: { padding: 12, gap: 4 },
  compactTitle: { fontFamily: fonts.headline, fontSize: 14, color: colors.primary },
  compactRow: { flexDirection: 'row', alignItems: 'center' },
  compactPrice: { fontFamily: fonts.bodyBold, fontSize: 13, color: HEADER_BLUE },
  compactBudgetBadge: { backgroundColor: colors.surfaceContainer, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  compactBudgetText: { fontFamily: fonts.bodyBold, fontSize: 10, color: colors.onSurfaceVariant },
  compactMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  compactMetaText: { fontFamily: fonts.body, fontSize: 11, color: colors.onSurfaceVariant, flex: 1 },
  compactActions: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  compactDetailsBtn: { flex: 1, backgroundColor: 'rgba(0, 102, 255, 0.08)', paddingVertical: 6, borderRadius: 8, alignItems: 'center' },
  compactDetailsText: { fontFamily: fonts.bodyBold, fontSize: 11, color: HEADER_BLUE },
  compactMapBtn: { width: 28, height: 28, backgroundColor: colors.surfaceContainer, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.outlineVariant },

  reviewsScroll: { paddingHorizontal: 20, gap: 16, paddingBottom: 10 },
  reviewCard: { width: 280, backgroundColor: '#FFFFFF', padding: 16, borderRadius: 20, ...lightShadow },
  reviewText: { fontFamily: fonts.body, fontSize: 13, color: colors.onSurfaceVariant, lineHeight: 20, marginBottom: 12 },
  reviewUserRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12 },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surfaceContainer },
  reviewUserName: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary },
  reviewPlaceName: { fontFamily: fonts.body, fontSize: 11, color: HEADER_BLUE },

  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB', backgroundColor: '#F8F9FE' },
  modalTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A' },
  
  actionButtonsContainer: { marginTop: 16, gap: 12, zIndex: 1 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, gap: 14, borderWidth: 1, borderColor: '#E5E7EB', elevation: 2 },
  actionBtnTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#1A1A1A' },
  actionBtnSub: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2 }
});