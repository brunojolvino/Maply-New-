import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Platform, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEADER_BLUE = '#0066FF';
const CARD_WIDTH = SCREEN_WIDTH - 40; // Ocupa a tela tirando as margens
const TRASH_WIDTH = 80; // Largura do botão de apagar oculto

// 1. DADOS MOCKADOS ENRIQUECIDOS COM "ALERTAS DE URGÊNCIA"
const MOCK_SAVED = [
  { 
    id: 's1', name: 'João Encanador', category: 'Casa', rating: 4.9, price: 'R$ 80/h', 
    image: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80', 
    alert: '🔥 Alta procura' 
  },
  { 
    id: 's2', name: 'Maria Diarista', category: 'Limpeza', rating: 5.0, price: 'R$ 150/dia', 
    image: 'https://randomuser.me/api/portraits/women/44.jpg', 
    alert: '💰 Baixou o preço' 
  },
  { 
    id: 's3', name: 'Oficina do Toninho', category: 'Mecânica', rating: 4.7, price: 'Orçamento', 
    image: 'https://images.unsplash.com/photo-1613214149922-f1809c99b414?auto=format&fit=crop&w=300&q=80', 
    alert: '' 
  },
  { 
    id: 's4', name: 'Studio Arkhos', category: 'Beleza', rating: 4.9, price: 'R$ 120', 
    image: 'https://images.unsplash.com/photo-1517646287270-a569ca4b34cc?auto=format&fit=crop&w=300&q=80', 
    alert: '✨ Agenda aberta' 
  }
];

const CATEGORIES = ['Todos', 'Casa', 'Limpeza', 'Beleza', 'Mecânica'];

