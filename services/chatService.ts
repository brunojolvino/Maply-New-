import { supabase } from './supabaseClient';

export const chatService = {
  buildConversationKey: (id1: string, id2: string) => {
    return [id1, id2].sort().join('_');
  },

  listMessages: async (user1: string, user2: string) => {
    const conversationId = chatService.buildConversationKey(user1, user2);
    return await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
  },

  sendMessage: async (senderId: string, recipientId: string, text: string, imageUrl?: string) => {
    const conversationId = chatService.buildConversationKey(senderId, recipientId);
    
    // 1. Salva a mensagem no banco de dados
    const { data, error } = await supabase
      .from('messages')
      .insert([
        {
          sender_id: senderId,
          recipient_id: recipientId,
          conversation_id: conversationId,
          body: text,
          image_url: imageUrl || null,
        },
      ])
      .select(); 
    
    if (error) {
      console.error("Erro no envio da mensagem:", error);
      return { data, error };
    }

    // 2. DISPARA A NOTIFICAÇÃO (Mágica: basta inserir na nossa nova fila)
    try {
      const { data: remetente } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', senderId)
        .single();
      
      const textoNotificacao = imageUrl && !text ? '📷 Enviou uma imagem' : text;
      
      // O banco de dados vai detectar esse INSERT e disparar a notificação sozinho
      await supabase.from('push_notifications_queue').insert({
        user_id: recipientId,
        title: `Nova mensagem de ${remetente?.full_name || 'Alguém'}`,
        body: textoNotificacao
      });
    } catch (e) {
      console.log("Erro ao enfileirar notificação no banco:", e);
    }

    return { data, error };
  },

  subscribeToConversation: (conversationId: string, onNewMessage: (msg: any) => void) => {
    return supabase
      .channel(`chat_realtime_${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          onNewMessage(payload.new); 
        }
      )
      .subscribe();
  },
};