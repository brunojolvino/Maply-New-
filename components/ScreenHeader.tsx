import React from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { AVATAR_URL } from '../constants/mockData';

import { useDrawer } from '../contexts/DrawerContext';

export default function ScreenHeader({ showBell }: { showBell?: boolean }) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { openDrawer } = useDrawer();

  return (
    <View style={styles.header}>
      {/* Nome Maply agora em Branco */}
      <Text style={styles.title} pointerEvents="none">Maply</Text>
      
      <Pressable hitSlop={8} accessibilityLabel="Menu" onPress={openDrawer}>
        {/* Ícone do Menu agora em Branco */}
        <MaterialIcons name="menu" size={28} color="#FFFFFF" />
      </Pressable>

      <View style={styles.right}>
        {showBell ? (
          <Pressable hitSlop={8} accessibilityLabel="Notificações" onPress={() => router.push('/notificacoes-usuario')} style={styles.bellBtn}>
            {/* Ícone de Notificação agora em Branco */}
            <MaterialIcons name="notifications" size={24} color="#FFFFFF" />
            <View style={styles.bellDot} />
          </Pressable>
        ) : null}
        
        <Pressable hitSlop={8} accessibilityLabel="Perfil">
          <Image source={{ uri: AVATAR_URL }} style={styles.avatar} />
        </Pressable>
      </View>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent', // Fundo transparente para mostrar o azul da tela
  },
  title: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontFamily: fonts.headline,
    fontSize: 32,
    color: '#FFFFFF', // Texto em Branco
    letterSpacing: -0.5,
    lineHeight: 64,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)', // Uma borda sutil na foto para combinar
  },
  right: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10 
  },
  bellBtn: { 
    width: 40, 
    height: 40, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30', // Vermelho para a bolinha de aviso
    borderWidth: 1.5,
    borderColor: '#0066FF', // Cor do fundo para parecer vazado
  },
});