export default function Salvos() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  
  // Estados para Filtro de Coleções e Lista
  const [activeFolder, setActiveFolder] = useState('Todos');
  const [items, setItems] = useState(MOCK_SAVED);

  // Filtragem dinâmica instantânea
  const filteredItems = items.filter(item => activeFolder === 'Todos' || item.category === activeFolder);

  const removeItem = (id: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== id));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="light" />
      
      {/* CABEÇALHO CUSTOMIZADO COM SETA DE VOLTAR */}
      <View style={styles.fixedHeader}>
        <View style={styles.customHeaderRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <MaterialIcons name="arrow-back" size={26} color="#FFF" />
          </Pressable>
          
          <View style={styles.headerTitleContainer} pointerEvents="none">
            <Text style={styles.headerTitle}>Salvos</Text>
          </View>
          
          {/* View invisível à direita para equilibrar o flex row space-between */}
          <View style={{ width: 26 }} />
        </View>
      </View>

      <View style={styles.contentArea}>
        
        {/* PASTAS / COLEÇÕES INTELIGENTES NO TOPO */}
        <View style={styles.foldersWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.foldersScroll}>
            {CATEGORIES.map(cat => (
              <Pressable 
                key={cat} 
                style={[styles.folderChip, activeFolder === cat && styles.folderChipActive]}
                onPress={() => setActiveFolder(cat)}
              >
                <Text style={[styles.folderText, activeFolder === cat && styles.folderTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          
          <View style={styles.headerTextContainer}>
            <Text style={styles.h1}>Cofre de Desejos</Text>
            <Text style={styles.subtitle}>Os seus profissionais favoritos organizados para contratar depois.</Text>
          </View>
          
          <View style={styles.listWrap}>
            {filteredItems.length > 0 ? (
              filteredItems.map(s => (
                
                /* GESTO NATIVO: SWIPE-TO-DELETE */
                <View key={s.id} style={styles.swipeContainer}>
                  
                  {/* Botão Vermelho Oculto por baixo */}
                  <View style={styles.hiddenActionArea}>
                    <Pressable style={styles.trashAction} onPress={() => removeItem(s.id)}>
                      <Ionicons name="trash" size={24} color="#FFFFFF" />
                      <Text style={styles.trashText}>Apagar</Text>
                    </Pressable>
                  </View>

                  {/* Camada do Card que pode ser deslizada para a esquerda */}
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false} 
                    pagingEnabled 
                    snapToInterval={TRASH_WIDTH} 
                    decelerationRate="fast"
                    contentContainerStyle={{ width: CARD_WIDTH + TRASH_WIDTH }}
                  >
                    {/* O CARD HORIZONTAL EM SI */}
                    <Pressable 
                      style={styles.cardFront} 
                      onPress={() => router.push({ pathname: '/prestador/[id]', params: { id: s.id, name: s.name } })}
                    >
                      <View style={styles.cardImageWrap}>
                        <Image source={{ uri: s.image }} style={styles.cardImage} />
                        {/* Coração preenchido no topo da imagem */}
                        <View style={styles.heartBadge}>
                          <Ionicons name="heart" size={14} color="#FF4444" />
                        </View>
                      </View>

                      <View style={styles.cardInfo}>
                        <View style={styles.infoTop}>
                          <View style={styles.titleRow}>
                            <Text style={styles.cardTitle} numberOfLines={1}>{s.name}</Text>
                            <View style={styles.ratingBadge}>
                              <MaterialIcons name="star" size={12} color="#fcd400" />
                              <Text style={styles.ratingText}>{s.rating.toFixed(1)}</Text>
                            </View>
                          </View>
                          <Text style={styles.cardCategory}>{s.category}</Text>
                        </View>

                        <View style={styles.infoBottom}>
                          {/* Se não houver alerta, renderiza uma View vazia para manter o alinhamento */}
                          {s.alert ? (
                            <View style={styles.alertTag}>
                              <Text style={styles.alertText}>{s.alert}</Text>
                            </View>
                          ) : <View />}
                          <Text style={styles.cardPrice}>{s.price}</Text>
                        </View>
                      </View>
                    </Pressable>
                    
                    {/* Espaço em branco para permitir empurrar o card */}
                    <View style={{ width: TRASH_WIDTH }} />
                  </ScrollView>
                </View>
              ))
            ) : (
              /* EMPTY STATE PREMIUM */
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIconBg}>
                  <Ionicons name="heart-dislike-outline" size={48} color="#9CA3AF" />
                </View>
                <Text style={styles.emptyTitle}>Pasta vazia</Text>
                <Text style={styles.emptySub}>Nenhum profissional salvo na categoria "{activeFolder}".</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// Sombra difusa e elegante
const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16 },
  default: { elevation: 4 },
});

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: HEADER_BLUE },
  
  // ESTILOS DO NOVO CABEÇALHO COM SUPORTE A CENTRALIZAÇÃO PERFEITA
  fixedHeader: { 
    backgroundColor: HEADER_BLUE, 
    paddingBottom: 12, 
    paddingTop: Platform.OS === 'ios' ? 10 : 16,
    zIndex: 10 
  },
  customHeaderRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    height: 44 
  },
  backBtn: { padding: 4, zIndex: 11 },
  headerTitleContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#FFFFFF', textAlign: 'center' },

  contentArea: { flex: 1, backgroundColor: '#F8F9FE' }, 
  
  // Filtro de Pastas (Coleções)
  foldersWrapper: { backgroundColor: '#FFFFFF', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  foldersScroll: { paddingHorizontal: 20, gap: 10 },
  folderChip: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB' },
  folderChipActive: { backgroundColor: HEADER_BLUE, borderColor: HEADER_BLUE },
  folderText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  folderTextActive: { color: '#FFFFFF' },

  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 100 },
  
  headerTextContainer: { marginBottom: 20 },
  h1: { fontFamily: fonts.headline, fontSize: 24, color: '#1A1A1A' },
  subtitle: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', marginTop: 4 },

  listWrap: { gap: 16 },
  
  // CONTAINER DO GESTO (SWIPE TO DELETE)
  swipeContainer: {
    width: CARD_WIDTH,
    backgroundColor: '#EF4444', 
    borderRadius: 20,
    overflow: 'hidden', 
    ...(ultraShadow as object),
  },
  
  // ÁREA DA LIXEIRA OCULTA
  hiddenActionArea: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: TRASH_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trashAction: { alignItems: 'center', justifyContent: 'center' },
  trashText: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#FFFFFF', marginTop: 4 },

  // O CARD HORIZONTAL EM SI
  cardFront: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    padding: 12,
  },
  
  cardImageWrap: { position: 'relative' },
  cardImage: { width: 90, height: 90, borderRadius: 14, backgroundColor: '#E5E7EB' },
  heartBadge: { position: 'absolute', top: 6, left: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },

  cardInfo: { flex: 1, marginLeft: 14, justifyContent: 'space-between', paddingVertical: 2 },
  infoTop: { gap: 2 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A', flex: 1, paddingRight: 8 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ratingText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#4B5563' },
  cardCategory: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280' },

  infoBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 8 },
  alertTag: { backgroundColor: '#FEF2F2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  alertText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#EF4444' },
  cardPrice: { fontFamily: fonts.bodyBold, fontSize: 14, color: HEADER_BLUE },

  // EMPTY STATE Premium
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyIconBg: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A', marginBottom: 8 },
  emptySub: { fontFamily: fonts.body, fontSize: 14, color: '#6B7280', textAlign: 'center' },
});