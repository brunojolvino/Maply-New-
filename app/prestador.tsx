import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Platform, Dimensions, LayoutAnimation, UIManager, ActivityIndicator, Linking, Share, Alert, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, FontAwesome, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../contexts/AuthContext';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { supabase } from '../services/supabaseClient';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SCREEN_W = Dimensions.get('window').width;
const HEADER_BLUE = '#0066FF';
const AMBER = '#F59E0B';
const GREEN = '#10B981';

type TabName = 'Serviços' | 'Avaliações' | 'Informações';

const timeAgo = (dateString: string) => {
  if (!dateString) return 'recentemente';
  const diffTime = Math.abs(new Date().getTime() - new Date(dateString).getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); 
  if (diffDays === 0) return 'hoje';
  if (diffDays === 1) return 'ontem';
  return `há ${diffDays} dias`;
};

const formatBRPhone = (text: string) => {
  let v = text.replace(/\D/g, ''); 
  if (!v.startsWith('55') && v.length > 0) v = '55' + v;
  if (v.length === 0) return '';
  if (v.length <= 2) return `+${v}`; 
  if (v.length <= 4) return `+${v.slice(0, 2)} (${v.slice(2)}`; 
  if (v.length <= 9) return `+${v.slice(0, 2)} (${v.slice(2, 4)}) ${v.slice(4)}`; 
  return `+${v.slice(0, 2)} (${v.slice(2, 4)}) ${v.slice(4, 9)}-${v.slice(9, 13)}`; 
};

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 12 },
  default: { elevation: 3 },
});

