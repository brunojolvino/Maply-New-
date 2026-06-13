import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, Text, ActivityIndicator } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Montserrat_700Bold } from '@expo-google-fonts/montserrat';
import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { colors } from '../constants/theme';
import { AuthProvider } from '../contexts/AuthContext';
import { DrawerProvider } from '../contexts/DrawerContext';
import { ThemeProvider, useThemeColors } from '../contexts/ThemeContext';
import SideDrawer from '../components/SideDrawer';

import * as Notifications from 'expo-notifications';

// Adicionamos o "as any" no final para o TypeScript parar de reclamar
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  } as any), 
});



// 1. Blindagem no início (impede erro se já estiver oculta)
SplashScreen.preventAutoHideAsync().catch(() => {});

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error) { console.error('App error:', error); }
  render() {
    if (this.state.error) {
      return (
        <View style={{ flex: 1, padding: 24, justifyContent: 'center', backgroundColor: colors.surface }}>
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 8 }}>Something went wrong</Text>
          <Text style={{ color: colors.error }}>{String(this.state.error?.message ?? this.state.error)}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Montserrat_700Bold,
    Inter_400Regular,
    Inter_600SemiBold,
  });

  // 2. Blindagem ao esconder a tela após carregar as fontes
  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [loaded, error]);

  // 3. Blindagem no fechamento de segurança por tempo (timeout)
  useEffect(() => {
    const t = setTimeout(() => { 
      SplashScreen.hideAsync().catch(() => {}); 
    }, 3000);
    return () => clearTimeout(t);
  }, []);

  if (!loaded && !error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <ThemeProvider>
      <AuthProvider>
      <DrawerProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="tabs" />
        <Stack.Screen name="auth/login" options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
        <Stack.Screen name="auth/cadastro" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="auth/cadastro-prestador" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="auth/forgot-password" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="(auth)/login" options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
        <Stack.Screen name="(auth)/register" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="(auth)/forgot-password" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="prestador/[id]" options={{ animation: 'slide_from_right' }} />
        
        {/* AQUI ESTÁ A CORREÇÃO: Substituímos o painel pelo perfil */}
        <Stack.Screen name="perfil-prestador" options={{ animation: 'slide_from_right' }} />
        
        <Stack.Screen name="informacoes-pessoais" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="notificacoes" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="seguranca" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="privacidade" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="chat/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="agendamento" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="agendamento-confirmado" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="notificacoes-usuario" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="planos-assinatura" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <SideDrawer />
      </DrawerProvider>
      </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}