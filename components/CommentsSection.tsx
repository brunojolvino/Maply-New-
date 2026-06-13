import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, Platform } from 'react-native';
import { fonts } from '../constants/theme'; // Ajustado para o seu caminho no print

export default function CommentsSection({ colors }: { colors: any }) {
  const [comentario, setComentario] = useState('');
  const [lista, setLista] = useState([
    { id: '1', nome: 'Ana Silva', data: '10/05/2026', texto: 'Serviço impecável!' },
  ]);

  const styles = StyleSheet.create({
    container: { marginTop: 24, paddingBottom: 20 },
    title: { fontFamily: fonts.headline, fontSize: 20, color: colors.primary, marginBottom: 16 },
    input: { 
      backgroundColor: '#f2f4f6', borderRadius: 12, padding: 12, 
      fontFamily: fonts.body, fontSize: 14, minHeight: 80, textAlignVertical: 'top' 
    },
    btn: { 
      backgroundColor: '#0066FF', borderRadius: 99, padding: 12, 
      alignItems: 'center', marginTop: 8 
    },
    btnText: { color: '#fff', fontFamily: fonts.bodyBold },
    card: { 
      backgroundColor: '#fff', padding: 16, borderRadius: 12, 
      marginTop: 12, borderWidth: 1, borderColor: '#eee' 
    },
    name: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },
    date: { fontFamily: fonts.body, fontSize: 11, color: '#999' },
    text: { fontFamily: fonts.body, fontSize: 14, color: '#444', marginTop: 4 }
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Comentários</Text>
      <TextInput
        style={styles.input}
        placeholder="O que achou do serviço?"
        value={comentario}
        onChangeText={setComentario}
        multiline
      />
      <Pressable style={styles.btn} onPress={() => {
        if(!comentario.trim()) return;
        setLista([{id: Date.now().toString(), nome: 'Você', data: 'Hoje', texto: comentario}, ...lista]);
        setComentario('');
      }}>
        <Text style={styles.btnText}>Enviar Comentário</Text>
      </Pressable>

      {lista.map(item => (
        <View key={item.id} style={styles.card}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <Text style={styles.name}>{item.nome}</Text>
            <Text style={styles.date}>{item.data}</Text>
          </View>
          <Text style={styles.text}>{item.texto}</Text>
        </View>
      ))}
    </View>
  );
}