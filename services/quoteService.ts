import { supabase } from '../lib/supabase';
import type { Database } from '../types/database.types';

type QuoteRequestRow = Database['public']['Tables']['quote_requests']['Row'];

type ServiceResult<T> = {
  data: T | null;
  error: string | null;
};

export const quoteService = {
  async createRequest(payload: Database['public']['Tables']['quote_requests']['Insert']): Promise<ServiceResult<QuoteRequestRow>> {
    try {
      const { data, error } = await supabase.from('quote_requests').insert(payload).select('*').single();
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao criar solicitação de orçamento.' };
    }
  },

  async respondRequest(
    requestId: string,
    response: Pick<Database['public']['Tables']['quote_requests']['Update'], 'response_text' | 'response_value'>,
  ): Promise<ServiceResult<QuoteRequestRow>> {
    try {
      const { data, error } = await supabase
        .from('quote_requests')
        .update({ status: 'respondido', ...response })
        .eq('id', requestId)
        .select('*')
        .single();

      if (error) return { data: null, error: error.message };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao responder orçamento.' };
    }
  },

  async listClientRequests(clientId: string): Promise<ServiceResult<QuoteRequestRow[]>> {
    try {
      const { data, error } = await supabase
        .from('quote_requests')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao listar orçamentos do cliente.' };
    }
  },

  async listProviderRequests(providerId: string): Promise<ServiceResult<QuoteRequestRow[]>> {
    try {
      const { data, error } = await supabase
        .from('quote_requests')
        .select('*')
        .eq('provider_id', providerId)
        .order('created_at', { ascending: false });

      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao listar solicitações do prestador.' };
    }
  },
};
