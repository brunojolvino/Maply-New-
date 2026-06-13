import { supabase } from '../lib/supabase';
import type { Database } from '../types/database.types';

type ReviewRow = Database['public']['Tables']['reviews']['Row'];

type ServiceResult<T> = {
  data: T | null;
  error: string | null;
};

export const reviewService = {
  async createReview(payload: Database['public']['Tables']['reviews']['Insert']): Promise<ServiceResult<ReviewRow>> {
    try {
      const { data, error } = await supabase.from('reviews').insert(payload).select('*').single();
      if (error) return { data: null, error: error.message };

      // Recalcula média de avaliações do prestador após novo review.
      const { data: ratings } = await supabase.from('reviews').select('rating').eq('provider_id', payload.provider_id);
      if (ratings?.length) {
        const total = ratings.reduce((acc, item: any) => acc + Number(item.rating || 0), 0);
        const avg = Number((total / ratings.length).toFixed(2));

        await supabase
          .from('provider_profiles')
          .update({ average_rating: avg, reviews_count: ratings.length })
          .eq('id', payload.provider_id);
      }

      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao registrar avaliação.' };
    }
  },

  async listProviderReviews(providerId: string): Promise<ServiceResult<ReviewRow[]>> {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('provider_id', providerId)
        .order('created_at', { ascending: false });

      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao carregar avaliações.' };
    }
  },
};
