import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Image, Platform, KeyboardAvoidingView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { AVATAR_URL } from '../constants/mockData';
import { useAuth } from '../contexts/AuthContext';
import { profileService } from '../services/profileService';
import { supabase } from '../services/supabaseClient';

export default function InformacoesPessoais() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { user } = useAuth();
  
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [local, setLocal] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUri, setAvatarUri] = useState<string>(user?.avatar || AVATAR_URL);
  
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isFetchingCEP, setIsFetchingCEP] = useState(false);
  const [sugestoesLocal, setSugestoesLocal] = useState<any[]>([]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) return;
      setIsLoadingProfile(true);
      const { data, error } = await profileService.getMyProfile(user.id);
      if (!error && data) {
        setNome(data.full_name || '');
        setEmail(data.email || '');
        setTelefone(formatBRPhone(data.phone || ''));
        // @ts-ignore
        setWhatsapp(formatBRPhone(data.whatsapp || '')); 
        
        // Puxa o endereço salvo
        setLocal(data.city || '');
        
        setBio(data.bio || '');
        setAvatarUri(data.avatar_url || user?.avatar || AVATAR_URL);
      }
      setIsLoadingProfile(false);
    };
    load();
  }, [user?.id]);

  const formatBRPhone = (text: string) => {
    let v = text.replace(/\D/g, ''); 
    if (v === '') return ''; 
    if (!v.startsWith('55')) v = '55' + v;
    if (v.length <= 2) return `+${v}`; 
    if (v.length <= 4) return `+${v.slice(0, 2)} (${v.slice(2)}`; 
    if (v.length <= 9) return `+${v.slice(0, 2)} (${v.slice(2, 4)}) ${v.slice(4)}`; 
    return `+${v.slice(0, 2)} (${v.slice(2, 4)}) ${v.slice(4, 9)}-${v.slice(9, 13)}`; 
  };

  const handlePhoneChange = (text: string) => {
    if (text.length < 4) { setTelefone('+55 '); return; }
    setTelefone(formatBRPhone(text));
  };

  const handleWhatsappChange = (text: string) => {
    if (text.length < 4) { setWhatsapp('+55 '); return; }
    setWhatsapp(formatBRPhone(text));
  };

  const handleLocalChange = (text: string) => {
    setLocal(text); 
    
    if (text.length < 3) {
      setSugestoesLocal([]);
      return;
    }

    const isCepFormat = /^\d{5}-?\d{3}$/.test(text.trim());
    if (isCepFormat) {
      buscarCEP(text.replace(/\D/g, ''));
      return;
    }

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(async () => {
      setIsFetchingCEP(true);
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(text)}&format=json&addressdetails=1&countrycodes=br&limit=4`, {
          headers: { 'User-Agent': 'MaplyApp/1.0' }
        });
        const data = await response.json();
        setSugestoesLocal(data);
      } catch (error) {
        console.log("Erro na busca de locais:", error);
      } finally {
        setIsFetchingCEP(false);
      }
    }, 1000); 
  };

  const buscarCEP = async (cep: string) => {
    setIsFetchingCEP(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      if (!data.erro) {
        const endereco = data.logradouro 
          ? `${data.logradouro}, ${data.bairro} - ${data.localidade}, ${data.uf}`
          : `${data.localidade}, ${data.uf}`;
        setLocal(endereco);
        setSugestoesLocal([]); 
      }
    } catch (error) {
      console.log("Erro ao buscar CEP:", error);
    } finally {
      setIsFetchingCEP(false);
    }
  };

  const handleSelecionarSugestao = (item: any) => {
    let endereco = item.display_name;
    const partes = endereco.split(', ');
    if (partes.length > 3) {
      endereco = `${partes[0]}, ${partes[1]} - ${partes[partes.length - 3]}, ${partes[partes.length - 2]}`;
    }
    setLocal(endereco);
    setSugestoesLocal([]); 
  };

  const handleSave = async () => {
    if (!user?.id) return;
    if (isUploadingAvatar) {
      Alert.alert("Aguarde", "Aguarde o upload da foto terminar antes de salvar.");
      return;
    }
    
    setIsSaving(true);
    setErrorMessage(null);

    try {
      const telefoneLimpo = telefone ? '+' + telefone.replace(/\D/g, '') : null;
      const whatsappLimpo = whatsapp ? '+' + whatsapp.replace(/\D/g, '') : null;

      // 🚀 SALVANDO APENAS NA TABELA PROFILES (Pessoal), sem mexer na profissional!
      const { error } = await supabase.from('profiles').update({
        full_name: nome,
        email: email,
        phone: telefoneLimpo,
        whatsapp: whatsappLimpo,
        city: local, 
        state: null,
        bio: bio,
        avatar_url: avatarUri
      }).eq('id', user.id);

      if (error) {
        console.error("Erro completo do Supabase:", error);
        setErrorMessage(`Erro do banco: ${error.message || JSON.stringify(error)}`);
        setIsSaving(false);
        return;
      }

      router.back();
    } catch (error: any) {
      console.error("Erro ao salvar:", error);
      setErrorMessage(`Falha no aplicativo: ${error.message}`);
      setIsSaving(false);
    }
  };

  const handlePickAvatar = async () => {
    if (!user?.id) return;

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setErrorMessage('Permissão de galeria não concedida.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.[0]?.uri) return;

    const selectedUri = result.assets[0].uri;
    setAvatarUri(selectedUri);
    setIsUploadingAvatar(true); 
    setErrorMessage(null);

    try {
      const response = await fetch(selectedUri);
      const blob = await response.blob();
      const fileName = `${user.id}-${Date.now()}.jpg`;

      let { data, error } = await supabase.storage
        .from('avatars') 
        .upload(fileName, blob, { upsert: true });

      if (error) {
        const retry = await supabase.storage.from('profiles').upload(fileName, blob, { upsert: true });
        data = retry.data;
        error = retry.error;
      }

      if (error) throw error;

      const bucketName = data?.path ? 'avatars' : 'profiles';
      const { data: urlData } = supabase.storage.from(bucketName).getPublicUrl(fileName);
      
      if (urlData?.publicUrl) {
        setAvatarUri(urlData.publicUrl);
        await supabase.from('profiles').update({ avatar_url: urlData.publicUrl }).eq('id', user.id);
      }

    } catch (err: any) {
      console.log("Erro de processamento da foto:", err);
      setErrorMessage(`Erro ao carregar imagem: ${err?.message}`);
    } finally {
      setIsUploadingAvatar(false); 
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Informações Pessoais</Text>
        <View style={styles.iconBtn} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.avatarWrap}>
            <View>
              <Image source={{ uri: avatarUri || user?.avatar || AVATAR_URL }} style={styles.avatar} />
              <Pressable style={styles.editAvatar} hitSlop={6} onPress={handlePickAvatar} disabled={isUploadingAvatar}>
                {isUploadingAvatar ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <MaterialIcons name="edit" size={16} color={colors.primary} />
                )}
              </Pressable>
            </View>
            <Text style={styles.name}>{nome || 'Usuário Maply'}</Text>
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
          
          <Field 
            icon="phone" 
            label="Telefone" 
            value={telefone} 
            onChangeText={handlePhoneChange} 
            keyboardType="phone-pad" 
            placeholder="+55 (11) 99999-9999" 
          />
          
          <Field 
            icon="whatsapp" 
            iconFamily="FontAwesome" 
            label="WhatsApp" 
            value={whatsapp} 
            onChangeText={handleWhatsappChange} 
            keyboardType="phone-pad" 
            placeholder="+55 (11) 99999-9999" 
          />
          
          <View style={styles.fieldCard}>
            <View style={styles.fieldIcon}>
              <MaterialIcons name="location-on" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Localização</Text>
              <View style={styles.inputContainerRow}>
                <TextInput
                  value={local}
                  onChangeText={handleLocalChange}
                  placeholder="Digite endereço, cidade ou CEP..."
                  style={styles.fieldInput}
                  placeholderTextColor={colors.onSurfaceVariant}
                />
                {isFetchingCEP && <ActivityIndicator size="small" color={colors.primary} style={{ marginLeft: 8 }} />}
              </View>
            </View>
          </View>

          {sugestoesLocal.length > 0 && (
            <View style={styles.suggestionsContainer}>
              {sugestoesLocal.map((item, index) => (
                <Pressable 
                  key={index} 
                  style={[styles.suggestionItem, index < sugestoesLocal.length - 1 && styles.suggestionBorder]}
                  onPress={() => handleSelecionarSugestao(item)}
                >
                  <MaterialIcons name="place" size={16} color={colors.onSurfaceVariant} style={{ marginRight: 8 }} />
                  <Text style={styles.suggestionText} numberOfLines={2}>
                    {item.display_name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          <Field icon="description" label="Bio" value={bio} onChangeText={setBio} multiline />

          <Pressable 
            style={[styles.saveBtn, (isSaving || isUploadingAvatar) && { opacity: 0.7 }]} 
            onPress={handleSave} 
            disabled={isSaving || isUploadingAvatar}
          >
            {isSaving ? <ActivityIndicator color={colors.onSecondaryContainer} /> : <MaterialIcons name="save" size={20} color={colors.secondary} />}
            <Text style={styles.saveText}>{isSaving ? 'Salvando...' : 'Salvar Alterações'}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ icon, iconFamily = 'MaterialIcons', label, value, onChangeText, multiline, keyboardType, placeholder, onFocus }: any) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  return (
    <View style={styles.fieldCard}>
      <View style={[styles.fieldIcon, iconFamily === 'FontAwesome' && { backgroundColor: 'rgba(37, 211, 102, 0.15)' }]}>
        {iconFamily === 'FontAwesome' ? (
          <FontAwesome name={icon as any} size={22} color="#25D366" />
        ) : (
          <MaterialIcons name={icon as any} size={20} color={colors.primary} />
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          multiline={multiline}
          keyboardType={keyboardType}
          placeholder={placeholder}
          onFocus={onFocus}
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

  fieldCard: { flexDirection: 'row', gap: 12, padding: 14, backgroundColor: colors.white, borderRadius: 14, alignItems: 'flex-start', ...shadow },
  fieldIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 134, 255,0.15)' },
  fieldLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.onSurfaceVariant, letterSpacing: 0.4, textTransform: 'uppercase' },
  inputContainerRow: { flexDirection: 'row', alignItems: 'center' },
  fieldInput: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.primary, paddingVertical: 4, marginTop: 2 },
  
  suggestionsContainer: { backgroundColor: colors.white, borderRadius: 14, padding: 8, marginTop: -6, marginBottom: 6, ...shadow },
  suggestionItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 8 },
  suggestionBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant },
  suggestionText: { flex: 1, fontFamily: fonts.body, fontSize: 13, color: colors.primary },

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