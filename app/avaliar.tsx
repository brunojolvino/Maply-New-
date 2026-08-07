import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';

export default function TelaAvaliar() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const { id, name } = useLocalSearchParams<{ id?: string; name?: string }>();
  
  const [texto, setTexto] = useState('');
  const [nota, setNota] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEnviar = async () => {
    if (!user?.id || !id) {
      Alert.alert('Erro', 'Usuário não autenticado.');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // 🚀 CAPTURA DIRETA DO SUPABASE:
      // Ignora o AuthContext e busca a sessão atual crua direto do banco
      const { data: authData } = await supabase.auth.getUser();
      const rawUser = authData?.user;

      let fotoOficial = null;
      let nomeOficial = 'Cliente';

      if (rawUser && rawUser.user_metadata) {
        const meta = rawUser.user_metadata;
        // O Google salva a imagem nesses dois formatos dentro dos metadados
        fotoOficial = meta.avatar_url || meta.picture || null;
        nomeOficial = meta.full_name || meta.name || 'Cliente';
      }

      // Fallback de segurança caso o Google não tenha retornado a tempo
      if (!fotoOficial) fotoOficial = (user as any).avatar_url || (user as any).photoURL || null;
      if (nomeOficial === 'Cliente') nomeOficial = (user as any).name || 'Cliente';

      // Salva no banco de dados com a foto capturada
      const { error } = await supabase.from('reviews').insert([
        {
          provider_id: id,
          client_id: user.id,
          client_name: nomeOficial,
          avatar_url: fotoOficial, 
          rating: nota,
          comment: texto,
          created_at: new Date().toISOString()
        }
      ]);

      if (error) throw error;

      Alert.alert('Sucesso', 'Avaliação enviada com sucesso!');
      router.back();
    } catch (error: any) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível enviar a avaliação. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <MaterialIcons name="close" size={24} color="#000" />
        </Pressable>
        <Text style={styles.headerTitle}>Avaliar Serviço</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.merchantName}>{name || 'Prestador'}</Text>
        <Text style={styles.instruction}>Como foi sua experiência com este profissional?</Text>

        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((index) => (
            <Pressable key={index} onPress={() => setNota(index)} hitSlop={10}>
              <MaterialIcons 
                name={index <= nota ? "star" : "star-border"} 
                size={48} 
                color="#F59E0B" 
              />
            </Pressable>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Escreva seu comentário (opcional)..."
          placeholderTextColor="#999"
          value={texto}
          onChangeText={setTexto}
          multiline
          maxLength={300}
        />

        <Pressable 
          style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]} 
          onPress={handleEnviar}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitBtnText}>Publicar Avaliação</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
    headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#000' },
    content: { flex: 1, padding: 20 },
    merchantName: { fontFamily: fonts.headline, fontSize: 22, color: '#000', textAlign: 'center', marginTop: 10 },
    instruction: { fontFamily: fonts.body, fontSize: 14, color: '#666', textAlign: 'center', marginTop: 4 },
    starsContainer: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 32 },
    input: { backgroundColor: '#f9f9f9', borderRadius: 12, padding: 16, fontFamily: fonts.body, fontSize: 15, color: '#000', minHeight: 120, textAlignVertical: 'top', borderWidth: 1, borderColor: '#eee' },
    submitBtn: { backgroundColor: '#0066FF', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
    submitBtnText: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 16 },
  });
}