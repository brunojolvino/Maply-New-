import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Image, Platform, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar'; // <-- Import adicionado aqui
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { AVATAR_URL } from '../constants/mockData';
import { useAuth } from '../contexts/AuthContext';
import { profileService } from '../services/profileService';

type IconName = React.ComponentProps<typeof MaterialIcons>['name'];

export default function InformacoesPessoais() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const [nome, setNome] = useState('Alex Rivera');
  const [email, setEmail] = useState('alex.rivera@email.com');
  const [telefone, setTelefone] = useState('+55 11 99887-6655');
  const [local, setLocal] = useState('São Paulo, SP');
  const [bio, setBio] = useState('Estrategista de Negócios & Consultor Criativo focado em inovação e crescimento escalável.');
  const [avatarUri, setAvatarUri] = useState<string>(user?.avatar || AVATAR_URL);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) return;
      setIsLoadingProfile(true);
      const { data, error } = await profileService.getMyProfile(user.id);
      if (error) {
        setErrorMessage(error);
      } else if (data) {
        setNome(data.full_name || '');
        setEmail(data.email || '');
        setTelefone(data.phone || '');
        setLocal([data.city, data.state].filter(Boolean).join(', '));
        setBio(data.bio || '');
        setAvatarUri(data.avatar_url || user?.avatar || AVATAR_URL);
      }
      setIsLoadingProfile(false);
    };

    load();
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) return;
    setIsSaving(true);
    setErrorMessage(null);

    const [city, state] = local.split(',').map((x) => x.trim());

    const { error } = await profileService.updateMyProfile(user.id, {
      full_name: nome,
      email,
      phone: telefone,
      city: city || null,
      state: state || null,
      bio,
      avatar_url: avatarUri,
    });

    setIsSaving(false);
    if (error) {
      setErrorMessage(error);
      return;
    }

    router.back();
  };

  const handlePickAvatar = async () => {
    if (!user?.id) return;

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setErrorMessage('Permissão de galeria não concedida.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.[0]?.uri) return;

    try {
      const selectedUri = result.assets[0].uri;
      const response = await fetch(selectedUri);
      const blob = await response.blob();
      const fileName = `avatar-${Date.now()}.jpg`;

      const upload = await profileService.uploadAvatar(user.id, fileName, blob);
      if (upload.error || !upload.data) {
        setErrorMessage(upload.error || 'Falha ao atualizar avatar.');
        return;
      }

      setAvatarUri(upload.data);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Falha ao processar imagem do avatar.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* DEIXA OS ÍCONES DO CELULAR (BATERIA/HORA) ESCUROS PARA DAR CONTRASTE */}
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Informações Pessoais</Text>
        <View style={styles.iconBtn} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.avatarWrap}>
            <View>
              <Image source={{ uri: avatarUri || user?.avatar || AVATAR_URL }} style={styles.avatar} />
              <Pressable style={styles.editAvatar} hitSlop={6} onPress={handlePickAvatar}>
                <MaterialIcons name="edit" size={16} color={colors.primary} />
              </Pressable>
            </View>
            <Text style={styles.name}>{nome || 'Usuário Maply'}</Text>
            <Text style={styles.member}>Membro desde Outubro 2023</Text>
          </View>

          {isLoadingProfile ? (
            <View style={{ paddingVertical: 12, alignItems: 'center' }}>
              <ActivityIndicator color={colors.secondary} />
            </View>
          ) : null}

          {errorMessage ? (
            <View style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={16} color="#B91C1C" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          <Field icon="person" label="Nome Completo" value={nome} onChangeText={setNome} />
          <Field icon="mail" label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <Field icon="phone" label="Telefone" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
          <Field icon="location-on" label="Localização" value={local} onChangeText={setLocal} />
          <Field icon="description" label="Bio / Headline Profissional" value={bio} onChangeText={setBio} multiline />

          <Pressable style={styles.saveBtn} onPress={handleSave} disabled={isSaving}>
            {isSaving ? <ActivityIndicator color={colors.onSecondaryContainer} /> : <MaterialIcons name="save" size={20} color={colors.secondary} />}
            <Text style={styles.saveText}>{isSaving ? 'Salvando...' : 'Salvar Alterações'}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ icon, label, value, onChangeText, multiline, keyboardType }: { icon: IconName; label: string; value: string; onChangeText: (v: string) => void; multiline?: boolean; keyboardType?: any }) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  return (
    <View style={styles.fieldCard}>
      <View style={styles.fieldIcon}>
        <MaterialIcons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          multiline={multiline}
          keyboardType={keyboardType}
          style={[styles.fieldInput, multiline && { minHeight: 60, textAlignVertical: 'top' }]}
          placeholderTextColor={colors.onSurfaceVariant}
        />
      </View>
    </View>
  );
}

const shadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  default: { elevation: 2 },
}) as object;

const createStyles = (colors: any) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: colors.primary },

  scroll: { padding: 20, paddingBottom: 60, gap: 12 },
  avatarWrap: { alignItems: 'center', paddingVertical: 16 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: colors.secondaryContainer, backgroundColor: colors.surfaceContainer },
  editAvatar: { position: 'absolute', right: -2, bottom: -2, width: 32, height: 32, borderRadius: 16, backgroundColor: colors.secondaryContainer, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.surface },
  name: { fontFamily: fonts.headline, fontSize: 22, color: colors.primary, marginTop: 12 },
  member: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceVariant, marginTop: 2 },

  fieldCard: { flexDirection: 'row', gap: 12, padding: 14, backgroundColor: colors.white, borderRadius: 14, alignItems: 'flex-start', ...shadow },
  fieldIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.15)' },
  fieldLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.onSurfaceVariant, letterSpacing: 0.4, textTransform: 'uppercase' },
  fieldInput: { fontFamily: fonts.body, fontSize: 15, color: colors.primary, paddingVertical: 4, marginTop: 2 },
  errorBox: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  errorText: { flex: 1, color: '#B91C1C', fontFamily: fonts.bodyBold, fontSize: 12 },

  saveBtn: { marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 9999, backgroundColor: colors.secondaryContainer },
  saveText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.onSecondaryContainer },
});