function createStyles(colors: any) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FE' },
    safe: { flex: 1 },

    floatingHeader: {
      position: 'absolute',
      top: Platform.OS === 'ios' ? 50 : 36,
      left: 20,
      right: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 99,
    },
    floatingHeaderRight: { flexDirection: 'row', gap: 10 },
    floatingCircleBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      alignItems: 'center',
      justifyContent: 'center',
      ...ultraShadow,
    },

    heroWrap: { width: '100%', height: 300, position: 'relative' },
    hero: { width: SCREEN_W, height: 300, objectFit: 'cover' },
    heroBadge: { position: 'absolute', bottom: 32, right: 20, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    heroBadgeText: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 1 },

    overlapContainer: { paddingHorizontal: 20, marginTop: -20 },
    profileOverlapCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: 24,
      padding: 20,
      ...ultraShadow,
    },
    
    profileHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    cardProviderAvatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#E5E7EB', borderWidth: 2, borderColor: '#F3F4F6' },
    profileInfoBlock: { flex: 1 },

    categoryPill: { alignSelf: 'flex-start', backgroundColor: 'rgba(0, 102, 255, 0.06)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    categoryPillText: { fontFamily: fonts.bodyBold, fontSize: 10, color: HEADER_BLUE, letterSpacing: 0.5 },
    title: { fontFamily: fonts.headline, fontSize: 24, color: '#1A1A1A', lineHeight: 30 },
    
    ratingLocationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
    ratingRowInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    ratingBold: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
    ratingCount: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', marginLeft: 2 },
    bulletSeparator: { marginHorizontal: 8, color: '#D1D5DB' },
    locationSubText: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280' },

    tabBarContainer: { marginTop: 20, alignItems: 'center' },
    tabBarInner: { flexDirection: 'row', backgroundColor: '#E5E7EB', padding: 4, borderRadius: 16, width: '100%' },
    tabPillButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
    tabPillButtonActive: { backgroundColor: '#FFFFFF', ...ultraShadow },
    tabPillText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#6B7280' },
    tabPillTextActive: { color: HEADER_BLUE },

    tabContentArea: { marginTop: 24 },

    servicesContainer: { gap: 14 },
    pricingBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0, 102, 255, 0.06)', padding: 12, borderRadius: 12, marginBottom: 8 },
    pricingBannerText: { fontFamily: fonts.body, fontSize: 12, color: HEADER_BLUE, flex: 1 },
    sectionHeaderTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A', marginBottom: 6 },
    sectionHeaderTitleSpacer: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A', marginTop: 24, marginBottom: 12 },
    
    servicePremiumCard: { 
      flexDirection: 'row', 
      alignItems: 'center', 
      justifyContent: 'space-between', 
      padding: 16, 
      backgroundColor: '#FFFFFF', 
      borderRadius: 20, 
      borderWidth: 1, 
      borderColor: '#F3F4F6', 
      ...ultraShadow 
    },
    serviceLeftBlock: { flex: 1, paddingRight: 16 },
    serviceNameText: { fontFamily: fonts.headline, fontSize: 15, color: '#1A1A1A' },
    serviceDetailText: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 4, lineHeight: 18 },
    servicePriceText: { fontFamily: fonts.headline, fontSize: 16, color: HEADER_BLUE, marginTop: 10 },
    inlineReserveBtn: { backgroundColor: 'rgba(0, 102, 255, 0.08)', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
    inlineReserveBtnText: { fontFamily: fonts.bodyBold, fontSize: 11, color: HEADER_BLUE },

    reviewsContainer: { gap: 16 },
    summaryPremiumCard: { flexDirection: 'row', padding: 16, backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#F3F4F6', ...ultraShadow },
    leftSummaryBlock: { width: '35%', alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: '#F3F4F6', paddingRight: 12 },
    bigRatingNumber: { fontFamily: fonts.headline, fontSize: 36, color: '#1A1A1A' },
    starsRowInline: { flexDirection: 'row', gap: 2, marginVertical: 4 },
    totalReviewsLabel: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF' },
    rightSummaryLines: { flex: 1, paddingLeft: 16, justifyContent: 'center' },
    barMetricRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
    barMetricLabel: { fontFamily: fonts.bodyBold, fontSize: 11, width: 10, color: '#4B5563' },
    barBackgroundContainer: { flex: 1, height: 6, backgroundColor: '#E5E7EB', borderRadius: 3, overflow: 'hidden' },
    barActiveFill: { height: '100%', backgroundColor: AMBER, borderRadius: 3 },
    premiumActionBtnOutline: { padding: 14, borderWidth: 1, borderColor: HEADER_BLUE, borderRadius: 16, alignItems: 'center', marginVertical: 8 },
    premiumActionBtnOutlineText: { fontFamily: fonts.bodyBold, color: HEADER_BLUE, fontSize: 14 },
    
    premiumCommentItem: { padding: 16, backgroundColor: '#FFFFFF', borderRadius: 20, marginBottom: 12, borderWidth: 1, borderColor: '#F3F4F6', ...ultraShadow },
    commentHeaderBlock: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
    commentAuthorName: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
    commentDateText: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', marginTop: 2 },
    commentStarsBlock: { flexDirection: 'row', gap: 2 },
    commentBodyText: { fontFamily: fonts.body, fontSize: 13, color: '#4B5563', lineHeight: 20 },
    
    verMaisBtn: { padding: 16, alignItems: 'center', marginTop: 10, backgroundColor: 'rgba(0, 102, 255, 0.08)', borderRadius: 12 },
    verMaisText: { fontFamily: fonts.bodyBold, color: HEADER_BLUE },

    infoContainer: {},
    tagsScrollRow: { gap: 10, paddingBottom: 10 },
    infoTagChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
    infoTagText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#4B5563' },

    aboutParagraphText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: '#4B5563' },
    
    amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    amenityBox: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '48%', backgroundColor: '#FFFFFF', padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#F3F4F6' },
    amenityBoxText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#4B5563', flex: 1 },

    paymentsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    paymentBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#F3F4F6' },
    paymentBadgeText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#1A1A1A' },

    socialCard: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow },
    socialRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
    socialIconBg: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    socialText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
    socialDivider: { height: 1, backgroundColor: '#F3F4F6', marginHorizontal: 16 },
    
    immersiveMapCard: { backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#E5E7EB', overflow: 'hidden', ...ultraShadow },
    mapVisualContainer: { height: 140, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', gap: 6 },
    mapClickLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: HEADER_BLUE },
    mapDetailsBlock: { padding: 16 },
    addressLineBold: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
    
    whatsappPremiumFab: { position: 'absolute', right: 20, bottom: 96, width: 52, height: 52, borderRadius: 26, backgroundColor: '#25D366', alignItems: 'center', justifyContent: 'center', ...ultraShadow },
    
    premiumFooterContainer: { 
      position: 'absolute', 
      bottom: 0, 
      left: 0, 
      right: 0, 
      flexDirection: 'row', 
      alignItems: 'center', 
      gap: 12, 
      paddingHorizontal: 20, 
      paddingTop: 12,
      paddingBottom: Platform.OS === 'ios' ? 28 : 16, 
      backgroundColor: '#FFFFFF', 
      borderTopWidth: 1, 
      borderTopColor: '#F3F4F6',
      ...ultraShadow
    },
    
    footerBudgetBtn: { flex: 1, borderWidth: 1, borderColor: HEADER_BLUE, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    footerBudgetBtnText: { fontFamily: fonts.bodyBold, fontSize: 14, color: HEADER_BLUE },
    
    footerMainBookBtn: { flex: 1, backgroundColor: HEADER_BLUE, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    footerMainBookBtnText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#FFFFFF' },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    mapSheetContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, ...ultraShadow },
    sheetHandle: { width: 44, height: 5, backgroundColor: '#E5E7EB', borderRadius: 3, alignSelf: 'center', marginBottom: 20 },
    sheetTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A', marginBottom: 16, textAlign: 'center' },
    sheetOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
    sheetIconVector: { marginRight: 16, width: 28, textAlign: 'center' },
    sheetOptionText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#1A1A1A' },
    sheetCancelBtn: { marginTop: 20, paddingVertical: 16, alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 16 },
    sheetCancelText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#EF4444' },

    fullScreenOverlay: { flex: 1, backgroundColor: '#000000' },
    fullScreenCloseBtn: { position: 'absolute', top: Platform.OS === 'ios' ? 50 : 30, right: 20, zIndex: 10, width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  });
}

export default function PrestadorDetalhes() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { id, name } = useLocalSearchParams<{ id?: string; name?: string }>();
  const { user, isLoggedIn } = useAuth();
  
  const [activeTab, setActiveTab] = useState<TabName>('Serviços');
  const [isFavorited, setIsFavorited] = useState(false);
  const [visibleReviews, setVisibleReviews] = useState(5);
  
  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [isGalleryModalVisible, setIsGalleryModalVisible] = useState(false);
  const [galleryPage, setGalleryPage] = useState(1);
  const [currentGalleryIndex, setCurrentGalleryIndex] = useState(0);

  const TABS: TabName[] = ['Serviços', 'Avaliações', 'Informações'];

  const [loading, setLoading] = useState(true);
  const [provider, setProvider] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]); 
  
  const [uiTags, setUiTags] = useState<string[]>([]);
  const [uiComodidades, setUiComodidades] = useState<any[]>([]);
  const [uiPagamentos, setUiPagamentos] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        if (!id) {
          setLoading(false);
          return;
        }
        if (!provider) setLoading(true);

        const incrementView = async () => {
          try {
            await supabase.rpc('increment_profile_view', { p_user_id: id });
          } catch (e) {}
        };
        incrementView(); 

        try {
          const [profRes, revRes] = await Promise.all([
            supabase.from('provider_profiles').select('*').eq('id', id).single(),
            supabase.from('reviews').select('*, avatar_url').eq('provider_id', id).order('created_at', { ascending: false })
          ]);

          if (profRes.data) {
            const profData = profRes.data;
            setProvider(profData);

            const tags: string[] = [];
            let modes = typeof profData.service_modalities === 'string' ? JSON.parse(profData.service_modalities) : (profData.service_modalities || {});
            if (modes.local || modes.meu_espaco) tags.push('Atende no local');
            if (modes.domicilio) tags.push('Atende em Domicílio');
            if (modes.online) tags.push('Atendimento Online');
            setUiTags(tags);

            let amens = typeof profData.amenities === 'string' ? JSON.parse(profData.amenities) : (profData.amenities || {});
            const coms = [];
            if (amens.wifi) coms.push({ id: '1', label: 'Wi-Fi Gratuito', icon: 'wifi' });
            if (amens.arcondicionado) coms.push({ id: '2', label: 'Ar Condicionado', icon: 'snow-outline' });
            if (amens.estacionamento) coms.push({ id: '3', label: 'Estacionamento', icon: 'car-sport-outline' });
            if (amens.acessibilidade) coms.push({ id: '4', label: 'Acessibilidade', icon: 'accessibility-outline' });
            if (amens.petFriendly) coms.push({ id: '5', label: 'Espaço Pet Friendly', icon: 'paw-outline' });
            setUiComodidades(coms);

            let pays = typeof profData.payment_methods === 'string' ? JSON.parse(profData.payment_methods) : (profData.payment_methods || {});
            const pags: any[] = [];
            if (pays.pix) pags.push({ id: 'pix', label: 'PIX', icon: 'flash', lib: 'Ionicons', color: GREEN });
            if (pays.credito || pays.crédito) pags.push({ id: 'credito', label: 'Crédito', icon: 'credit-card', lib: 'FontAwesome', color: HEADER_BLUE });
            if (pays.debito || pays.débito) pags.push({ id: 'debito', label: 'Débito', icon: 'credit-card-alt', lib: 'FontAwesome', color: HEADER_BLUE });
            if (pays.dinheiro) pags.push({ id: 'dinheiro', label: 'Dinheiro', icon: 'money', lib: 'FontAwesome', color: AMBER });
            setUiPagamentos(pags);

            if (profData.services && Array.isArray(profData.services) && profData.services.length > 0) {
              setServices(profData.services);
            } else {
              setServices([{ id: '1', nome: 'Serviço Base', detalhe: 'Consulte detalhes diretamente com o profissional.', preco: 'Sob Consulta' }]);
            }
          }

          if (revRes.data) setReviews(revRes.data);

          if (user && id) {
            const { data: favData } = await supabase
              .from('favorites')
              .select('id')
              .eq('user_id', user.id)
              .eq('provider_id', id)
              .single();
              
            if (favData) setIsFavorited(true);
          }

        } catch (err) {
          console.error("Erro ao carregar perfil:", err);
        } finally {
          setLoading(false);
        }
      };

      fetchData();
    }, [id, user])
  );

  const changeTab = (tab: TabName) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActiveTab(tab);
  };

  const requireAuth = (fn: () => void) => () => { 
    if (!isLoggedIn) router.push('/auth/login'); 
    else fn(); 
  };

  const handleOpenMapDrawer = () => {
    const address = provider?.location_text;
    if (!address) {
      Alert.alert("Aviso", "Este profissional não possui endereço cadastrado.");
      return;
    }
    setIsMapModalVisible(true);
  };

  const executeOpenMap = async (appType: 'google' | 'waze' | 'apple') => {
    setIsMapModalVisible(false);
    const address = provider?.location_text;
    if (!address) return;
    
    const encodedAddress = encodeURIComponent(address);
    let url = '';

    if (appType === 'google') url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
    else if (appType === 'waze') url = `https://waze.com/ul?q=${encodedAddress}`;
    else if (appType === 'apple') url = `http://maps.apple.com/?q=${encodedAddress}`;

    try { await Linking.openURL(url); } 
    catch (error) { Alert.alert("Erro", "Não foi possível abrir o aplicativo selecionado."); }
  };

  const handleOpenInstagram = async () => {
    let handle = provider?.instagram_handle;
    if (!handle) return;
    handle = handle.replace('@', '').trim();
    const url = `https://instagram.com/${handle}`;
    try { await Linking.openURL(url); } 
    catch (error) { Alert.alert("Aviso", "Não foi possível abrir o Instagram."); }
  };

  const handleOpenWebsite = async () => {
    let url = provider?.website_url;
    if (!url) return;
    if (!url.startsWith('http://') && !url.startsWith('https://')) url = `https://${url}`; 
    try { await Linking.openURL(url); } 
    catch (error) { Alert.alert("Aviso", "Não foi possível abrir o site."); }
  };

  const handleOpenWhatsapp = async () => {
    const telefone = provider?.whatsapp;
    if (!telefone) {
      Alert.alert("Aviso", "Este profissional não tem WhatsApp cadastrado.");
      return;
    }

    const mensagem = "Olá! Vi seu perfil no Maply e gostaria de saber mais sobre os seus serviços.";
    const telefoneLimpo = telefone.replace(/\D/g, ''); 
    
    const url = `whatsapp://send?phone=${telefoneLimpo}&text=${encodeURIComponent(mensagem)}`;
    
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) await Linking.openURL(url);
      else await Linking.openURL(`https://wa.me/${telefoneLimpo}?text=${encodeURIComponent(mensagem)}`);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível abrir o WhatsApp.");
    }
  };

  const handleShare = async () => {
    try {
      const nameToShare = provider?.business_name || provider?.full_name || name || 'este profissional';
      const catToShare = provider?.category_main || provider?.category || 'Serviços';
      const locToShare = provider?.location_text || 'Atendimento na região';
      const ratingToShare = provider?.average_rating ? Number(provider.average_rating).toFixed(1) : '0.0';

      const shareMessage = `✨ Encontrei um excelente profissional no Maply!\n\n👤 Profissional: ${nameToShare}\n🛠️ Categoria: ${catToShare}\n⭐ Avaliação: ${ratingToShare} estrelas\n📍 Localização: ${locToShare}\n\n📱 Baixe o app Maply e agende seu horário de forma rápida e fácil!`;

      await Share.share({ message: shareMessage, title: `Conheça ${nameToShare} no Maply` });
    } catch (error) {}
  };

  const toggleFavorite = async () => {
    if (!isLoggedIn || !user) {
      router.push('/auth/login');
      return;
    }

    const newState = !isFavorited;
    setIsFavorited(newState); 

    try {
      if (newState) {
        await supabase.from('favorites').insert({ user_id: user.id, provider_id: id });
      } else {
        await supabase.from('favorites').delete().eq('user_id', user.id).eq('provider_id', id);
      }
    } catch (error) {
      console.log("Erro ao atualizar favorito:", error);
      setIsFavorited(!newState);
    }
  };

  const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach((r) => {
    const star = Math.round(r.rating || 5);
    if (star >= 1 && star <= 5) ratingCounts[star as keyof typeof ratingCounts]++;
  });
  const totalReviewsCalc = reviews.length > 0 ? reviews.length : 1;

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={HEADER_BLUE} />
        <Text style={{ marginTop: 10, fontFamily: fonts.body, color: '#6B7280' }}>Carregando perfil...</Text>
      </View>
    );
  }

  if (!provider) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
        <MaterialIcons name="person-off" size={64} color="#9CA3AF" />
        <Text style={{ fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A', marginTop: 16 }}>Perfil não encontrado</Text>
        <Text style={{ fontFamily: fonts.body, color: '#6B7280', textAlign: 'center', marginTop: 8 }}>Não conseguimos carregar os dados deste profissional. Ele pode ter sido removido ou ocultado.</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 24, paddingVertical: 12, paddingHorizontal: 24, backgroundColor: HEADER_BLUE, borderRadius: 12 }}>
          <Text style={{ color: '#fff', fontFamily: fonts.bodyBold }}>Voltar para a Home</Text>
        </Pressable>
      </View>
    );
  }

  const displayName = provider.business_name || provider.full_name || provider.name || name || 'Profissional';
  const categoryName = provider.category_main || provider.category || 'Serviços';
  const ratingReal = Number(provider.average_rating || 0).toFixed(1);
  const reviewsCountReal = provider.reviews_count || reviews.length;
  const avatarImage = provider.avatar_url || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80';
  
  let entityTypeDisplay = 'Empresa / Espaço';
  if (provider.entity_type === 'autonomo') {
    entityTypeDisplay = 'Profissional Autônomo';
  }

  let galleryPhotos: string[] = [];
  if (provider?.portfolio_urls) {
    if (Array.isArray(provider.portfolio_urls)) galleryPhotos = provider.portfolio_urls;
    else { try { galleryPhotos = JSON.parse(provider.portfolio_urls); } catch(e){} }
  } else if (provider?.gallery) {
    if (Array.isArray(provider.gallery)) galleryPhotos = provider.gallery;
    else { try { galleryPhotos = JSON.parse(provider.gallery); } catch(e){} }
  }
  
  if (!galleryPhotos || galleryPhotos.length === 0) {
    galleryPhotos = [provider?.cover_url || 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=600'];
  }

  const pricingModelStr = String(provider.pricing_model || '').toLowerCase().replace(/\s/g, '');
  const modeloPreco = pricingModelStr.includes('fixo') ? 'Valores Fixos' : pricingModelStr.includes('partir') ? 'Valores a partir de uma base' : 'Orçamentos Personalizados';

  return (
    <View style={styles.container}>
      <StatusBar style="light" translucent />

      <View style={styles.floatingHeader}>
        <Pressable onPress={() => router.back()} style={styles.floatingCircleBtn} hitSlop={12}>
          <MaterialIcons name="arrow-back" size={22} color="#1A1A1A" />
        </Pressable>
        <View style={styles.floatingHeaderRight}>
          <Pressable style={styles.floatingCircleBtn} onPress={handleShare} hitSlop={12}>
            <MaterialIcons name="share" size={20} color="#1A1A1A" />
          </Pressable>
          <Pressable style={styles.floatingCircleBtn} onPress={toggleFavorite} hitSlop={12}>
            <MaterialIcons name={isFavorited ? "favorite" : "favorite-border"} size={20} color={isFavorited ? "#FF4444" : "#1A1A1A"} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        
        <View style={styles.heroWrap}>
          <ScrollView 
            horizontal 
            pagingEnabled 
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const pageIndex = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W) + 1;
              setGalleryPage(pageIndex);
            }}
          >
            {galleryPhotos.map((img, index) => (
              <Pressable 
                key={index} 
                onPress={() => {
                  setCurrentGalleryIndex(index);
                  setIsGalleryModalVisible(true);
                }}
              >
                <Image source={{ uri: img }} style={styles.hero} />
              </Pressable>
            ))}
          </ScrollView>
          
          {galleryPhotos.length > 1 && (
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>{galleryPage} / {galleryPhotos.length}</Text>
            </View>
          )}
        </View>

        <View style={styles.overlapContainer}>
          <View style={styles.profileOverlapCard}>
            <View style={styles.profileHeaderRow}>
              <Image source={{ uri: avatarImage }} style={styles.cardProviderAvatar} />
              <View style={styles.profileInfoBlock}>
                
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <View style={styles.categoryPill}>
                    <Text style={styles.categoryPillText}>{categoryName.toUpperCase()}</Text>
                  </View>
                  <View style={[styles.categoryPill, { backgroundColor: '#F3F4F6' }]}>
                    <Text style={[styles.categoryPillText, { color: '#6B7280' }]}>{entityTypeDisplay}</Text>
                  </View>
                </View>

                <Text style={styles.title}>{displayName}</Text>
                
                <View style={styles.ratingLocationRow}>
                  <View style={styles.ratingRowInline}>
                    <MaterialIcons name="star" size={16} color={AMBER} />
                    <Text style={styles.ratingBold}>{ratingReal}</Text>
                    <Text style={styles.ratingCount}>({reviewsCountReal})</Text>
                  </View>
                  <Text style={styles.bulletSeparator}>•</Text>
                  <Text style={styles.locationSubText} numberOfLines={1}>{provider?.location_text || 'Localização não informada'}</Text>
                </View>

              </View>
            </View>
          </View>

          <View style={styles.tabBarContainer}>
            <View style={styles.tabBarInner}>
              {TABS.map((tab) => {
                const isSelected = activeTab === tab;
                return (
                  <Pressable key={tab} onPress={() => changeTab(tab)} style={[styles.tabPillButton, isSelected && styles.tabPillButtonActive]}>
                    <Text style={[styles.tabPillText, isSelected && styles.tabPillTextActive]}>{tab}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.tabContentArea}>
            
            {activeTab === 'Serviços' && (
              <View style={styles.servicesContainer}>
                <View style={styles.pricingBanner}>
                  <Ionicons name="information-circle-outline" size={20} color={HEADER_BLUE} />
                  <Text style={styles.pricingBannerText}>Este profissional trabalha com <Text style={{fontFamily: fonts.bodyBold}}>{modeloPreco}</Text>.</Text>
                </View>

                <Text style={styles.sectionHeaderTitle}>Serviços Disponíveis</Text>
                {services.map((s) => (
                  <Pressable key={s.id} style={styles.servicePremiumCard}>
                    <View style={styles.serviceLeftBlock}>
                      <Text style={styles.serviceNameText}>{s.nome || s.name}</Text>
                      {s.detalhe ? <Text style={styles.serviceDetailText}>{s.detalhe}</Text> : null}
                      {s.preco ? <Text style={styles.servicePriceText}>{s.preco}</Text> : null}
                    </View>
                    <Pressable 
                      style={styles.inlineReserveBtn}
                      onPress={requireAuth(() => router.push({ pathname: '/agendamento', params: { name: displayName, providerId: String(id || '') } }))}
                    >
                      <Text style={styles.inlineReserveBtnText}>RESERVAR</Text>
                    </Pressable>
                  </Pressable>
                ))}
              </View>
            )}

            {activeTab === 'Avaliações' && (
              <View style={styles.reviewsContainer}>
                <Text style={styles.sectionHeaderTitle}>Métricas de Confiança</Text>
                <View style={styles.summaryPremiumCard}>
                  <View style={styles.leftSummaryBlock}>
                    <Text style={styles.bigRatingNumber}>{ratingReal}</Text>
                    <View style={styles.starsRowInline}>
                      {[1, 2, 3, 4, 5].map((x) => (
                        <MaterialIcons key={x} name="star" size={14} color={AMBER} />
                      ))}
                    </View>
                    <Text style={styles.totalReviewsLabel}>{reviewsCountReal} avaliações</Text>
                  </View>
                  <View style={styles.rightSummaryLines}>
                    {[5, 4, 3, 2, 1].map((n) => {
                      const percentage = reviews.length > 0 ? (ratingCounts[n as keyof typeof ratingCounts] / totalReviewsCalc) * 100 : 0;
                      return (
                        <View key={n} style={styles.barMetricRow}>
                          <Text style={styles.barMetricLabel}>{n}</Text>
                          <View style={styles.barBackgroundContainer}>
                            <View style={[styles.barActiveFill, { width: `${percentage}%` }]} />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
                
                <Pressable 
                  style={styles.premiumActionBtnOutline} 
                  onPress={requireAuth(() => router.push({ pathname: '/avaliar', params: { id: id || '1', name: displayName } }))}
                >
                  <Text style={styles.premiumActionBtnOutlineText}>Deixar uma Avaliação</Text>
                </Pressable>
                
                {reviews.length === 0 ? (
                  <Text style={{ fontFamily: fonts.body, color: '#6B7280', textAlign: 'center', marginTop: 20 }}>Ainda não há avaliações.</Text>
                ) : (
                  <>
                    {reviews.slice(0, visibleReviews).map((review) => {
                      // 🚀 VERIFICAÇÃO DE FOTO DO GOOGLE E PLANO B PARA EVITAR FUNDO CINZA
                      let fotoUrl = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
                      if (review.avatar_url && review.avatar_url !== 'null' && review.avatar_url.trim() !== '') {
                        fotoUrl = review.avatar_url;
                      }

                      return (
                        <View key={review.id} style={styles.premiumCommentItem}>
                          <View style={styles.commentHeaderBlock}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                              <Image 
                                source={{ uri: fotoUrl }} 
                                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E5E7EB' }} 
                              />
                              <View>
                                <Text style={styles.commentAuthorName}>{review.client_name || 'Cliente'}</Text>
                                <Text style={styles.commentDateText}>{timeAgo(review.created_at)}</Text>
                              </View>
                            </View>
                            <View style={styles.commentStarsBlock}>
                              {Array.from({ length: review.rating || 5 }).map((_, i) => (
                                <MaterialIcons key={i} name="star" size={12} color={AMBER} />
                              ))}
                            </View>
                          </View>
                          <Text style={styles.commentBodyText}>{review.comment}</Text>
                        </View>
                      );
                    })}
                    
                    {visibleReviews < reviews.length && (
                      <Pressable style={styles.verMaisBtn} onPress={() => setVisibleReviews(visibleReviews + 5)}>
                        <Text style={styles.verMaisText}>Ver mais avaliações</Text>
                      </Pressable>
                    )}
                  </>
                )}
              </View>
            )}

            {activeTab === 'Informações' && (
              <View style={styles.infoContainer}>
                
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tagsScrollRow}>
                  {uiTags.map((tag, i) => (
                    <View key={i} style={styles.infoTagChip}>
                      <MaterialIcons name="check-circle" size={14} color={HEADER_BLUE} />
                      <Text style={styles.infoTagText}>{tag}</Text>
                    </View>
                  ))}
                </ScrollView>

                {provider.whatsapp && (
                  <>
                    <Text style={styles.sectionHeaderTitleSpacer}>Contato</Text>
                    <Pressable style={styles.socialRow} onPress={handleOpenWhatsapp}>
                      <View style={[styles.socialIconBg, { backgroundColor: '#25D366' }]}>
                        <FontAwesome name="whatsapp" size={18} color="#FFF" />
                      </View>
                      <Text style={styles.socialText}>{formatBRPhone(provider.whatsapp)}</Text>
                      <MaterialIcons name="open-in-new" size={18} color="#9CA3AF" />
                    </Pressable>
                  </>
                )}

                {(provider.instagram_handle || provider.website_url) && (
                  <>
                    <Text style={[styles.sectionHeaderTitleSpacer, { marginTop: 12 }]}>Links e Redes Sociais</Text>
                    <View style={styles.socialCard}>
                      {provider.instagram_handle && (
                        <Pressable style={styles.socialRow} onPress={handleOpenInstagram}>
                          <View style={[styles.socialIconBg, { backgroundColor: '#E1306C' }]}>
                            <FontAwesome name="instagram" size={16} color="#FFF" />
                          </View>
                          <Text style={styles.socialText}>{provider.instagram_handle}</Text>
                          <MaterialIcons name="open-in-new" size={18} color="#9CA3AF" />
                        </Pressable>
                      )}
                      {provider.instagram_handle && provider.website_url && <View style={styles.socialDivider} />}
                      {provider.website_url && (
                        <Pressable style={styles.socialRow} onPress={handleOpenWebsite}>
                          <View style={[styles.socialIconBg, { backgroundColor: HEADER_BLUE }]}>
                            <Ionicons name="globe-outline" size={16} color="#FFF" />
                          </View>
                          <Text style={styles.socialText}>{provider.website_url}</Text>
                          <MaterialIcons name="open-in-new" size={18} color="#9CA3AF" />
                        </Pressable>
                      )}
                    </View>
                  </>
                )}

                {provider.description && (
                  <>
                    <Text style={styles.sectionHeaderTitleSpacer}>Sobre o Profissional</Text>
                    <Text style={styles.aboutParagraphText}>{provider.description}</Text>
                  </>
                )}

                {uiComodidades.length > 0 && (
                  <>
                    <Text style={styles.sectionHeaderTitleSpacer}>Comodidades do Espaço</Text>
                    <View style={styles.amenitiesGrid}>
                      {uiComodidades.map((comodidade) => {
                        return (
                          <View key={comodidade.id} style={styles.amenityBox}>
                            <Ionicons name={comodidade.icon as any} size={20} color="#4B5563" />
                            <Text style={styles.amenityBoxText}>{comodidade.label}</Text>
                          </View>
                        );
                      })}
                    </View>
                  </>
                )}

                {uiPagamentos.length > 0 && (
                  <>
                    <Text style={styles.sectionHeaderTitleSpacer}>Pagamentos Aceitos</Text>
                    <View style={styles.paymentsGrid}>
                      {uiPagamentos.map((pag) => {
                        const isIonic = pag.lib === 'Ionicons';
                        return (
                          <View key={pag.id} style={styles.paymentBadge}>
                            {isIonic ? (
                              <Ionicons name={pag.icon as any} size={16} color={pag.color} /> 
                            ) : (
                              <FontAwesome name={pag.icon as any} size={14} color={pag.color} />
                            )}
                            <Text style={styles.paymentBadgeText}>{pag.label}</Text>
                          </View>
                        );
                      })}
                    </View>
                  </>
                )}

                <Text style={styles.sectionHeaderTitleSpacer}>Localização</Text>
                <Pressable style={styles.immersiveMapCard} onPress={handleOpenMapDrawer}>
                  <View style={styles.mapVisualContainer}>
                    <MaterialIcons name="location-on" size={36} color={HEADER_BLUE} />
                    <Text style={styles.mapClickLabel}>Toque para abrir no GPS</Text>
                  </View>
                  <View style={styles.mapDetailsBlock}>
                    <Text style={styles.addressLineBold}>{provider.location_text || 'Endereço não cadastrado'}</Text>
                  </View>
                </Pressable>

              </View>
            )}

          </View>
        </View>
      </ScrollView>

      <Pressable style={styles.whatsappPremiumFab} onPress={handleOpenWhatsapp}>
        <FontAwesome name="whatsapp" size={26} color="#fff" />
      </Pressable>

      <View style={styles.premiumFooterContainer}>
        <Pressable 
          style={styles.footerBudgetBtn} 
          onPress={requireAuth(() => router.push({ 
            pathname: '/orcamento', 
            params: { name: displayName, providerId: String(id || '') } 
          }))}
        >
          <Text style={styles.footerBudgetBtnText}>Pedir Orçamento</Text>
        </Pressable>
        
        <Pressable 
          style={styles.footerMainBookBtn} 
          onPress={requireAuth(() => router.push({ pathname: '/agendamento', params: { name: displayName, providerId: String(id || '') } }))}
        >
          <Text style={styles.footerMainBookBtnText}>Agendar</Text>
        </Pressable>
      </View>

      <Modal visible={isMapModalVisible} transparent animationType="slide" onRequestClose={() => setIsMapModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setIsMapModalVisible(false)}>
          <Pressable style={styles.mapSheetContainer} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Abrir rota com...</Text>

            <Pressable style={styles.sheetOption} onPress={() => executeOpenMap('google')}>
              <Ionicons name="map" size={26} color="#4285F4" style={styles.sheetIconVector} />
              <Text style={styles.sheetOptionText}>Google Maps</Text>
            </Pressable>

            <Pressable style={styles.sheetOption} onPress={() => executeOpenMap('waze')}>
              <Ionicons name="navigate" size={26} color="#33CCFF" style={styles.sheetIconVector} />
              <Text style={styles.sheetOptionText}>Waze</Text>
            </Pressable>

            {Platform.OS === 'ios' && (
              <Pressable style={styles.sheetOption} onPress={() => executeOpenMap('apple')}>
                <Ionicons name="map-outline" size={26} color="#000000" style={styles.sheetIconVector} />
                <Text style={styles.sheetOptionText}>Apple Maps</Text>
              </Pressable>
            )}

            <Pressable style={styles.sheetCancelBtn} onPress={() => setIsMapModalVisible(false)}>
              <Text style={styles.sheetCancelText}>Cancelar</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={isGalleryModalVisible} transparent={true} animationType="fade" onRequestClose={() => setIsGalleryModalVisible(false)}>
        <View style={styles.fullScreenOverlay}>
          <Pressable style={styles.fullScreenCloseBtn} onPress={() => setIsGalleryModalVisible(false)}>
            <MaterialIcons name="close" size={28} color="#FFF" />
          </Pressable>
          
          <FlatList
            data={galleryPhotos}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={currentGalleryIndex}
            getItemLayout={(data, index) => ({ length: SCREEN_W, offset: SCREEN_W * index, index })}
            keyExtractor={(_, index) => String(index)}
            renderItem={({ item }) => (
              <View style={{ width: SCREEN_W, height: '100%', justifyContent: 'center', alignItems: 'center' }}>
                <Image source={{ uri: item }} style={{ width: '100%', height: '80%', resizeMode: 'contain' }} />
              </View>
            )}
          />
        </View>
      </Modal>

    </View>
  );
}