import { supabase } from '../lib/supabase';
import type { Database } from '../types/database.types';

type ProviderRow = Database['public']['Tables']['provider_profiles']['Row'];

type SearchParams = {
  term?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  page?: number;
};

type SearchResult = {
  items: ProviderRow[];
  page: number;
  limit: number;
  hasNextPage: boolean;
  error: string | null;
};

export const searchService = {
  async searchProviders(params: SearchParams): Promise<SearchResult> {
    const limit = params.limit ?? 20;
    const page = params.page ?? 1;
    const from = (page - 1) * limit;
    const to = from + limit;

    try {
      let query = supabase.from('provider_profiles').select('*', { count: 'exact' });

      if (params.category) {
        query = query.ilike('category_main', `%${params.category}%`);
      }
      if (params.term) {
        query = query.or(`business_name.ilike.%${params.term}%,description.ilike.%${params.term}%,location_text.ilike.%${params.term}%`);
      }
      if (typeof params.minPrice === 'number') {
        query = query.gte('min_price', params.minPrice);
      }
      if (typeof params.maxPrice === 'number') {
        query = query.lte('max_price', params.maxPrice);
      }

      const { data, error, count } = await query.order('average_rating', { ascending: false }).range(from, to - 1);

      if (error) {
        return { items: [], page, limit, hasNextPage: false, error: error.message };
      }

      const total = count || 0;
      return {
        items: data || [],
        page,
        limit,
        hasNextPage: to < total,
        error: null,
      };
    } catch (err: any) {
      return {
        items: [],
        page,
        limit,
        hasNextPage: false,
        error: err?.message || 'Falha na busca de prestadores.',
      };
    }
  },
};
