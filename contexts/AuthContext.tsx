import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';
import type { ProfileRole } from '../types/database.types';

// NOVOS IMPORTS AQUI
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isProvider: boolean;
};

type SignUpPayload = {
  name: string;
  email: string;
  password: string;
  isProvider?: boolean;
};

type AuthCtx = {
  user: User | null;
  session: Session | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  login: (email?: string, password?: string) => Promise<void>;
  signup: (name: string, email: string, password?: string, isProvider?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  becomeProvider: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

const DEFAULT_AVATAR = 'https://i.pravatar.cc/150?img=12';

// --- FUNÇÃO NOVA: GERAR O TOKEN DE NOTIFICAÇÃO DO CELULAR ---
async function registerForPushNotificationsAsync() {
  let token = null;
  try {
    // Android precisa de um "Canal" de notificação
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    // Pede permissão para o usuário (Aparece aquela caixinha do iPhone/Android)
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Permissão para notificações negada.');
      return null;
    }
    
    // Gera o código único deste celular
    token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log("Token de Notificação Gerado:", token);

  } catch (error) {
    console.log("Erro ao gerar token de push:", error);
  }
  return token;
}


function mapAuthUserToAppUser(authUser: any, profile: any): User {
  return {
    id: authUser.id,
    name: profile?.full_name || authUser.user_metadata?.full_name || authUser.user_metadata?.name || 'Usuário Maply',
    email: profile?.email || authUser.email || '',
    avatar: profile?.avatar_url || authUser.user_metadata?.avatar_url || authUser.user_metadata?.picture || DEFAULT_AVATAR,
    isProvider: Boolean(profile?.is_provider || authUser.user_metadata?.is_provider),
  };
}

// ATUALIZADO: Agora recebe o pushToken como parâmetro para salvar no banco
async function ensureProfileExists(authUser: any, pushToken: string | null) {
  const fullName = authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'Usuário';
  const isProvider = Boolean(authUser.user_metadata?.is_provider || authUser.user_metadata?.role === 'prestador');

  const upsertPayload: any = {
    id: authUser.id,
    email: authUser.email || null,
    full_name: fullName,
    avatar_url: authUser.user_metadata?.avatar_url || authUser.user_metadata?.picture || DEFAULT_AVATAR,
    role: (isProvider ? 'prestador' : 'cliente') as ProfileRole,
    is_provider: isProvider,
  };

  // Se conseguimos um token do celular, adicionamos ao pacote de salvamento
  if (pushToken) {
    upsertPayload.push_token = pushToken;
  }

  await supabase.from('profiles').upsert(upsertPayload, { onConflict: 'id' });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const hydrateUser = useCallback(async (activeSession: Session | null) => {
    if (!activeSession?.user) {
      setUser(null);
      return;
    }

    const authUser = activeSession.user;
    setUser(mapAuthUserToAppUser(authUser, null));

    // 🚀 AQUI ESTÁ A INTEGRAÇÃO: Pegamos o token do aparelho
    const pushToken = await registerForPushNotificationsAsync();

    // Mandamos o perfil e o token para o banco de dados
    await ensureProfileExists(authUser, pushToken);

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (error) {
      setAuthError(error.message);
      return;
    }

    setUser(mapAuthUserToAppUser(authUser, data));
  }, []);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (!mounted) return;
        setSession(data.session);
        await hydrateUser(data.session);
      } catch (err: any) {
        if (mounted) setAuthError(err?.message || 'Falha ao carregar sessão.');
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    load();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      await hydrateUser(nextSession);
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [hydrateUser]);

  const login = useCallback(async (email?: string, password?: string) => {
    setAuthError(null);
    if (!email || !password) {
      setAuthError('Informe e-mail e senha para entrar.');
      throw new Error('Credenciais incompletas');
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password?: string, isProvider?: boolean) => {
    setAuthError(null);
    if (!email || !password) {
      setAuthError('Informe e-mail e senha para criar conta.');
      throw new Error('Dados de cadastro incompletos');
    }

    const payload: SignUpPayload = {
      name: name || 'Novo Usuário',
      email,
      password,
      isProvider: Boolean(isProvider),
    };

    const { error } = await supabase.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: {
          full_name: payload.name,
          role: payload.isProvider ? 'prestador' : 'cliente',
          is_provider: payload.isProvider,
        },
      },
    });

    if (error) {
      setAuthError(error.message);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    setUser(null);
    setSession(null);
  }, []);

  const becomeProvider = useCallback(async () => {
    if (!session?.user?.id) return;

    const { error } = await supabase
      .from('profiles')
      .update({ is_provider: true, role: 'prestador' })
      .eq('id', session.user.id);

    if (error) {
      setAuthError(error.message);
      throw error;
    }

    await hydrateUser(session);
  }, [session, hydrateUser]);

  const requestPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.EXPO_PUBLIC_APP_SCHEME || 'abacusai1778695289'}://reset-password`,
    });

    if (error) {
      setAuthError(error.message);
      throw error;
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      session,
      isLoggedIn: !!user,
      isLoading,
      authError,
      clearAuthError,
      login,
      signup,
      logout,
      becomeProvider,
      requestPasswordReset,
    }),
    [user, session, isLoading, authError, clearAuthError, login, signup, logout, becomeProvider, requestPasswordReset],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}