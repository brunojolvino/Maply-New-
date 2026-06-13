import { supabase } from '../lib/supabase';
import type { Database, AppointmentStatus } from '../types/database.types';

type AppointmentRow = Database['public']['Tables']['appointments']['Row'];

type ServiceResult<T> = {
  data: T | null;
  error: string | null;
};

export const appointmentService = {
  async createAppointment(payload: Database['public']['Tables']['appointments']['Insert']): Promise<ServiceResult<AppointmentRow>> {
    try {
      const { data, error } = await supabase.from('appointments').insert(payload).select('*').single();
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao criar agendamento.' };
    }
  },

  async updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<ServiceResult<AppointmentRow>> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', id)
        .select('*')
        .single();
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao atualizar status do agendamento.' };
    }
  },

  async listClientAppointments(clientId: string): Promise<ServiceResult<any[]>> {
    try {
      // 🚀 Agora busca a latitude e longitude do prestador através do relacionamento
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          provider_profiles (
            latitude,
            longitude
          )
        `)
        .eq('client_id', clientId)
        .order('scheduled_at', { ascending: true });

      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao listar agendamentos do cliente.' };
    }
  },

  async listProviderAppointments(providerId: string): Promise<ServiceResult<any[]>> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('provider_id', providerId)
        .order('scheduled_at', { ascending: true });

      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao listar agenda do prestador.' };
    }
  },
};