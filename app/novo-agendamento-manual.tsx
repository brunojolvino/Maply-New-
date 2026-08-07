import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, Alert, Platform } from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { fonts } from '../constants/theme';

export default function NovoAgendamentoManual() {
  const { user } = useAuth();
  const [nome, setNome] = useState('');
  const [servico, setServico] = useState('');
  const [preco, setPreco] = useState('');

  const salvarAgendamento = async () => {
    if (!nome || !servico) {
      Alert.alert("Atenção", "Preencha pelo menos o nome e o serviço.");
      return;
    }

    // Busca o ID do prestador logado
    const { data: provider } = await supabase
      .from('provider_profiles')
      .select('id')
      .eq('user_id', user?.id)
      .single();

    if (!provider) return;

    const { error } = await supabase.from('appointments').insert({
      provider_id: provider.id,
      client_name: nome,
      service_requested: servico,
      offered_price: preco,
      status: 'confirmado', // Agendamento manual já entra como confirmado
      scheduled_date: new Date().toISOString()
    });

    if (error) {
      Alert.alert("Erro", "Não foi possível salvar.");
    } else {
      Alert.alert("Sucesso", "Agendamento manual salvo!");
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Novo Agendamento Manual</Text>
      <TextInput placeholder="Nome do Cliente" style={styles.input} onChangeText={setNome} />
      <TextInput placeholder="Serviço" style={styles.input} onChangeText={setServico} />
      <TextInput placeholder="Preço" style={styles.input} keyboardType="numeric" onChangeText={setPreco} />
      <Pressable style={styles.btn} onPress={salvarAgendamento}>
        <Text style={styles.btnText}>Salvar Agendamento</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  title: { fontSize: 20, fontFamily: fonts.headline, marginBottom: 20 },
  input: { backgroundColor: '#FFF', padding: 15, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#DDD' },
  btn: { backgroundColor: '#0066FF', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#FFF', fontFamily: fonts.bodyBold }
});