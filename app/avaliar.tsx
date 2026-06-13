import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, SafeAreaView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { reviewService } from '../services/reviewService';

export default function TelaAvaliar() {
  useThemeColors();
  const { user } = useAuth();
  const { id, name } = useLocalSearchParams<{ id?: string; name?: string }>();
  const [texto, setTexto] = useState('');
  const [nota, setNota] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEnviar = async () => {
    if (!texto.trim() || !user?.id || !id) return;

    setIsSubmitting(true);
    const { error } = await reviewService.createReview({
      client_id: user.id,
      provider_id: String(id),
      rating: nota,
      comment: texto,
    });

    setIsSubmitting(false);

    if (error) {
      alert(error);
      return;
    }

    alert('Avaliação enviada com sucesso!');
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      {/* HEADER DA TELA */}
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

        {/* SELEÇÃO DE ESTRELAS INTERATIVA */}
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((index) => (
            <Pressable key={index} onPress={() => setNota(index)}>
              <MaterialIcons 
                name={index <= nota ? "star" : "star-border"} 
                size={40} 
                color={index <= nota ? "#000" : "#ccc"} 
              />
            </Pressable>
          ))}
        </View>

        {/* CAIXA DE TEXTO */}
        <TextInput
          style={styles.input}
          placeholder="Escreva seu comentário aqui (opcional)..."
          placeholderTextColor="#999"
          value={texto}
          onChangeText={setTexto}
          multiline
          maxLength={300}
        />

        {/* BOTÃO ENVIAR */}
        <Pressable 
          style={[styles.submitBtn, (!texto.trim() || isSubmitting) && { backgroundColor: '#ccc' }]} 
          onPress={handleEnviar}
          disabled={!texto.trim() || isSubmitting}
        >
          <Text style={styles.submitBtnText}>{isSubmitting ? 'Enviando...' : 'Publicar Avaliação'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#000' },
  content: { flex: 1, padding: 20 },
  merchantName: { fontFamily: fonts.headline, fontSize: 22, color: '#000', textAlign: 'center', marginTop: 10 },
  instruction: { fontFamily: fonts.body, fontSize: 14, color: '#666', textAlign: 'center', marginTop: 4 },
  starsContainer: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 24 },
  input: { backgroundColor: '#f9f9f9', borderRadius: 12, padding: 16, fontFamily: fonts.body, fontSize: 15, color: '#000', minHeight: 120, textAlignVertical: 'top', borderWidth: 1, borderColor: '#eee' },
  submitBtn: { backgroundColor: '#0066FF', borderRadius: 99, paddingVertical: 14, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 16 },
});