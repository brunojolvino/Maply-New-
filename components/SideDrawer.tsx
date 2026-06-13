import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Dimensions, Platform, Image } from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { setStatusBarHidden } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { useDrawer } from '../contexts/DrawerContext';
import { useAuth } from '../contexts/AuthContext';

const BLUE = '#0066FF';
const SCREEN_W = Dimensions.get('window').width;
const DRAWER_W = Math.min(320, SCREEN_W * 0.82);

// ÍCONES PREMIUM COM IDENTIDADES DE COR EXCLUSIVAS
const ITEMS = [
  { id: 'pro', icon: 'work' as const, label: 'Seja um Profissional Parceiro', bg: 'rgba(139, 92, 246, 0.08)', color: '#8B5CF6' },
  { id: 'plans', icon: 'workspace-premium' as const, label: 'Planos e Assinaturas', bg: 'rgba(245, 158, 11, 0.08)', color: '#F59E0B' },
  { id: 'help', icon: 'help-outline' as const, label: 'Central de Ajuda', bg: 'rgba(0, 102, 255, 0.08)', color: BLUE },
  { id: 'about', icon: 'info-outline' as const, label: 'Sobre o Maply', bg: 'rgba(107, 114, 128, 0.08)', color: '#6B7280' },
];

export default function SideDrawer() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { open, closeDrawer } = useDrawer();
  const { user, isLoggedIn, logout } = useAuth();
  
  const translateX = useRef(new Animated.Value(-DRAWER_W)).current;
  const backdrop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setStatusBarHidden(open, 'fade');
  }, [open]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateX, { toValue: open ? 0 : -DRAWER_W, duration: 240, useNativeDriver: true }),
      Animated.timing(backdrop, { toValue: open ? 1 : 0, duration: 240, useNativeDriver: true }),
    ]).start();
  }, [open]);

  const handle = (id: string) => {
    closeDrawer();
    setTimeout(() => {
      if (id === 'pro') {
        if (!isLoggedIn) router.push('/auth/login');
        else if (user?.isProvider) router.push('/perfil-prestador');
        else router.push('/auth/cadastro-prestador');
      } else if (id === 'plans') {
        router.push('/planos-assinatura');
      } else if (id === 'help') {
        router.push('/central-ajuda');
      } else if (id === 'about') {
        router.push('/sobre-maply');
      }
    }, 220);
  };

  const handleLogout = () => { closeDrawer(); setTimeout(() => logout(), 220); };

  return (
    <View pointerEvents={open ? 'auto' : 'none'} style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.backdrop, { opacity: backdrop }]}>
        <Pressable style={{ flex: 1 }} onPress={closeDrawer} />
      </Animated.View>

      <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
        <SafeAreaView style={styles.safeAreaContainer} edges={['top', 'left', 'bottom']}>
          
          {/* CABEÇALHO DO MENU */}
          <View style={styles.header}>
            <Text style={styles.logo}>Maply</Text>
            <Pressable onPress={closeDrawer} hitSlop={8} style={styles.closeBtn}>
              <MaterialIcons name="close" size={22} color="#1A1A1A" />
            </Pressable>
          </View>

          {/* CARD DO USUÁRIO PORTAL - CORRIGIDO PARA DIRECIONAR PARA /tabs/perfil */}
          {isLoggedIn ? (
            <Pressable 
              style={styles.userCard} 
              onPress={() => { closeDrawer(); setTimeout(() => router.push('/tabs/perfil'), 220); }}
            >
              <Image source={{ uri: user?.avatar }} style={styles.avatar} />
              <View style={styles.userTextInfo}>
                <Text style={styles.userName} numberOfLines={1}>{user?.name}</Text>
                <Text style={styles.userEmail} numberOfLines={1}>{user?.email}</Text>
                <Text style={styles.viewProfileLink}>Ver meu perfil</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color="#D1D5DB" />
            </Pressable>
          ) : (
            <Pressable 
              style={styles.loginCard} 
              onPress={() => { closeDrawer(); setTimeout(() => router.push('/auth/login'), 220); }}
            >
              <View style={styles.loginIconWrap}>
                <MaterialIcons name="login" size={20} color={BLUE} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.loginText}>Entrar na minha conta</Text>
                <Text style={styles.loginSub}>Aceda a todos os recursos</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
            </Pressable>
          )}

          {/* ILHA DE MENUS AGRUPADOS COM CORES */}
          <Text style={styles.menuGroupTitle}>Navegação principal</Text>
          <View style={styles.menuIsland}>
            {ITEMS.map((it, index) => (
              <View key={it.id}>
                <Pressable style={styles.row} onPress={() => handle(it.id)}>
                  <View style={[styles.iconWrap, { backgroundColor: it.bg }]}>
                    <MaterialIcons name={it.icon} size={20} color={it.color} />
                  </View>
                  <Text style={styles.rowText}>{it.label}</Text>
                  <MaterialIcons name="chevron-right" size={18} color="#D1D5DB" />
                </Pressable>
                {index < ITEMS.length - 1 && <View style={styles.rowDivider} />}
              </View>
            ))}
          </View>

          <View style={{ flex: 1 }} />

          {/* SESSÃO DE LOGOUT ILHADA */}
          {isLoggedIn ? (
            <View style={styles.logoutWrapper}>
              <Pressable style={styles.logoutBtn} onPress={handleLogout}>
                <MaterialIcons name="logout" size={18} color="#FF4444" />
                <Text style={styles.logoutText}>Sair da Conta</Text>
              </Pressable>
            </View>
          ) : null}

          {/* WATERMARK DE ELITE NO RODAPÉ */}
          <View style={styles.footerContainer}>
            <Text style={styles.footerVersion}>MAPLY • V2.4.0</Text>
            <Text style={styles.footerWatermark}>CENTRO DE COMANDO</Text>
          </View>
          
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

const ultraShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10 },
  default: { elevation: 2 },
});

const createStyles = (colors: any) => StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  
  drawer: { 
    position: 'absolute', top: 0, bottom: 0, left: 0, width: DRAWER_W, 
    backgroundColor: '#F8F9FE',
    ...Platform.select({ 
      ios: { shadowColor: '#000', shadowOffset: { width: 4, height: 0 }, shadowOpacity: 0.1, shadowRadius: 16 }, 
      android: { elevation: 16 }, 
      default: {} 
    }) 
  },
  
  safeAreaContainer: { flex: 1 },
  
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  logo: { fontFamily: fonts.headline, fontSize: 24, color: BLUE, letterSpacing: -0.5 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' },

  userCard: { 
    flexDirection: 'row', alignItems: 'center', padding: 16, 
    backgroundColor: '#FFFFFF', marginHorizontal: 16, borderRadius: 20,
    marginTop: 8, ...ultraShadow 
  },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#E5E7EB' },
  userTextInfo: { flex: 1, marginLeft: 12, gap: 1 },
  userName: { fontFamily: fonts.headline, fontSize: 15, color: '#1A1A1A' },
  userEmail: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  viewProfileLink: { fontFamily: fonts.bodyBold, fontSize: 11, color: BLUE, marginTop: 4 },

  loginCard: { 
    flexDirection: 'row', alignItems: 'center', padding: 16, 
    backgroundColor: '#FFFFFF', marginHorizontal: 16, borderRadius: 20, 
    marginTop: 8, ...ultraShadow 
  },
  loginIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0, 102, 255, 0.08)', alignItems: 'center', justifyContent: 'center' },
  loginText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  loginSub: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', marginTop: 1 },

  menuGroupTitle: { fontFamily: fonts.headline, fontSize: 11, color: '#9CA3AF', marginTop: 28, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8, marginLeft: 22 },
  
  menuIsland: { backgroundColor: '#FFFFFF', borderRadius: 24, marginHorizontal: 16, overflow: 'hidden', ...ultraShadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  iconWrap: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  rowDivider: { height: 1, backgroundColor: '#F3F4F6', marginLeft: 66 },

  logoutWrapper: { paddingHorizontal: 16, marginBottom: 16 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 16, backgroundColor: '#FFF1F1', borderWidth: 1, borderColor: '#FEE2E2' },
  logoutText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FF4444' },

  footerContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 2 },
  footerVersion: { fontFamily: fonts.headline, fontSize: 10, color: '#D1D5DB', letterSpacing: 1.5 },
  footerWatermark: { fontFamily: fonts.bodyBold, fontSize: 8, color: '#E5E7EB', letterSpacing: 2 }
});