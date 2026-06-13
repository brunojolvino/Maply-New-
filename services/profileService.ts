import { supabase } from '../lib/supabase';
import type { Database } from '../types/database.types';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];

type ServiceResult<T> = {
  data: T | null;
  error: string | null;
};

export const profileService = {
  async getMyProfile(userId: string): Promise<ServiceResult<ProfileRow>> {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao carregar perfil.' };
    }
  },

  async updateMyProfile(userId: string, payload: Database['public']['Tables']['profiles']['Update']): Promise<ServiceResult<ProfileRow>> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', userId)
        .select('*')
        .single();

      if (error) return { data: null, error: error.message };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha ao salvar perfil.' };
    }
  },

  async uploadAvatar(userId: string, fileName: string, fileData: Blob): Promise<ServiceResult<string>> {
    try {
      const path = `${userId}/${fileName}`;

      const { error: uploadError } = await supabase.storage.from('avatars').upload(path, fileData, {
        upsert: true,
        contentType: 'image/jpeg',
      });

      if (uploadError) return { data: null, error: uploadError.message };

      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      const avatarUrl = data.publicUrl;

      const { error: updateError } = await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', userId);
      if (updateError) return { data: null, error: updateError.message };

      return { data: avatarUrl, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Falha no upload do avatar.' };
    }
  },
};
