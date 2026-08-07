import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Animated, View, Text, StyleSheet, ScrollView, TextInput, Pressable, Image, Platform, Dimensions, Modal, Alert, DeviceEventEmitter } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import * as Location from 'expo-location';

import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { useTabBar } from './_layout';
import { useDrawer } from '../../contexts/DrawerContext';
import { supabase } from '../../services/supabaseClient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HEADER_BLUE = '#0066FF';
const HEADER_MAX_HEIGHT_BASE = 130; 
const HEADER_MIN_HEIGHT_BASE = 65;  

const EMERGENCIES = [
  { id: 'e1', label: 'Chaveiro 24h', icon: 'vpn-key', color: '#EF4444', bg: '#FEE2E2', searchCategory: 'Chaveiro' },
  { id: 'e2', label: 'Vazamento', icon: 'water-drop', color: '#3B82F6', bg: '#DBEAFE', searchCategory: 'Encanador' },
  { id: 'e3', label: 'Pane Elétrica', icon: 'bolt', color: '#F59E0B', bg: '#FEF3C7', searchCategory: 'Eletricista' },
  { id: 'e4', label: 'Reboque', icon: 'car-repair', color: '#8B5CF6', bg: '#EDE9FE', searchCategory: 'Guincho' },
];

const CATEGORIES = [
  { id: 'rest', label: 'Estética', emoji: '💅' },
  { id: 'farm', label: 'Saúde', emoji: '🩺' },
  { id: 'serv', label: 'Manutenção', emoji: '🔧' },
  { id: 'merc', label: 'Limpeza', emoji: '🧹' },
  { id: 'post', label: 'Aulas', emoji: '📚' },
  { id: 'pet', label: 'Pet', emoji: '🐶' },
];

