import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Platform, Dimensions, LayoutAnimation, UIManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, FontAwesome, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../../contexts/AuthContext';
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SCREEN_W = Dimensions.get('window').width;
const HEADER_BLUE = '#0066FF';
const AMBER = '#F59E0B';
const GREEN = '#10B981';

type TabName = 'Serviços' | 'Avaliações' | 'Informações';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=600',
  'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=600',
];

const SERVICES = [
  { id: '1', name: 'Massagem Terapêutica', detail: '60 min • Alívio de tensões profundas nas costas e pescoço.', price: 'R$ 180', badge: '🔥 MAIS VENDIDO' },
  { id: '2', name: 'Limpeza de Pele Deep Clean', detail: '90 min • Extração profunda, hidratação e máscara de LED.', price: 'R$ 220', badge: '⭐ RECOMENDADO' },
  { id: '3', name: 'Ritual de Spa Lumina', detail: '120 min • Banho de imersão aromático seguido de massagem completa.', price: 'R$ 450', badge: '' },
];

const GALLERY = [
  'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=300',
  'https://images.unsplash.com/photo-1517646287270-a569ca4b34cc?w=300',
];

const REVIEWS_MOCK = [
  { id: '1', name: 'Eloi Gonçalves', date: 'há 29 dias', text: 'Atendimento impecável! O ambiente transmite uma paz incrível e a profissional é extremamente qualificada. Com certeza voltarei mais vezes.', rating: 5 },
  { id: '2', name: 'Dalton Silva', date: 'há 5 dias', text: 'Excelente infraestrutura, fácil estacionamento e pontualidade britânica no horário.', rating: 5 },
];

// MOCK: Dados completos sincronizados com as configurações do prestador
const PROVIDER_INFO = {
  modeloPreco: 'Valores Fixos',
  tags: ['Empresa / Espaço', 'Atende no local', 'Atendimento Online'],
  comodidades: [
    { id: '1', label: 'Wi-Fi Gratuito', icon: 'wifi' },
    { id: '2', label: 'Ar Condicionado', icon: 'snow-outline' },
    { id: '3', label: 'Estacionamento', icon: 'car-sport-outline' },
    { id: '4', label: 'Acessibilidade', icon: 'accessibility-outline' }
  ],
  pagamentos: [
    { id: 'pix', label: 'PIX', icon: 'flash', lib: 'Ionicons', color: GREEN },
    { id: 'credito', label: 'Crédito', icon: 'credit-card', lib: 'FontAwesome', color: HEADER_BLUE },
    { id: 'debito', label: 'Débito', icon: 'credit-card-alt', lib: 'FontAwesome', color: HEADER_BLUE },
    { id: 'dinheiro', label: 'Dinheiro', icon: 'money', lib: 'FontAwesome', color: AMBER },
  ],
  social: {
    instagram: '@zenit.bemestar',
    website: 'www.zenitmasso.com.br'
  }
};

const SPECIALIST_AVATAR = 'https://randomuser.me/api/portraits/women/44.jpg';

