import { supabase } from '../lib/supabase';
import type { Database } from '../types/database.types';

type ProviderRow = Database['public']['Tables']['provider_profiles']['Row'];

type ServiceResult<T> = {
  data: T | null;
  error: string | null;
};

export const providerService = {
  async getProviderByUserId(userId: string): Promise<ServiceResult<ProviderRow>> {
    try {
      const { data, error } = await supabase.from('provider_profiles').select('*').eq('user_id', userId).single();
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao carregar perfil profissional.' };
    }
  },

  async upsertProviderProfile(payload: Database['public']['Tables']['provider_profiles']['Insert']): Promise<ServiceResult<ProviderRow>> {
    try {
      const { data, error } = await supabase
        .from('provider_profiles')
        .upsert(payload, { onConflict: 'user_id' })
        .select('*')
        .single();

      if (error) return { data: null, error: error.message };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao salvar perfil profissional.' };
    }
  },

  async listProviders(limit = 20, offset = 0): Promise<ServiceResult<ProviderRow[]>> {
    try {
      const { data, error } = await supabase
        .from('provider_profiles')
        .select('*')
        .order('average_rating', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao listar prestadores.' };
    }
  },
};
