import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Platform, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { fonts } from '../../constants/theme';
import { useThemeColors } from '../../contexts/ThemeContext';
import { AVATAR_URL } from '../../constants/mockData';
import { useAuth } from '../../contexts/AuthContext';
import { useDrawer } from '../../contexts/DrawerContext';
import { supabase } from '../../services/supabaseClient'; 

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEADER_BLUE = '#0066FF';

export default function Perfil() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { user, isLoggedIn, logout } = useAuth();
  
  // Hook para abrir o menu lateral (Drawer)
  const { openDrawer } = useDrawer();

  // 🚀 ESTADO PARA A BOLINHA VERMELHA (Orçamentos não lidos)
  const [orcamentosNaoLidos, setOrcamentosNaoLidos] = useState(0);

  // 🚀 BUSCAR ORÇAMENTOS NÃO LIDOS NO BANCO
  useEffect(() => {
    const buscarNotificacoes = async () => {
      if (!user?.id) return;

      try {
        // Conectado com a sua tabela 'orcamentos' da imagem!
        const { count, error } = await supabase
          .from('orcamentos') 
          .select('*', { count: 'exact', head: true })
          .eq('client_id', user.id) // Confirme se a coluna é client_id ou user_id
          .eq('is_read', false);    // Confirme se a coluna é is_read ou lido

        if (!error && count !== null) {
          setOrcamentosNaoLidos(count);
        }
      } catch (err) {
        console.log("Erro ao buscar orçamentos não lidos", err);
      }
    };

    if (isLoggedIn) {
      buscarNotificacoes();
    }
  }, [user?.id, isLoggedIn]);

  // TELA PARA USUÁRIO NÃO LOGADO
  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.fixedHeader}>
          <View style={styles.customHeaderRow}>
            <Pressable style={styles.iconBtn} onPress={() => { if (typeof openDrawer === 'function') openDrawer(); }}>
              <Ionicons name="menu" size={32} color="#FFFFFF" />
            </Pressable>
            <View style={styles.logoContainerAbsolute} pointerEvents="none">
              <Text style={styles.headerLogoText}>Meu Perfil</Text>
            </View>
            <View style={{ width: 34 }} />
          </View>
        </View>
        <View style={[styles.contentArea, { alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
          <View style={{ width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 102, 255, 0.1)' }}>
            <MaterialIcons name="person" size={48} color={HEADER_BLUE} />
          </View>
          <Text style={{ fontFamily: fonts.headline, fontSize: 22, color: '#1A1A1A', textAlign: 'center', marginTop: 16 }}>Você ainda não entrou</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#6B7280', textAlign: 'center', marginTop: 8, lineHeight: 19 }}>
            Faça login ou crie uma conta para acessar seu perfil, agendamentos e favoritos.
          </Text>
          <Pressable style={{ marginTop: 22, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 9999, backgroundColor: HEADER_BLUE }} onPress={() => router.push('/auth/login')}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: '#fff' }}>Entrar na minha conta</Text>
          </Pressable>
          <Pressable style={{ marginTop: 12 }} onPress={() => router.push('/auth/cadastro')}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: HEADER_BLUE }}>Criar uma conta</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const handleMenuPress = (id: string) => {
    if (id === 'salvos') {
      router.push('/salvos');
    } else if (id === 'orcamentos') {
      // Quando ele clica, zera a bolinha temporariamente na tela
      setOrcamentosNaoLidos(0); 
      router.push('/meus-orcamentos');
    } else if (id === 'proProfile') {
      // Vai direto para o perfil do prestador, sem barreiras!
      router.push('/perfil-prestador');
    } else if (id === 'info') {
      router.push('/informacoes-pessoais');
    } else if (id === 'notif') {
      router.push('/notificacoes');
    } else if (id === 'sec') {
      router.push('/seguranca');
    } else if (id === 'priv') {
      router.push('/privacidade');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="light" />
      
      <View style={styles.fixedHeader}>
        <View style={styles.customHeaderRow}>
          <Pressable style={styles.iconBtn} onPress={() => { if (typeof openDrawer === 'function') openDrawer(); }}>
            <Ionicons name="menu" size={32} color="#FFFFFF" />
          </Pressable>

          <View style={styles.logoContainerAbsolute} pointerEvents="none">
            <Text style={styles.headerLogoText}>Meu Perfil</Text>
          </View>
          
          <Pressable style={styles.iconBtn} onPress={() => {}}>
            <Ionicons name="qr-code-outline" size={26} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      <View style={styles.contentArea}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          
          <View style={styles.overscrollFix} />
          <View style={styles.blueExtension} />

          <View style={styles.overlapContainer}>
            
            <View style={styles.profileHeroCard}>
              <View style={styles.avatarRow}>
                <View style={styles.avatarWrapper}>
                  <Image source={{ uri: user?.avatar || AVATAR_URL }} style={styles.largeAvatar} />
                  <Pressable style={styles.editAvatarBtn}>
                    <MaterialIcons name="photo-camera" size={14} color="#fff" />
                  </Pressable>
                </View>

                <View style={styles.userMainInfo}>
                  <View style={styles.nameBadgeRow}>
                    <Text style={styles.userName} numberOfLines={1}>{user?.name || 'Usuário Maply'}</Text>
                  </View>
                  <Text style={styles.userEmail} numberOfLines={1}>{user?.email || 'usuario@email.com'}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.groupTitle}>Minhas Atividades</Text>
            <View style={styles.menuIsland}>
              
              <Pressable style={styles.menuRow} onPress={() => handleMenuPress('salvos')}>
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
                  <MaterialIcons name="favorite" size={20} color="#EF4444" />
                </View>
                <Text style={styles.menuLabel}>Salvos</Text>
                <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable style={styles.menuRow} onPress={() => handleMenuPress('orcamentos')}>
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                  <MaterialIcons name="receipt" size={20} color="#10B981" />
                </View>
                <Text style={styles.menuLabel}>Meus Orçamentos</Text>
                
                {/* A BOLINHA VERMELHA APARECE AQUI SE TIVER ORÇAMENTOS NÃO LIDOS */}
                {orcamentosNaoLidos > 0 && (
                  <View style={styles.redBadge}>
                    <Text style={styles.redBadgeText}>{orcamentosNaoLidos}</Text>
                  </View>
                )}

                <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
              </Pressable>

            </View>

            <Text style={styles.groupTitle}>Maply para Profissionais</Text>
            <View style={styles.menuIsland}>
              <Pressable style={styles.menuRow} onPress={() => handleMenuPress('proProfile')}>
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}>
                  <MaterialIcons name="storefront" size={20} color="#F59E0B" />
                </View>
                <Text style={styles.menuLabel}>Meu Perfil Profissional</Text>
                <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
              </Pressable>
            </View>

            <Text style={styles.groupTitle}>Minha Conta</Text>
            <View style={styles.menuIsland}>
              <Pressable style={styles.menuRow} onPress={() => handleMenuPress('info')}>
                <View style={styles.menuIcon}>
                  <MaterialIcons name="person" size={20} color={HEADER_BLUE} />
                </View>
                <Text style={styles.menuLabel}>Informações Pessoais</Text>
                <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
              </Pressable>
              
              <View style={styles.rowDivider} />

              <Pressable style={styles.menuRow} onPress={() => handleMenuPress('notif')}>
                <View style={styles.menuIcon}>
                  <MaterialIcons name="notifications" size={20} color={HEADER_BLUE} />
                </View>
                <Text style={styles.menuLabel}>Notificações</Text>
                <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
              </Pressable>
            </View>

            <Text style={styles.groupTitle}>Segurança e Privacidade</Text>
            <View style={styles.menuIsland}>
              <Pressable style={styles.menuRow} onPress={() => handleMenuPress('sec')}>
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                  <MaterialIcons name="security" size={20} color="#10B981" />
                </View>
                <Text style={styles.menuLabel}>Segurança da Conta</Text>
                <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable style={styles.menuRow} onPress={() => handleMenuPress('priv')}>
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                  <MaterialIcons name="lock" size={20} color="#10B981" />
                </View>
                <Text style={styles.menuLabel}>Privacidade de Dados</Text>
                <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
              </Pressable>
            </View>

            <Pressable style={styles.logoutBtn} onPress={logout}>
              <MaterialIcons name="logout" size={20} color="#FF4444" />
              <Text style={styles.logoutText}>Sair da Conta</Text>
            </Pressable>

          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 16 },
  default: { elevation: 8 },
});

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: HEADER_BLUE },
  
  fixedHeader: { backgroundColor: HEADER_BLUE, paddingBottom: 16, zIndex: 10 },
  customHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 44, marginTop: 12 },
  iconBtn: { padding: 4, zIndex: 11 },
  logoContainerAbsolute: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  headerLogoText: { fontFamily: fonts.headline, fontSize: 20, color: '#FFFFFF', textAlign: 'center' },

  contentArea: { flex: 1, backgroundColor: '#F8F9FE' },
  scroll: { paddingBottom: 100 },

  overscrollFix: {
    position: 'absolute',
    top: -1000,
    left: 0,
    right: 0,
    height: 1000,
    backgroundColor: HEADER_BLUE,
  },

  blueExtension: {
    backgroundColor: HEADER_BLUE,
    height: 65,
    borderBottomLeftRadius: 10, 
    borderBottomRightRadius: 10,
  },

  overlapContainer: {
    paddingHorizontal: 20,
    marginTop: -45, 
  },

  profileHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    ...ultraShadow, 
  },
  
  avatarRow: { flexDirection: 'row', alignItems: 'center' },
  avatarWrapper: { position: 'relative' },
  largeAvatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#F3F4F6' },
  editAvatarBtn: { 
    position: 'absolute', 
    bottom: -2, 
    right: -2, 
    backgroundColor: HEADER_BLUE, 
    width: 26, 
    height: 26, 
    borderRadius: 13, 
    alignItems: 'center', 
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF'
  },
  userMainInfo: { flex: 1, marginLeft: 16, gap: 2 },
  nameBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%' },
  userName: { fontFamily: fonts.headline, fontSize: 18, color: '#1A1A1A', maxWidth: '65%' },
  
  userEmail: { fontFamily: fonts.body, fontSize: 13, color: '#6B7280' },

  groupTitle: { fontFamily: fonts.headline, fontSize: 14, color: '#6B7280', marginTop: 24, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 4 },
  menuIsland: { backgroundColor: '#FFFFFF', borderRadius: 20, overflow: 'hidden', ...ultraShadow },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16 },
  menuIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0, 102, 255, 0.08)', alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  rowDivider: { height: 1, backgroundColor: '#F3F4F6', marginLeft: 66 }, 

  redBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    minWidth: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  redBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: '#FFFFFF',
  },

  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 32, paddingVertical: 16, borderRadius: 20, backgroundColor: '#FFF1F1', borderWidth: 1, borderColor: '#FEE2E2' },
  logoutText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#FF4444' },
});