export default function PrestadorDetalhes() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { id, name } = useLocalSearchParams<{ id?: string; name?: string }>();
  const displayName = (name && String(name)) || 'Lumina Wellness Center';
  const { isLoggedIn } = useAuth();
  
  const [activeTab, setActiveTab] = useState<TabName>('Serviços');
  const [isFavorited, setIsFavorited] = useState(false);
  const TABS: TabName[] = ['Serviços', 'Avaliações', 'Informações'];

  const changeTab = (tab: TabName) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActiveTab(tab);
  };

  const requireAuth = (fn: () => void) => () => { 
    if (!isLoggedIn) router.push('/auth/login'); 
    else fn(); 
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" translucent />

      {/* BOTÕES FLUTUANTES DE AÇÃO SOBRE A IMAGEM */}
      <View style={styles.floatingHeader}>
        <Pressable onPress={() => router.back()} style={styles.floatingCircleBtn} hitSlop={12}>
          <MaterialIcons name="arrow-back" size={22} color="#1A1A1A" />
        </Pressable>
        <View style={styles.floatingHeaderRight}>
          <Pressable style={styles.floatingCircleBtn} hitSlop={12}>
            <MaterialIcons name="share" size={20} color="#1A1A1A" />
          </Pressable>
          <Pressable style={styles.floatingCircleBtn} onPress={() => setIsFavorited(!isFavorited)} hitSlop={12}>
            <MaterialIcons 
              name={isFavorited ? "favorite" : "favorite-border"} 
              size={20} 
              color={isFavorited ? "#FF4444" : "#1A1A1A"} 
            />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        
        {/* CARROSSEL DE IMAGENS DE CAPA */}
        <View style={styles.heroWrap}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
            {HERO_IMAGES.map((uri, i) => (
              <Image key={i} source={{ uri }} style={styles.hero} />
            ))}
          </ScrollView>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>1/{HERO_IMAGES.length}</Text>
          </View>
        </View>

        {/* CARTÃO DE PERFIL OVERLAP (SOBREPOSTO) COM FOTO DE PERFIL INTEGRADA */}
        <View style={styles.overlapContainer}>
          <View style={styles.profileOverlapCard}>
            <View style={styles.profileHeaderRow}>
              <Image source={{ uri: SPECIALIST_AVATAR }} style={styles.cardProviderAvatar} />
              <View style={styles.profileInfoBlock}>
                <View style={styles.categoryPill}>
                  <Text style={styles.categoryPillText}>BEM-ESTAR & SAÚDE</Text>
                </View>
                <Text style={styles.title}>{displayName}</Text>
                <View style={styles.ratingLocationRow}>
                  <View style={styles.ratingRowInline}>
                    <MaterialIcons name="star" size={16} color={AMBER} />
                    <Text style={styles.ratingBold}>4.9</Text>
                    <Text style={styles.ratingCount}>(42)</Text>
                  </View>
                  <Text style={styles.bulletSeparator}>•</Text>
                  <Text style={styles.locationSubText} numberOfLines={1}>Setor Bueno</Text>
                </View>
              </View>
            </View>
          </View>

          {/* BARRA DE ABAS PREMIUM */}
          <View style={styles.tabBarContainer}>
            <View style={styles.tabBarInner}>
              {TABS.map((tab) => {
                const isSelected = activeTab === tab;
                return (
                  <Pressable 
                    key={tab} 
                    onPress={() => changeTab(tab)}
                    style={[styles.tabPillButton, isSelected && styles.tabPillButtonActive]}
                  >
                    <Text style={[styles.tabPillText, isSelected && styles.tabPillTextActive]}>{tab}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* CONTEÚDO DINÂMICO DAS ABAS */}
          <View style={styles.tabContentArea}>
            
            {/* ABA SERVIÇOS */}
            {activeTab === 'Serviços' && (
              <View style={styles.servicesContainer}>
                {/* BANNER DE PRECIFICAÇÃO */}
                <View style={styles.pricingBanner}>
                  <Ionicons name="information-circle-outline" size={20} color={HEADER_BLUE} />
                  <Text style={styles.pricingBannerText}>Este profissional trabalha com <Text style={{fontFamily: fonts.bodyBold}}>{PROVIDER_INFO.modeloPreco}</Text>.</Text>
                </View>

                <Text style={styles.sectionHeaderTitle}>Serviços Disponíveis</Text>
                {SERVICES.map((s) => (
                  <Pressable key={s.id} style={styles.servicePremiumCard}>
                    <View style={styles.serviceLeftBlock}>
                      {s.badge ? (
                        <View style={[styles.serviceBadge, { backgroundColor: s.badge.includes('VOLTA') || s.badge.includes('MAIS') ? 'rgba(239, 68, 68, 0.08)' : 'rgba(245, 158, 11, 0.08)' }]}>
                          <Text style={[styles.serviceBadgeText, { color: s.badge.includes('VOLTA') || s.badge.includes('MAIS') ? '#EF4444' : AMBER }]}>{s.badge}</Text>
                        </View>
                      ) : null}
                      <Text style={styles.serviceNameText}>{s.name}</Text>
                      <Text style={styles.serviceDetailText}>{s.detail}</Text>
                      <Text style={styles.servicePriceText}>{s.price}</Text>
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

            {/* ABA AVALIAÇÕES */}
            {activeTab === 'Avaliações' && (
              <View style={styles.reviewsContainer}>
                <Text style={styles.sectionHeaderTitle}>Métricas de Confiança</Text>
                <View style={styles.summaryPremiumCard}>
                  <View style={styles.leftSummaryBlock}>
                    <Text style={styles.bigRatingNumber}>4.9</Text>
                    <View style={styles.starsRowInline}>
                      {[1, 2, 3, 4, 5].map((x) => (
                        <MaterialIcons key={x} name="star" size={14} color={AMBER} />
                      ))}
                    </View>
                    <Text style={styles.totalReviewsLabel}>42 avaliações</Text>
                  </View>
                  <View style={styles.rightSummaryLines}>
                    {[5, 4, 3, 2, 1].map((n) => (
                      <View key={n} style={styles.barMetricRow}>
                        <Text style={styles.barMetricLabel}>{n}</Text>
                        <View style={styles.barBackgroundContainer}>
                          <View style={[styles.barActiveFill, { width: n === 5 ? '88%' : n === 4 ? '8%' : '2%' }]} />
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
                
                <Pressable 
                  style={styles.premiumActionBtnOutline} 
                  onPress={requireAuth(() => router.push({ pathname: '/avaliar', params: { id: id || '1', name: displayName } }))}
                >
                  <Text style={styles.premiumActionBtnOutlineText}>Deixar uma Avaliação</Text>
                </Pressable>
                
                {REVIEWS_MOCK.map((review) => (
                  <View key={review.id} style={styles.premiumCommentItem}>
                    <View style={styles.commentHeaderBlock}>
                      <View>
                        <Text style={styles.commentAuthorName}>{review.name}</Text>
                        <Text style={styles.commentDateText}>{review.date}</Text>
                      </View>
                      <View style={styles.commentStarsBlock}>
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <MaterialIcons key={i} name="star" size={12} color={AMBER} />
                        ))}
                      </View>
                    </View>
                    <Text style={styles.commentBodyText}>{review.text}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* ABA INFORMAÇÕES (COMPLETAMENTE REESTRUTURADA PARA REFLETIR O PRESTADOR) */}
            {activeTab === 'Informações' && (
              <View style={styles.infoContainer}>
                
                {/* 1. VISÃO GERAL (TAGS DE ATENDIMENTO) */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tagsScrollRow}>
                  {PROVIDER_INFO.tags.map((tag, i) => (
                    <View key={i} style={styles.infoTagChip}>
                      <MaterialIcons name="check-circle" size={14} color={HEADER_BLUE} />
                      <Text style={styles.infoTagText}>{tag}</Text>
                    </View>
                  ))}
                </ScrollView>

                {/* 2. BIOGRAFIA / SOBRE */}
                <Text style={styles.sectionHeaderTitleSpacer}>Sobre o Profissional</Text>
                <Text style={styles.aboutParagraphText}>
                  No {displayName}, acreditamos que o equilíbrio entre corpo e mente é a chave para uma vida plena. Oferecemos um refúgio de tranquilidade com infraestrutura moderna no Setor Bueno, focados no bem-estar total dos nossos clientes.
                </Text>

                {/* 3. COMODIDADES E INFRAESTRUTURA */}
                <Text style={styles.sectionHeaderTitleSpacer}>Comodidades do Espaço</Text>
                <View style={styles.amenitiesGrid}>
                  {PROVIDER_INFO.comodidades.map(comodidade => (
                    <View key={comodidade.id} style={styles.amenityBox}>
                      <Ionicons name={comodidade.icon as any} size={20} color="#4B5563" />
                      <Text style={styles.amenityBoxText}>{comodidade.label}</Text>
                    </View>
                  ))}
                </View>

                {/* 4. FORMAS DE PAGAMENTO ACEITAS */}
                <Text style={styles.sectionHeaderTitleSpacer}>Pagamentos Aceitos</Text>
                <View style={styles.paymentsGrid}>
                  {PROVIDER_INFO.pagamentos.map(pag => (
                    <View key={pag.id} style={styles.paymentBadge}>
                      {pag.lib === 'Ionicons' 
                        ? <Ionicons name={pag.icon as any} size={16} color={pag.color} /> 
                        : <FontAwesome name={pag.icon as any} size={14} color={pag.color} />
                      }
                      <Text style={styles.paymentBadgeText}>{pag.label}</Text>
                    </View>
                  ))}
                </View>

                {/* 5. REDES SOCIAIS E LINKS */}
                <Text style={styles.sectionHeaderTitleSpacer}>Presença Digital</Text>
                <View style={styles.socialCard}>
                  <Pressable style={styles.socialRow}>
                    <View style={[styles.socialIconBg, { backgroundColor: '#E1306C' }]}>
                      <FontAwesome name="instagram" size={16} color="#FFF" />
                    </View>
                    <Text style={styles.socialText}>{PROVIDER_INFO.social.instagram}</Text>
                    <MaterialIcons name="open-in-new" size={18} color="#9CA3AF" />
                  </Pressable>
                  <View style={styles.socialDivider} />
                  <Pressable style={styles.socialRow}>
                    <View style={[styles.socialIconBg, { backgroundColor: HEADER_BLUE }]}>
                      <Ionicons name="globe-outline" size={16} color="#FFF" />
                    </View>
                    <Text style={styles.socialText}>{PROVIDER_INFO.social.website}</Text>
                    <MaterialIcons name="open-in-new" size={18} color="#9CA3AF" />
                  </Pressable>
                </View>

                {/* 6. GALERIA E ESTRUTURA */}
                <Text style={styles.sectionHeaderTitleSpacer}>Galeria</Text>
                <View style={styles.premiumGalleryGrid}>
                  {GALLERY.map((uri, i) => (
                    <Image key={i} source={{ uri }} style={styles.galleryGridImage} />
                  ))}
                </View>

                {/* 7. LOCALIZAÇÃO */}
                <Text style={styles.sectionHeaderTitleSpacer}>Localização</Text>
                <View style={styles.immersiveMapCard}>
                  <View style={styles.mapVisualContainer}>
                    <MaterialIcons name="location-on" size={36} color={HEADER_BLUE} />
                    <Text style={styles.mapClickLabel}>Toque para abrir no GPS</Text>
                  </View>
                  <View style={styles.mapDetailsBlock}>
                    <Text style={styles.addressLineBold}>T-27, N° 1432, Ed. Business Tower</Text>
                    <Text style={styles.addressLineLight}>Setor Bueno, Goiânia - GO</Text>
                  </View>
                </View>

                {/* 8. ESPECIALISTA RESPONSÁVEL */}
                <Text style={styles.sectionHeaderTitleSpacer}>Especialista Responsável</Text>
                <View style={styles.specialistPremiumCard}>
                  <Image source={{ uri: SPECIALIST_AVATAR }} style={styles.specialistProfileAvatar} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.specialistNameText}>Mariana Costa</Text>
                    <Text style={styles.specialistRoleText}>Fisioterapeuta e Massoterapeuta</Text>
                  </View>
                  <View style={styles.verifiedBadgeIconCircle}>
                    <MaterialIcons name="verified" size={18} color="#fff" />
                  </View>
                </View>

              </View>
            )}

          </View>
        </View>
      </ScrollView>

      {/* BOTÃO WHATSAPP PREMIUM FLUTUANTE */}
      <Pressable style={styles.whatsappPremiumFab} onPress={() => {/* Lógica de redirecionamento */}}>
        <FontAwesome name="whatsapp" size={26} color="#fff" />
      </Pressable>

      {/* FOOTER FIXO PREMIUM E CLEAN */}
      <View style={styles.premiumFooterContainer}>
        <Pressable 
          style={styles.footerMessageBtn} 
          onPress={requireAuth(() => router.push({ 
            pathname: '/chat/[id]', 
            params: { id: String(id || 'lumina'), name: displayName } 
          }))}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={22} color="#4B5563" />
          <Text style={styles.footerMessageBtnText}>Mensagem</Text>
        </Pressable>
        
        <Pressable 
          style={styles.footerMainBookBtn} 
          onPress={requireAuth(() => router.push({ pathname: '/agendamento', params: { name: displayName, providerId: String(id || '') } }))}
        >
          <Text style={styles.footerMainBookBtnText}>Solicitar Agendamento</Text>
        </Pressable>
      </View>
    </View>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 12 },
  default: { elevation: 3 },
});

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  safe: { flex: 1 },

  // CABEÇALHO FLUTUANTE COM BLUR SIMULADO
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
  heroBadge: { position: 'absolute', bottom: 32, right: 20, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  heroBadgeText: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 11 },

  // ENVELOPE DO CARTÃO EM OVERLAP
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

  categoryPill: { alignSelf: 'flex-start', backgroundColor: 'rgba(0, 102, 255, 0.06)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 10 },
  categoryPillText: { fontFamily: fonts.bodyBold, fontSize: 10, color: HEADER_BLUE, letterSpacing: 0.5 },
  title: { fontFamily: fonts.headline, fontSize: 24, color: '#1A1A1A', lineHeight: 30 },
  
  ratingLocationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  ratingRowInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingBold: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  ratingCount: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', marginLeft: 2 },
  bulletSeparator: { marginHorizontal: 8, color: '#D1D5DB' },
  locationSubText: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280' },

  // BARRA DE ABAS EM FORMATO PÍLULA PREMIUM
  tabBarContainer: { marginTop: 20, alignItems: 'center' },
  tabBarInner: { flexDirection: 'row', backgroundColor: '#E5E7EB', padding: 4, borderRadius: 16, width: '100%' },
  tabPillButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  tabPillButtonActive: { backgroundColor: '#FFFFFF', ...ultraShadow },
  tabPillText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#6B7280' },
  tabPillTextActive: { color: HEADER_BLUE },

  tabContentArea: { marginTop: 24 },

  // ABA DE SERVIÇOS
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
  serviceBadge: { alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, marginBottom: 6 },
  serviceBadgeText: { fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 0.3 },
  serviceNameText: { fontFamily: fonts.headline, fontSize: 15, color: '#1A1A1A' },
  serviceDetailText: { fontFamily: fonts.body, fontSize: 12, color: '#6B7280', marginTop: 4, lineHeight: 18 },
  servicePriceText: { fontFamily: fonts.headline, fontSize: 16, color: HEADER_BLUE, marginTop: 10 },
  inlineReserveBtn: { backgroundColor: 'rgba(0, 102, 255, 0.08)', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  inlineReserveBtnText: { fontFamily: fonts.bodyBold, fontSize: 11, color: HEADER_BLUE },

  // ABA DE AVALIAÇÕES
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

  // ABA DE INFORMAÇÕES (REESTRUTURADA)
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

  premiumGalleryGrid: { flexDirection: 'row', gap: 12 },
  galleryGridImage: { flex: 1, height: 120, borderRadius: 16, backgroundColor: '#E5E7EB', resizeMode: 'cover' },
  
  immersiveMapCard: { backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#E5E7EB', overflow: 'hidden', ...ultraShadow },
  mapVisualContainer: { height: 140, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', gap: 6 },
  mapClickLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: HEADER_BLUE },
  mapDetailsBlock: { padding: 16 },
  addressLineBold: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  addressLineLight: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280', marginTop: 2 },

  specialistPremiumCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, backgroundColor: '#1E293B', borderRadius: 20 },
  specialistProfileAvatar: { width: 44, height: 44, borderRadius: 14, borderWidth: 2, borderColor: '#334155' },
  specialistNameText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#FFFFFF' },
  specialistRoleText: { fontFamily: fonts.body, fontSize: 12, color: '#94A3B8', marginTop: 2 },
  verifiedBadgeIconCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  
  // WHATSAPP FLOATING BUTTON
  whatsappPremiumFab: { position: 'absolute', right: 20, bottom: 96, width: 52, height: 52, borderRadius: 26, backgroundColor: '#25D366', alignItems: 'center', justifyContent: 'center', ...ultraShadow },
  
  // FOOTER FIXO PREMIUM
  premiumFooterContainer: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 16, 
    paddingHorizontal: 20, 
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16, 
    backgroundColor: '#FFFFFF', 
    borderTopWidth: 1, 
    borderTopColor: '#F3F4F6',
    ...ultraShadow
  },
  footerMessageBtn: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  footerMessageBtnText: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#4B5563', marginTop: 4 },
  footerMainBookBtn: { flex: 1, backgroundColor: HEADER_BLUE, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  footerMainBookBtnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#FFFFFF' },
});