const PROMO_BANNERS = [
  { id: 'p1', title: 'Torne-se um prestador', subtitle: 'Aumente sua renda oferecendo seus serviços.', cta: 'Cadastrar agora', btnColor: '#0066FF', image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80', action: '/auth/cadastro' },
  { id: 'p2', title: 'Seja um prestador Premium', subtitle: 'Destaque seu perfil no topo das buscas.', cta: 'Ver planos Premium', btnColor: '#8B5CF6', image: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=800&q=80', action: '/planos-assinatura' }
];

const CompactCard = ({ p, styles }: any) => {
  const [isSaved, setIsSaved] = useState(false);

  const toggleSave = (e: any) => {
    e.stopPropagation();
    setIsSaved(!isSaved);
  };

  return (
    // 🚀 ROTA CORRIGIDA PARA '/prestador' (Tela estilo iFood)
    <Pressable style={styles.compactCard} onPress={() => router.push({ pathname: '/prestador', params: { id: p?.id, name: p?.name } })}>
      
      <View style={styles.compactImageWrap}>
        <Image source={{ uri: p?.image }} style={styles.compactImage} />
        <LinearGradient colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(255,255,255,1)']} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFillObject} />
        
        <Pressable hitSlop={12} style={styles.compactSaveBtn} onPress={toggleSave}>
          <Ionicons name={isSaved ? "heart" : "heart-outline"} size={16} color={isSaved ? "#EF4444" : "#FFFFFF"} />
        </Pressable>

        <View style={styles.compactRatingBadge}>
          <MaterialIcons name="star" size={12} color="#F59E0B" />
          <Text style={styles.compactRatingText}>{p?.rating?.toFixed?.(1) ?? '0.0'}</Text>
        </View>

        {p?.is_online && !p?.bloqueado_hoje && (
          <View style={styles.plantaoBadgeImage}>
            <View style={styles.plantaoDot} />
            <Text style={styles.plantaoText}>PLANTÃO</Text>
          </View>
        )}
      </View>

      <View style={styles.compactContent}>
        <Text style={styles.compactTitle} numberOfLines={1}>{p?.name}</Text>
        
        <View style={styles.badgeRow}>
          {p?.bloqueado_hoje ? (
             <View style={[styles.statusBadge, { backgroundColor: '#FEF2F2' }]}>
               <Ionicons name="lock-closed" size={10} color="#EF4444" />
               <Text style={[styles.statusBadgeText, { color: '#EF4444' }]}>FECHADO HOJE</Text>
             </View>
          ) : p?.aberto_agora ? (
             <View style={[styles.statusBadge, { backgroundColor: '#ECFDF5' }]}>
               <Ionicons name="flash" size={10} color="#10B981" />
               <Text style={[styles.statusBadgeText, { color: '#10B981' }]}>ABERTO AGORA</Text>
             </View>
          ) : (
             <View style={[styles.statusBadge, { backgroundColor: '#FEF2F2' }]}>
               <Ionicons name="moon-outline" size={10} color="#EF4444" />
               <Text style={[styles.statusBadgeText, { color: '#EF4444' }]}>FECHADO</Text>
             </View>
          )}
        </View>

        <View style={styles.badgeRow}>
           <View style={styles.priceBadge}>
             <Text style={styles.priceBadgeText}>{p?.priceDisplay}</Text>
           </View>
        </View>

        <View style={styles.infoLineContainer}>
          <View style={styles.infoLine}>
            <Ionicons name="home-outline" size={13} color="#6B7280" />
            <Text style={styles.infoTextMulti} numberOfLines={1}>{p?.service_locations}</Text>
          </View>

          <View style={styles.infoLine}>
            <Ionicons name="wallet-outline" size={13} color="#6B7280" />
            <Text style={styles.infoTextMulti} numberOfLines={1}>{p?.payment_methods}</Text>
          </View>

          <View style={styles.infoLine}>
            <Ionicons name="location-outline" size={13} color="#6B7280" />
            <Text style={styles.infoTextMulti} numberOfLines={1}>{p?.distance}</Text>
          </View>
        </View>

      </View>
    </Pressable>
  );
};

export default function Index() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const insets = useSafeAreaInsets();
  const { hideTabBar, showTabBar } = useTabBar();
  const { openDrawer } = useDrawer();

  const [isLoading, setIsLoading] = useState(true);
  const [localAtual, setLocalAtual] = useState('Goiânia, GO'); 
  const [cidadeAtual, setCidadeAtual] = useState('Goiânia'); 
  const [modalLocalVisible, setModalLocalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');

  // 🔔 VARIÁVEL PARA CONTROLAR A BOLINHA DE NOTIFICAÇÃO
  const [hasNotifications, setHasNotifications] = useState(false); 

  const [todosPrestadores, setTodosPrestadores] = useState<any[]>([]);
  const [prestadoresPerto, setPrestadoresPerto] = useState<any[]>([]);
  const [prestadoresEmAlta, setPrestadoresEmAlta] = useState<any[]>([]);
  const [prestadoresRecentes, setPrestadoresRecentes] = useState<any[]>([]);

  const pulseAnim = useRef(new Animated.Value(0.4)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const bannerScrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('updateLocation', (data) => {
      if (data.endereco) {
        setLocalAtual(data.endereco);
        const partes = data.endereco.split('-');
        setCidadeAtual(partes[partes.length > 1 ? 1 : 0].split(',')[0].trim());
      } else if (data.cidade) {
        setLocalAtual(data.cidade);
        setCidadeAtual(data.cidade.split(',')[0].trim());
      }
    });
    return () => subscription.remove();
  }, []);

  const fetchHomeData = async (showSkeleton = true) => {
    if (showSkeleton && todosPrestadores.length === 0) setIsLoading(true);
    
    try {
      const { data: providersData, error: providersError } = await supabase.from('provider_profiles').select('*');
      if (providersError) throw providersError;

      if (providersData) {
        let ativos = providersData.filter((p: any) => {
          let avail = typeof p.availability === 'string' ? JSON.parse(p.availability) : (p.availability || {});
          return avail?.ferias_mode !== true;
        });

        if (cidadeAtual) {
          const cidadeClean = cidadeAtual.toLowerCase().trim();
          ativos = ativos.filter((p: any) => {
            const locText = p.location_text ? p.location_text.toLowerCase() : '';
            return locText.includes(cidadeClean);
          });
        }

        const mapeados = ativos.map((p: any) => {
          
          let avail = typeof p.availability === 'string' ? JSON.parse(p.availability) : (p.availability || {});
          let modes = typeof p.service_modalities === 'string' ? JSON.parse(p.service_modalities) : (p.service_modalities || {});
          let pays = typeof p.payment_methods === 'string' ? JSON.parse(p.payment_methods) : (p.payment_methods || {});

          let payArr: string[] = [];
          if (pays.pix) payArr.push('PIX');
          if (pays.credito || pays.crédito) payArr.push('Crédito');
          if (pays.debito || pays.débito) payArr.push('Débito');
          if (pays.dinheiro) payArr.push('Dinheiro');
          const payMethodsDisplay = payArr.length > 0 ? payArr.join(' • ') : 'A combinar';

          const pricingModel = String(p.pricing_model || '').toLowerCase().replace(/\s/g, '');
          const precoReal = Number(p.min_price || 0);
          
          let priceDisplay = 'Sob Orçamento';
          if (pricingModel === 'orcamento' || pricingModel === 'soborcamento' || pricingModel.includes('orc')) {
              priceDisplay = 'Sob Orçamento';
          } else if (pricingModel === 'apartir' || pricingModel.includes('partir')) {
              priceDisplay = precoReal > 0 ? `A partir de R$ ${precoReal.toFixed(2).replace('.', ',')}` : 'A partir de (Base)';
          } else if (pricingModel === 'fixo' || pricingModel === 'valoresfixos' || pricingModel.includes('fix')) {
              priceDisplay = precoReal > 0 ? `R$ ${precoReal.toFixed(2).replace('.', ',')}` : 'Valores Fixos';
          } else if (precoReal > 0) {
              priceDisplay = `R$ ${precoReal.toFixed(2).replace('.', ',')}`;
          }

          let locArr: string[] = [];
          if (modes.local || modes.meu_espaco) locArr.push('Meu espaço');
          if (modes.domicilio) locArr.push('Domicílio');
          if (modes.online) locArr.push('Online');
          const locsDisplay = locArr.length > 0 ? locArr.join(' • ') : 'Local a combinar';

          const bloqueadoHoje = avail.bloquear_hoje === true;
          let isAbertoAgora = false;

          if (!bloqueadoHoje) {
              const now = new Date();
              const currentDay = now.getDay(); 
              const currentMins = (now.getHours() * 60) + now.getMinutes();

              const diasAtivos = avail.dias_ativos || [];
              const atendeHoje = diasAtivos.length > 0 ? diasAtivos[currentDay] === true : true; 

              if (atendeHoje) {
                  const hrAbre = avail.horario_abertura;
                  const hrFecha = avail.horario_fecho || avail.horario_fechamento;

                  if (hrAbre && hrFecha) {
                      const oSplit = hrAbre.split(':');
                      const cSplit = hrFecha.split(':');
                      const openMins = parseInt(oSplit[0] || '0') * 60 + parseInt(oSplit[1] || '0');
                      const closeMins = parseInt(cSplit[0] || '0') * 60 + parseInt(cSplit[1] || '0');

                      if (closeMins < openMins) {
                          isAbertoAgora = currentMins >= openMins || currentMins <= closeMins;
                      } else {
                          isAbertoAgora = currentMins >= openMins && currentMins <= closeMins;
                      }
                  } else {
                      isAbertoAgora = true; 
                  }
              } else {
                  isAbertoAgora = false;
              }
          }
          if (p.is_online === true || String(p.is_online) === 'true') {
              isAbertoAgora = true;
          }

          return {
            id: p.id,
            name: p.business_name || p.full_name || p.name || 'Profissional',
            image: p.avatar_url || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
            rating: Number(p.average_rating || 0),
            distance: p.location_text || cidadeAtual,
            category: p.category_main || p.category || 'Serviços',
            
            priceDisplay: priceDisplay,
            service_locations: locsDisplay,
            payment_methods: payMethodsDisplay,
            
            is_online: String(p.is_online) === 'true',
            bloqueado_hoje: bloqueadoHoje,
            aberto_agora: isAbertoAgora,
            views_count: Number(p.views_count || 0),
            created_at: p.created_at,
          };
        });

        setTodosPrestadores(mapeados);
        setPrestadoresPerto(mapeados.slice(0, 10));
        setPrestadoresEmAlta([...mapeados].sort((a, b) => b.views_count - a.views_count).slice(0, 8));
        setPrestadoresRecentes([...mapeados].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 8));
      }
    } catch (err) {
      console.error("Erro ao carregar dados da Home:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchHomeData(false);
    }, [cidadeAtual])
  );

  useEffect(() => {
    const channelName = `home_realtime_${Date.now()}`;
    const channel = supabase.channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'provider_profiles' }, () => {
        fetchHomeData(false); 
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [cidadeAtual]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 800, useNativeDriver: true })
      ])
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

  const obterLocalizacaoGPS = async () => {
    setModalLocalVisible(false);
    setLocalAtual('Buscando GPS...');
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Precisamos do GPS para encontrar sua localização.');
        setLocalAtual('Goiânia, GO');
        setCidadeAtual('Goiânia');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      let geocode = await Location.reverseGeocodeAsync({ latitude: location.coords.latitude, longitude: location.coords.longitude });

      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        const cidade = place.city || place.subregion || 'Goiânia';
        const formatado = `${place.street || place.name || 'Endereço'} - ${cidade}, ${place.region || ''}`;
        setLocalAtual(formatado);
        setCidadeAtual(cidade);
      } else {
        setLocalAtual('Localização Encontrada');
      }
    } catch (error) {
      setLocalAtual('Goiânia, GO');
      setCidadeAtual('Goiânia');
    }
  };

  const prestadoresFiltrados = todosPrestadores.filter(p => 
    p.name.toLowerCase().includes(searchText.toLowerCase()) || 
    p.category.toLowerCase().includes(searchText.toLowerCase())
  );

  const HEADER_MAX_HEIGHT = HEADER_MAX_HEIGHT_BASE + insets.top;
  const HEADER_MIN_HEIGHT = HEADER_MIN_HEIGHT_BASE + insets.top;
  const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT; 

  const logoOpacity = scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE * 0.4], outputRange: [1, 0], extrapolate: 'clamp' });
  const searchTranslateY = scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE], outputRange: [0, -60], extrapolate: 'clamp' });
  const searchMargin = scrollY.interpolate({ inputRange: [0, HEADER_SCROLL_DISTANCE], outputRange: [20, 64], extrapolate: 'clamp' });

  const SkeletonBox = ({ width, height, borderRadius, style }: any) => (
    <Animated.View style={[{ width, height, borderRadius, backgroundColor: '#E5E7EB', opacity: pulseAnim }, style]} />
  );

  const renderCompactList = (data: any[], type: string) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.compactListScroll}>
      {data.length === 0 ? (
        <View style={styles.emptyStateBox}>
          <Text style={styles.emptyStateText}>Nenhum profissional encontrado nesta região.</Text>
        </View>
      ) : (
        data.map((p: any, index: number) => (
          <CompactCard key={`${p?.id}-${type}-${index}`} p={p} styles={styles} />
        ))
      )}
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
              <Text style={styles.locationLabelText}>Buscar profissionais em</Text>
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
                 {[1, 2, 3].map((i: number) => <SkeletonBox key={i} width={230} height={290} borderRadius={16} />)}
              </ScrollView>
            </View>
          ) : searchText.length > 0 ? (
            <View style={styles.searchResultsContainer}>
              <Text style={styles.searchResultsTitle}>Resultados para "{searchText}"</Text>
              {prestadoresFiltrados.length === 0 ? (
                <View style={{ alignItems: 'center', marginTop: 40 }}>
                  <MaterialIcons name="search-off" size={48} color="#9CA3AF" />
                  <Text style={styles.emptyStateText}>Nenhum profissional encontrado.</Text>
                </View>
              ) : (
                prestadoresFiltrados.map((p, index) => (
                  // 🚀 ROTA CORRIGIDA PARA '/prestador' TAMBÉM NOS RESULTADOS DA BUSCA
                  <Pressable key={index} style={styles.searchResultCard} onPress={() => router.push({ pathname: '/prestador', params: { id: p.id, name: p.name } })}>
                    <Image source={{ uri: p.image }} style={styles.searchResultImage} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.searchResultName} numberOfLines={1}>{p.name}</Text>
                      <Text style={styles.searchResultCat}>{p.category}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 8 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                          <MaterialIcons name="star" size={14} color="#fcd400" />
                          <Text style={styles.searchResultRating}>{p.rating.toFixed(1)}</Text>
                        </View>
                        <Text style={styles.searchResultPrice}>{p.priceDisplay}</Text>
                      </View>
                    </View>
                    <MaterialIcons name="chevron-right" size={24} color="#D1D5DB" />
                  </Pressable>
                ))
              )}
            </View>
          ) : (
            <View>
              
              <View style={styles.emergencyHeader}>
                <View style={styles.emergencyTitleRow}>
                  <View style={styles.emergencyPulse} />
                  <Text style={styles.emergencyTitle}>Precisa para agora?</Text>
                </View>
                <Text style={styles.emergencySub}>Profissionais de plantão disponíveis na sua região</Text>
              </View>
              
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.emergencyScroll}>
                {EMERGENCIES.map((item) => (
                  <Pressable 
                    key={item.id} 
                    style={[styles.emergencyChip, { backgroundColor: item.bg, borderColor: item.color + '40' }]}
                    onPress={() => router.push({ 
                      pathname: '/tabs/buscar', 
                      params: { category: item.searchCategory, location: localAtual, onlineOnly: 'true' } 
                    })}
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
                    <Pressable key={banner.id} style={styles.promoCardPaging} onPress={() => { if (banner.action) router.push(banner.action as any); }}>
                      <Image source={{ uri: banner.image }} style={StyleSheet.absoluteFillObject} />
                      <LinearGradient colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.85)']} style={StyleSheet.absoluteFillObject} />
                      <View style={styles.promoBottom}>
                        <Text style={styles.promoTitle}>{banner.title}</Text>
                        <Text style={styles.promoSubtitle}>{banner.subtitle}</Text>
                        <View style={[styles.promoBtn, { backgroundColor: banner.btnColor }]}><Text style={styles.promoBtnText}>{banner.cta}</Text></View>
                      </View>
                    </Pressable>
                  ))}
                </Animated.ScrollView>
              </View>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Novos Profissionais</Text>
                <MaterialIcons name="new-releases" size={24} color="#9CA3AF" />
              </View>
              {renderCompactList(prestadoresRecentes, 'recentes')}

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Perto de Você</Text>
                <MaterialIcons name="chevron-right" size={24} color={HEADER_BLUE} />
              </View>
              {renderCompactList(prestadoresPerto, 'perto')}

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Mais Visualizados</Text>
                <MaterialIcons name="trending-up" size={24} color={HEADER_BLUE} />
              </View>
              {renderCompactList(prestadoresEmAlta, 'alta')}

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
              
              {/* 🔔 RENDERIZA O PONTO VERMELHO APENAS SE TIVER NOTIFICAÇÃO */}
              {hasNotifications && (
                <View style={styles.bellBadge} />
              )}
              
            </Pressable>
          </View>

          <Animated.View style={[styles.row2, { left: searchMargin, right: searchMargin, transform: [{ translateY: searchTranslateY }] }]}>
            <MaterialIcons name="search" size={22} color="#6B7280" />
            <TextInput 
              placeholder="O que você está procurando hoje?" 
              placeholderTextColor="#9CA3AF" 
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
            />
            {searchText.length > 0 && (
              <Pressable onPress={() => setSearchText('')} style={{ padding: 4 }}>
                <Ionicons name="close-circle" size={18} color="#9CA3AF" />
              </Pressable>
            )}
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
                  setCidadeAtual(data.description.split(',')[0].trim());
                  setModalLocalVisible(false);
                }}
                query={{
                  key: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
                  language: 'pt-BR',
                  components: 'country:br'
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

              <Pressable style={styles.actionBtn} onPress={() => { setModalLocalVisible(false); router.push('/mapa'); }}>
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

function createStyles(colors: any) {
  return StyleSheet.create({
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

    searchResultsContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },
    searchResultsTitle: { fontFamily: fonts.headline, fontSize: 18, color: colors.primary, marginBottom: 16 },
    searchResultCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 12, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB', ...lightShadow },
    searchResultImage: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#F3F4F6', marginRight: 12 },
    searchResultName: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#1A1A1A' },
    searchResultCat: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2 },
    searchResultRating: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#4B5563' },
    searchResultPrice: { fontFamily: fonts.bodyBold, fontSize: 13, color: HEADER_BLUE },
    
    emptyStateBox: { padding: 20, alignItems: 'center', justifyContent: 'center', width: SCREEN_WIDTH },
    emptyStateText: { fontFamily: fonts.body, fontSize: 14, color: '#9CA3AF', textAlign: 'center' },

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

    compactListScroll: { paddingHorizontal: 20, gap: 16, paddingBottom: 10 },
    
    compactCard: { width: 230, backgroundColor: colors.white, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#F3F4F6', ...lightShadow },
    compactImageWrap: { position: 'relative' },
    compactImage: { width: '100%', height: 140, backgroundColor: colors.surfaceContainer, resizeMode: 'cover' },
    
    compactSaveBtn: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.3)', width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
    
    compactRatingBadge: { position: 'absolute', top: 10, left: 10, backgroundColor: '#fff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 4, zIndex: 5, ...shadow },
    compactRatingText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onSurface },
    
    plantaoBadgeImage: { position: 'absolute', bottom: 10, left: 10, backgroundColor: '#10B981', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 6, zIndex: 5, ...shadow },
    plantaoText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#FFF', letterSpacing: 0.5 },
    plantaoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFF' },

    compactContent: { padding: 14, paddingTop: 10 },
    compactTitle: { fontFamily: fonts.headline, fontSize: 17, color: colors.primary, marginBottom: 4 },
    
    badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, gap: 4 },
    statusBadgeText: { fontFamily: fonts.bodyBold, fontSize: 10, textTransform: 'uppercase' },

    priceBadge: { backgroundColor: '#F3F4F6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    priceBadgeText: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#4B5563' },

    infoLineContainer: { marginTop: 6, gap: 6 },
    infoLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    infoTextMulti: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', flex: 1 },

    actionButtonsContainer: { marginTop: 16, gap: 12, zIndex: 1 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, gap: 14, borderWidth: 1, borderColor: '#E5E7EB', elevation: 2 },
    actionBtnTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#1A1A1A' },
    actionBtnSub: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 2 },

    modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB', backgroundColor: '#F8F9FE' },
    modalTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A' }
  });
}