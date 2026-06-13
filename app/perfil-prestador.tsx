import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Image, Platform, Dimensions, Switch, Alert, LogBox, DeviceEventEmitter } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons, FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { providerService } from '../services/providerService';

// 🚀 BLOQUEIO DEFINITIVO DO AVISO DE LISTA (Com Regex para garantir)
LogBox.ignoreLogs([
  'VirtualizedLists should never be nested',
  /VirtualizedLists should never be nested/
]);

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEADER_BLUE = '#0066FF';
const AMBER = '#F59E0B';
const GREEN = '#10B981';

const INITIAL_PORTFOLIO = [
  'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=300',
  'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=300',
  'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=300',
];

const DIAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export default function PerfilPrestador() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { user } = useAuth();
  
  const params = useLocalSearchParams();

  const [isOnline, setIsOnline] = useState(false); 
  const [nomeNegocio, setNomeNegocio] = useState('Zenit Massoterapia & Bem-Estar');
  const [categoria, setCategoria] = useState('Saúde e Estética');
  const [biografia, setBiografia] = useState('Especialista em massagens terapêuticas, relaxantes e drenagem linfática.');
  const [localizacao, setLocalizacao] = useState('Setor Bueno, Goiânia - GO');
  const [portfolio, setPortfolio] = useState(INITIAL_PORTFOLIO);

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [feriasMode, setFeriasMode] = useState(false);
  const [bloquearHoje, setBloquearHoje] = useState(false);
  const [expandHorarios, setExpandHorarios] = useState(false);
  const [diasAtivos, setDiasAtivos] = useState([false, true, true, true, true, true, false]);

  const [expandRadar, setExpandRadar] = useState(false);
  const [expandHeatmap, setExpandHeatmap] = useState(false);

  const [tipoEntidade, setTipoEntidade] = useState<'autonomo' | 'empresa'>('empresa');
  const [atendDomicilio, setAtendDomicilio] = useState(false);
  const [atendLocal, setAtendLocal] = useState(true);
  const [atendOnline, setAtendOnline] = useState(false);
  const [modeloPreco, setModeloPreco] = useState<'fixo' | 'orcamento' | 'apartir'>('fixo');
  
  const [comodidades, setComodidades] = useState({
    wifi: true, estacionamento: true, acessibilidade: true, arcondicionado: true, petFriendly: false
  });

  const [pagamentos, setPagamentos] = useState({
    pix: true, credito: true, debito: true, dinheiro: true
  });

  const [instagram, setInstagram] = useState('zenit.bemestar');
  const [website, setWebsite] = useState('www.zenitmasso.com.br');

  // 🚀 RECEPTOR DO SINAL DO MAPA: Ouve a atualização e muda o endereço instantaneamente
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('updateLocation', (data) => {
      if (data.lat && data.lng) {
        setLatitude(Number(data.lat));
        setLongitude(Number(data.lng));
        if (data.endereco) setLocalizacao(String(data.endereco));
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) return;
      const { data } = await providerService.getProviderByUserId(user.id);
      if (!data) return;

      setIsOnline(Boolean(data.is_online));
      setNomeNegocio(data.business_name || nomeNegocio);
      setCategoria(data.category_main || categoria);
      setBiografia(data.description || biografia);
      setLocalizacao(data.location_text || localizacao);
      
      if (data.latitude) setLatitude(Number(data.latitude));
      if (data.longitude) setLongitude(Number(data.longitude));
    };

    loadProfile();
  }, [user?.id]);

  const toggleDia = (index: number) => {
    const novosDias = [...diasAtivos];
    novosDias[index] = !novosDias[index];
    setDiasAtivos(novosDias);
  };

  const toggleComodidade = (key: keyof typeof comodidades) => {
    setComodidades({ ...comodidades, [key]: !comodidades[key] });
  };

  const togglePagamento = (key: keyof typeof pagamentos) => {
    setPagamentos({ ...pagamentos, [key]: !pagamentos[key] });
  };

  const handleSalvar = async () => {
    if (!user?.id) return;

    const { error } = await providerService.upsertProviderProfile({
      user_id: user.id,
      business_name: nomeNegocio,
      category_main: categoria,
      description: biografia,
      location_text: localizacao,
      is_online: isOnline,
      latitude: latitude,
      longitude: longitude,
    });

    if (error) {
      alert(error);
      return;
    }

    alert('Alterações guardadas com sucesso!');
    // Fica na mesma página sem voltar ao histórico
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.headerSafe}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
          <MaterialIcons name="arrow-back" size={26} color="#FFF" />
        </Pressable>
        <View style={styles.headerTitleContainer} pointerEvents="none">
          <Text style={styles.headerTitle}>Perfil Profissional</Text>
        </View>
        <Pressable onPress={() => router.push('/suporte-prestador')} style={styles.supportBtnTop} hitSlop={12}>
          <MaterialIcons name="headset-mic" size={24} color="#FFF" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        
        <View style={styles.coverContainer}>
          <Image source={{ uri: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=600' }} style={styles.coverImage} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.4)']} style={StyleSheet.absoluteFillObject} />
          <Pressable style={styles.editCoverBtn}>
            <MaterialIcons name="photo-camera" size={14} color="#FFF" />
            <Text style={styles.editCoverText}>Alterar Capa</Text>
          </Pressable>
        </View>

        <View style={styles.avatarOverlapContainer}>
          <View style={styles.avatarWrapper}>
            <Image source={{ uri: 'https://randomuser.me/api/portraits/women/44.jpg' }} style={styles.profileAvatar} />
            <Pressable style={styles.editAvatarBtn}>
              <MaterialIcons name="camera-alt" size={12} color="#fff" />
            </Pressable>
          </View>
          <View style={styles.badgeRow}>
            <Ionicons name="diamond" size={12} color="#F59E0B" />
            <Text style={styles.badgeText}>MEMBRO ELITE</Text>
          </View>
        </View>

        <Pressable style={[styles.statusMainCard, isOnline ? styles.statusOnline : styles.statusOffline]} onPress={() => setIsOnline(!isOnline)}>
          <View style={styles.statusContent}>
            <View style={styles.statusTitleRow}>
              <View style={[styles.pulseDot, { backgroundColor: isOnline ? '#10B981' : '#9CA3AF' }]} />
              <Text style={[styles.statusTitle, { color: isOnline ? '#065F46' : '#4B5563' }]}>
                {isOnline ? 'Disponível para plantão' : 'Plantão Pausado'}
              </Text>
            </View>
            <Text style={[styles.statusSub, { color: isOnline ? '#047857' : '#6B7280' }]}>
              {isOnline ? 'Visível na Via Expressa para clientes da região.' : 'Toque para ativar emergências.'}
            </Text>
          </View>
          <Switch value={isOnline} onValueChange={setIsOnline} trackColor={{ false: '#D1D5DB', true: '#34D399' }} thumbColor={'#FFFFFF'} ios_backgroundColor="#D1D5DB" style={{ transform: [{ scale: 1.1 }] }} />
        </Pressable>

        <Text style={styles.sectionLabel}>💎 Central de Inteligência</Text>
        <LinearGradient colors={['#1E293B', '#0F172A']} style={styles.premiumIsland}>
          <Pressable style={styles.premiumRow} onPress={() => setExpandRadar(!expandRadar)}>
            <View style={[styles.premiumIconWrap, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
              <MaterialIcons name="track-changes" size={20} color={AMBER} />
            </View>
            <View style={styles.premiumTextWrap}>
              <Text style={styles.premiumTitleText}>Radar da Concorrência</Text>
              <Text style={styles.premiumSubText}>Análise de preços no seu bairro</Text>
            </View>
            <MaterialIcons name={expandRadar ? "expand-less" : "expand-more"} size={24} color="#94A3B8" />
          </Pressable>
          
          {expandRadar && (
            <View style={styles.premiumExpandedArea}>
              <Text style={styles.premiumDataText}>
                O preço médio para <Text style={{color: '#FFF'}}>Saúde e Estética</Text> no <Text style={{color: '#FFF'}}>Setor Bueno</Text> hoje é de <Text style={{color: '#10B981', fontFamily: fonts.headline}}>R$ 145,00</Text>.
              </Text>
              <View style={styles.premiumTipBox}>
                <Ionicons name="bulb-outline" size={16} color={AMBER} />
                <Text style={styles.premiumTipText}>O seu valor está 10% abaixo da média. Tem margem para aumentar o seu lucro!</Text>
              </View>
            </View>
          )}

          <View style={styles.darkDivider} />

          <Pressable style={styles.premiumRow} onPress={() => setExpandHeatmap(!expandHeatmap)}>
            <View style={[styles.premiumIconWrap, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
              <MaterialIcons name="local-fire-department" size={20} color="#EF4444" />
            </View>
            <View style={styles.premiumTextWrap}>
              <Text style={styles.premiumTitleText}>Mapa de Calor de Demanda</Text>
              <Text style={styles.premiumSubText}>Veja de onde vêm os clientes</Text>
            </View>
            <MaterialIcons name={expandHeatmap ? "expand-less" : "expand-more"} size={24} color="#94A3B8" />
          </Pressable>

          {expandHeatmap && (
            <View style={styles.premiumExpandedArea}>
              <Text style={styles.premiumDataText}>Polos de alta procura nas últimas 24h:</Text>
              <View style={styles.heatmapList}>
                <View style={styles.heatmapItem}>
                  <View style={[styles.heatDot, { backgroundColor: '#EF4444' }]} />
                  <Text style={styles.heatText}>Setor Oeste (Alta)</Text>
                  <Text style={styles.heatNumber}>42 buscas</Text>
                </View>
                <View style={styles.heatmapItem}>
                  <View style={[styles.heatDot, { backgroundColor: AMBER }]} />
                  <Text style={styles.heatText}>Setor Marista (Média)</Text>
                  <Text style={styles.heatNumber}>18 buscas</Text>
                </View>
              </View>
              <Pressable style={styles.premiumMapBtn} onPress={() => {}}>
                <Ionicons name="map-outline" size={18} color="#FFFFFF" />
                <Text style={styles.premiumMapBtnText}>Ver no Mapa</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.darkDivider} />

          <Pressable style={styles.premiumRow} onPress={() => router.push('/gerar-orcamento')}>
            <View style={[styles.premiumIconWrap, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
              <Ionicons name="document-text" size={20} color="#10B981" />
            </View>
            <View style={styles.premiumTextWrap}>
              <Text style={styles.premiumTitleText}>Emissão de Orçamentos</Text>
              <Text style={styles.premiumSubText}>Gerar PDF com selo Maply</Text>
            </View>
            <View style={styles.actionBtnDark}>
              <Text style={styles.actionBtnDarkText}>Gerar</Text>
            </View>
          </Pressable>
        </LinearGradient>

        <Text style={styles.sectionLabel}>📈 Seu Desempenho (7 dias)</Text>
        
        <View style={styles.statsGridContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <View style={styles.statHeader}>
                <View style={[styles.statIconWrap, { backgroundColor: 'rgba(0, 102, 255, 0.1)' }]}>
                  <Ionicons name="eye" size={16} color={HEADER_BLUE} />
                </View>
                <Text style={styles.statTitle}>Visitas no Perfil</Text>
              </View>
              <Text style={styles.statValue}>320</Text>
              <Text style={styles.statTrendPos}>+12% vs. ant.</Text>
            </View>

            <View style={styles.statBox}>
              <View style={styles.statHeader}>
                <View style={[styles.statIconWrap, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                  <Ionicons name="cash" size={16} color="#10B981" />
                </View>
                <Text style={styles.statTitle}>Receita Gerada</Text>
              </View>
              <Text style={styles.statValue}>R$ 2.4k</Text>
              <Text style={styles.statTrendPos}>+5% vs. ant.</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <View style={styles.statHeader}>
                <View style={[styles.statIconWrap, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}>
                  <Ionicons name="star" size={16} color={AMBER} />
                </View>
                <Text style={styles.statTitle}>Avaliação Média</Text>
              </View>
              <Text style={styles.statValue}>4.9</Text>
              <Text style={styles.statTrendNeu}>Baseado em 42 avaliações</Text>
            </View>

            <View style={styles.statBox}>
              <View style={styles.statHeader}>
                <View style={[styles.statIconWrap, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
                  <Ionicons name="funnel" size={16} color="#8B5CF6" />
                </View>
                <Text style={styles.statTitle}>Conversão</Text>
              </View>
              <Text style={styles.statValue}>68%</Text>
              <Text style={styles.statTrendNeg}>-2% vs. ant.</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>💬 Mensagens e Pedidos</Text>
        <View style={styles.menuIsland}>
          <Pressable style={styles.menuRow} onPress={() => router.push('/mensagens-prestador')}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(0, 102, 255, 0.1)' }]}>
              <Ionicons name="chatbubbles" size={20} color={HEADER_BLUE} />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuLabel}>Caixa de Mensagens</Text>
              <Text style={styles.menuSub}>Chats com os seus clientes</Text>
            </View>
            <View style={styles.unreadBadge}><Text style={styles.unreadText}>3 novas</Text></View>
            <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable style={styles.menuRow} onPress={() => router.push('/solicitacoes-orcamento')}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
              <Ionicons name="receipt" size={20} color="#10B981" />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuLabel}>Solicitações de Orçamento</Text>
              <Text style={styles.menuSub}>Pedidos aguardando resposta</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable style={styles.menuRow} onPress={() => router.push('/agendamentos-prestador')}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
              <Ionicons name="calendar" size={20} color="#8B5CF6" />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuLabel}>Agendamentos</Text>
              <Text style={styles.menuSub}>Gerencie os seus horários</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
          </Pressable>
        </View>

        <Text style={styles.sectionLabel}>📅 Controle de Agenda</Text>
        <View style={styles.menuIsland}>
          <View style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}>
              <Ionicons name="airplane" size={20} color={AMBER} />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuLabel}>Modo Férias</Text>
              <Text style={styles.menuSub}>Oculta o seu perfil temporariamente</Text>
            </View>
            <Switch value={feriasMode} onValueChange={setFeriasMode} trackColor={{ false: '#D1D5DB', true: AMBER }} thumbColor="#FFF" />
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
              <Ionicons name="lock-closed" size={20} color="#EF4444" />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuLabel}>Bloquear resto do dia</Text>
              <Text style={styles.menuSub}>Não aceitar mais pedidos hoje</Text>
            </View>
            <Switch value={bloquearHoje} onValueChange={setBloquearHoje} trackColor={{ false: '#D1D5DB', true: '#EF4444' }} thumbColor="#FFF" />
          </View>

          <View style={styles.rowDivider} />

          <Pressable style={styles.menuRow} onPress={() => setExpandHorarios(!expandHorarios)}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(0, 102, 255, 0.1)' }]}>
              <Ionicons name="time" size={20} color={HEADER_BLUE} />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuLabel}>Dias de Atendimento</Text>
              <Text style={styles.menuSub}>Toque para editar a sua rotina</Text>
            </View>
            <MaterialIcons name={expandHorarios ? "expand-less" : "expand-more"} size={24} color="#9CA3AF" />
          </Pressable>

          {expandHorarios && (
            <View style={styles.expandedArea}>
              <Text style={styles.expandedTitle}>Dias de funcionamento</Text>
              <View style={styles.daysRow}>
                {DIAS_SEMANA.map((dia, idx) => {
                  const ativo = diasAtivos[idx];
                  return (
                    <Pressable key={idx} style={[styles.dayCircle, ativo ? styles.dayCircleActive : styles.dayCircleInactive]} onPress={() => toggleDia(idx)}>
                      <Text style={[styles.dayText, ativo ? styles.dayTextActive : styles.dayTextInactive]}>{dia}</Text>
                    </Pressable>
                  );
                })}
              </View>
              
              <View style={styles.timeInputRow}>
                <View style={styles.timeBlock}>
                  <Text style={styles.timeLabel}>Abertura</Text>
                  <TextInput style={styles.timeInput} defaultValue="08:00" keyboardType="numbers-and-punctuation" />
                </View>
                <Text style={styles.timeDivisor}>até</Text>
                <View style={styles.timeBlock}>
                  <Text style={styles.timeLabel}>Fecho</Text>
                  <TextInput style={styles.timeInput} defaultValue="18:00" keyboardType="numbers-and-punctuation" />
                </View>
              </View>
            </View>
          )}
        </View>

        <Text style={styles.sectionLabel}>📝 Configurações Básicas do Negócio</Text>
        <View style={styles.formContainer}>
          
          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Tipo de Perfil</Text>
            <View style={styles.entitySelectionRow}>
              <Pressable style={[styles.entityCard, tipoEntidade === 'autonomo' && styles.entityCardActive]} onPress={() => setTipoEntidade('autonomo')}>
                <Ionicons name="person-outline" size={22} color={tipoEntidade === 'autonomo' ? HEADER_BLUE : '#6B7280'} />
                <Text style={[styles.entityText, tipoEntidade === 'autonomo' && styles.entityTextActive]}>Profissional Autónomo</Text>
              </Pressable>

              <Pressable style={[styles.entityCard, tipoEntidade === 'empresa' && styles.entityCardActive]} onPress={() => setTipoEntidade('empresa')}>
                <Ionicons name="business-outline" size={22} color={tipoEntidade === 'empresa' ? HEADER_BLUE : '#6B7280'} />
                <Text style={[styles.entityText, tipoEntidade === 'empresa' && styles.entityTextActive]}>Empresa / Espaço</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.immersiveInputRow}>
            <View style={styles.inputIconWrap}>
              <MaterialIcons name="business" size={20} color={HEADER_BLUE} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Nome da Marca / Comercial</Text>
              <TextInput value={nomeNegocio} onChangeText={setNomeNegocio} style={styles.textInput} />
            </View>
          </View>

          <View style={styles.immersiveInputRow}>
            <View style={styles.inputIconWrap}>
              <MaterialIcons name="category" size={20} color={HEADER_BLUE} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Categoria Principal</Text>
              <TextInput value={categoria} onChangeText={setCategoria} style={styles.textInput} />
            </View>
          </View>

          <View style={[styles.premiumCardWrapper, { zIndex: 9999, overflow: 'visible' }]}>
            <Text style={styles.internalInputHeader}>Endereço do Negócio (Para os Clientes)</Text>
            
            <GooglePlacesAutocomplete
              placeholder={localizacao || "Digite o endereço completo..."}
              fetchDetails={true}
              enablePoweredByContainer={false}
              onFail={(error) => Alert.alert("Erro no Google API", JSON.stringify(error))}
              
              onPress={(data, details = null) => {
                if (details?.geometry?.location) {
                  setLatitude(details.geometry.location.lat);
                  setLongitude(details.geometry.location.lng);
                  setLocalizacao(data.description);
                }
              }}
              query={{
                key: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
                language: 'pt-BR',
                components: 'country:br', 
              }}
              styles={{
                container: { flex: 0 },
                textInputContainer: styles.autocompleteContainer,
                textInput: styles.autocompleteInput,
                listView: styles.autocompleteListView,
              }}
            />

            <Pressable style={styles.mapBtnAction} onPress={() => router.push('/mapa')}>
              <Ionicons name="map-outline" size={20} color={HEADER_BLUE} />
              <Text style={styles.mapBtnActionText}>
                {latitude && longitude ? "Ajustar pino manualmente no mapa" : "Selecionar local pelo mapa"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Onde realiza os seus Serviços?</Text>
            <View style={styles.chipsSelectionGrid}>
              <Pressable style={[styles.premiumSelectChip, atendLocal && styles.premiumSelectChipActive]} onPress={() => setAtendLocal(!atendLocal)}>
                <MaterialIcons name="storefront" size={16} color={atendLocal ? '#FFF' : '#4B5563'} />
                <Text style={[styles.premiumSelectChipText, atendLocal && styles.premiumSelectChipTextActive]}>Atendo no meu espaço</Text>
              </Pressable>

              <Pressable style={[styles.premiumSelectChip, atendDomicilio && styles.premiumSelectChipActive]} onPress={() => setAtendDomicilio(!atendDomicilio)}>
                <MaterialIcons name="directions-car" size={16} color={atendDomicilio ? '#FFF' : '#4B5563'} />
                <Text style={[styles.premiumSelectChipText, atendDomicilio && styles.premiumSelectChipTextActive]}>Vou até ao cliente (Domicílio)</Text>
              </Pressable>

              <Pressable style={[styles.premiumSelectChip, atendOnline && styles.premiumSelectChipActive]} onPress={() => setAtendOnline(!atendOnline)}>
                <MaterialIcons name="laptop-mac" size={16} color={atendOnline ? '#FFF' : '#4B5563'} />
                <Text style={[styles.premiumSelectChipText, atendOnline && styles.premiumSelectChipTextActive]}>Atendimento 100% Online</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Modelo Base de Cobrança</Text>
            <View style={styles.pricingPillsContainer}>
              <Pressable style={[styles.pricingPillCapsule, modeloPreco === 'fixo' && styles.pricingPillCapsuleActive]} onPress={() => setModeloPreco('fixo')}>
                <Text style={[styles.pricingPillText, modeloPreco === 'fixo' && styles.pricingPillTextActive]}>Valores Fixos</Text>
              </Pressable>
              
              <Pressable style={[styles.pricingPillCapsule, modeloPreco === 'apartir' && styles.pricingPillCapsuleActive]} onPress={() => setModeloPreco('apartir')}>
                <Text style={[styles.pricingPillText, modeloPreco === 'apartir' && styles.pricingPillTextActive]}>A partir de (Base)</Text>
              </Pressable>

              <Pressable style={[styles.pricingPillCapsule, modeloPreco === 'orcamento' && styles.pricingPillCapsuleActive]} onPress={() => setModeloPreco('orcamento')}>
                <Text style={[styles.pricingPillText, modeloPreco === 'orcamento' && styles.pricingPillTextActive]}>Sob Orçamento</Text>
              </Pressable>
            </View>
          </View>

          {atendLocal && (
            <View style={styles.premiumCardWrapper}>
              <Text style={styles.internalInputHeader}>Infraestrutura e Comodidades do Local</Text>
              <View style={styles.amenitiesControlGrid}>
                <Pressable style={[styles.amenityRowItem, comodidades.wifi && styles.amenityRowItemActive]} onPress={() => toggleComodidade('wifi')}>
                  <Ionicons name="wifi" size={18} color={comodidades.wifi ? HEADER_BLUE : '#9CA3AF'} />
                  <Text style={styles.amenityLabelText}>Wi-Fi Gratuito</Text>
                  <View style={[styles.customCheckCircle, comodidades.wifi && styles.customCheckCircleActive]}>
                    {comodidades.wifi && <MaterialIcons name="check" size={12} color="#FFF" />}
                  </View>
                </Pressable>

                <Pressable style={[styles.amenityRowItem, comodidades.arcondicionado && styles.amenityRowItemActive]} onPress={() => toggleComodidade('arcondicionado')}>
                  <Ionicons name="snow-outline" size={18} color={comodidades.arcondicionado ? HEADER_BLUE : '#9CA3AF'} />
                  <Text style={styles.amenityLabelText}>Ar Condicionado</Text>
                  <View style={[styles.customCheckCircle, comodidades.arcondicionado && styles.customCheckCircleActive]}>
                    {comodidades.arcondicionado && <MaterialIcons name="check" size={12} color="#FFF" />}
                  </View>
                </Pressable>

                <Pressable style={[styles.amenityRowItem, comodidades.estacionamento && styles.amenityRowItemActive]} onPress={() => toggleComodidade('estacionamento')}>
                  <FontAwesome5 name="parking" size={16} color={comodidades.estacionamento ? HEADER_BLUE : '#9CA3AF'} style={{marginRight: 2}} />
                  <Text style={styles.amenityLabelText}>Estacionamento Próprio</Text>
                  <View style={[styles.customCheckCircle, comodidades.estacionamento && styles.customCheckCircleActive]}>
                    {comodidades.estacionamento && <MaterialIcons name="check" size={12} color="#FFF" />}
                  </View>
                </Pressable>

                <Pressable style={[styles.amenityRowItem, comodidades.acessibilidade && styles.amenityRowItemActive]} onPress={() => toggleComodidade('acessibilidade')}>
                  <FontAwesome5 name="wheelchair" size={16} color={comodidades.acessibilidade ? HEADER_BLUE : '#9CA3AF'} style={{marginRight: 2}} />
                  <Text style={styles.amenityLabelText}>Acessibilidade PNE</Text>
                  <View style={[styles.customCheckCircle, comodidades.acessibilidade && styles.customCheckCircleActive]}>
                    {comodidades.acessibilidade && <MaterialIcons name="check" size={12} color="#FFF" />}
                  </View>
                </Pressable>

                <Pressable style={[styles.amenityRowItem, comodidades.petFriendly && styles.amenityRowItemActive]} onPress={() => toggleComodidade('petFriendly')}>
                  <Ionicons name="paw-outline" size={18} color={comodidades.petFriendly ? HEADER_BLUE : '#9CA3AF'} />
                  <Text style={styles.amenityLabelText}>Espaço Pet Friendly</Text>
                  <View style={[styles.customCheckCircle, comodidades.petFriendly && styles.customCheckCircleActive]}>
                    {comodidades.petFriendly && <MaterialIcons name="check" size={12} color="#FFF" />}
                  </View>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Formas de Pagamento Aceites no Local</Text>
            <View style={styles.paymentControlGrid}>
              <Pressable style={[styles.paymentMethodCard, pagamentos.pix && styles.paymentMethodCardActive]} onPress={() => togglePagamento('pix')}>
                <Ionicons name="flash" size={16} color={pagamentos.pix ? GREEN : '#6B7280'} />
                <Text style={styles.paymentCardText}>PIX</Text>
              </Pressable>
              <Pressable style={[styles.paymentMethodCard, pagamentos.credito && styles.paymentMethodCardActive]} onPress={() => togglePagamento('credito')}>
                <FontAwesome name="credit-card" size={14} color={pagamentos.credito ? HEADER_BLUE : '#6B7280'} />
                <Text style={styles.paymentCardText}>Crédito</Text>
              </Pressable>
              <Pressable style={[styles.paymentMethodCard, pagamentos.debito && styles.paymentMethodCardActive]} onPress={() => togglePagamento('debito')}>
                <FontAwesome name="credit-card-alt" size={14} color={pagamentos.debito ? HEADER_BLUE : '#6B7280'} />
                <Text style={styles.paymentCardText}>Débito</Text>
              </Pressable>
              <Pressable style={[styles.paymentMethodCard, pagamentos.dinheiro && styles.paymentMethodCardActive]} onPress={() => togglePagamento('dinheiro')}>
                <FontAwesome name="money" size={14} color={pagamentos.dinheiro ? AMBER : '#6B7280'} />
                <Text style={styles.paymentCardText}>Dinheiro</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Links e Redes Sociais do Espaço</Text>
            <View style={styles.socialInputGroup}>
              <View style={styles.socialInlineField}>
                <View style={[styles.socialIconWrapPrefix, { backgroundColor: '#E1306C' }]}>
                  <FontAwesome name="instagram" size={18} color="#FFF" />
                </View>
                <Text style={styles.socialPrefixText}>@</Text>
                <TextInput value={instagram} onChangeText={setInstagram} style={styles.socialTextInputInner} placeholder="seu.perfil" placeholderTextColor="#9CA3AF" />
              </View>
              <View style={styles.socialInlineField}>
                <View style={[styles.socialIconWrapPrefix, { backgroundColor: HEADER_BLUE }]}>
                  <Ionicons name="globe-outline" size={18} color="#FFF" />
                </View>
                <TextInput value={website} onChangeText={setWebsite} style={[styles.socialTextInputInner, { paddingLeft: 12 }]} placeholder="www.seuwebsite.com" placeholderTextColor="#9CA3AF" />
              </View>
            </View>
          </View>

          <View style={styles.immersiveInputBlock}>
            <Text style={styles.inputLabel}>Biografia ou Descrição Explicativa</Text>
            <TextInput value={biografia} onChangeText={setBiografia} style={styles.textArea} multiline maxLength={300} textAlignVertical="top" />
          </View>
        </View>

        <Text style={styles.sectionLabel}>📸 Portfólio</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.portfolioScroll}>
          {portfolio.map((img, index) => (
            <View key={index} style={styles.portfolioItemPortrait}>
              <Image source={{ uri: img }} style={styles.portfolioImg} />
            </View>
          ))}
          <Pressable style={styles.addMoreBtnDashed}>
            <Ionicons name="cloud-upload-outline" size={22} color={HEADER_BLUE} />
            <Text style={styles.addMoreText}>Upload</Text>
          </Pressable>
        </ScrollView>

        <Pressable style={styles.saveBtn} onPress={handleSalvar}>
          <Text style={styles.saveBtnText}>Guardar Todas as Alterações</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  headerSafe: { paddingTop: Platform.OS === 'ios' ? 50 : 20, height: Platform.OS === 'ios' ? 100 : 75, backgroundColor: HEADER_BLUE, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, zIndex: 10 },
  headerTitleContainer: { position: 'absolute', left: 0, right: 0, bottom: 15, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  headerTitle: { fontFamily: fonts.headline, fontSize: 18, color: '#FFF', textAlign: 'center' },
  backBtn: { zIndex: 11, position: 'absolute', left: 20, bottom: 12 },
  supportBtnTop: { zIndex: 11, position: 'absolute', right: 24, bottom: 14 },
  scroll: { paddingBottom: 60 },
  coverContainer: { width: SCREEN_WIDTH, height: 140, backgroundColor: '#E5E7EB', position: 'relative' },
  coverImage: { width: '100%', height: '100%', objectFit: 'cover' },
  editCoverBtn: { position: 'absolute', bottom: 10, right: 10, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  editCoverText: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#FFFFFF' },
  avatarOverlapContainer: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 20, marginTop: -36, justifyContent: 'space-between' },
  avatarWrapper: { position: 'relative', width: 76, height: 76 },
  profileAvatar: { width: 76, height: 76, borderRadius: 22, borderWidth: 4, borderColor: '#F8F9FE', backgroundColor: '#E5E7EB' },
  editAvatarBtn: { position: 'absolute', bottom: -2, right: -2, backgroundColor: HEADER_BLUE, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#1E293B', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, marginBottom: 4, borderWidth: 1, borderColor: '#334155' },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 9, color: AMBER, letterSpacing: 0.5 },
  statusMainCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 24, borderWidth: 2, backgroundColor: '#FFF', marginHorizontal: 20, marginTop: 24, elevation: 3 },
  statusOnline: { borderColor: '#34D399' },
  statusOffline: { borderColor: '#E5E7EB' },
  statusContent: { flex: 1, paddingRight: 12 },
  statusTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  pulseDot: { width: 12, height: 12, borderRadius: 6 },
  statusTitle: { fontFamily: fonts.headline, fontSize: 16 },
  statusSub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: '#6B7280' },
  sectionLabel: { fontFamily: fonts.headline, fontSize: 13, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 32, marginBottom: 12, paddingHorizontal: 24 },
  premiumIsland: { borderRadius: 24, marginHorizontal: 20, overflow: 'hidden', elevation: 8 },
  premiumRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 18 },
  premiumIconWrap: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  premiumTextWrap: { flex: 1 },
  premiumTitleText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#FFFFFF' },
  premiumSubText: { fontFamily: fonts.body, fontSize: 12, color: '#94A3B8', marginTop: 2 },
  darkDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginLeft: 72 },
  premiumExpandedArea: { backgroundColor: 'rgba(255,255,255,0.03)', padding: 16, paddingLeft: 72, paddingRight: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.02)' },
  premiumDataText: { fontFamily: fonts.body, fontSize: 13, color: '#CBD5E1', lineHeight: 20 },
  premiumTipBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 12, backgroundColor: 'rgba(245, 158, 11, 0.1)', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.2)' },
  premiumTipText: { flex: 1, fontFamily: fonts.body, fontSize: 11, color: AMBER, lineHeight: 16 },
  heatmapList: { marginTop: 10, gap: 6 },
  heatmapItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heatDot: { width: 8, height: 8, borderRadius: 4 },
  heatText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 13, color: '#E2E8F0' },
  heatNumber: { fontFamily: fonts.body, fontSize: 12, color: '#94A3B8' },
  premiumMapBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.08)', paddingVertical: 12, borderRadius: 12, marginTop: 20, gap: 8, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  premiumMapBtnText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FFFFFF' },
  actionBtnDark: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  actionBtnDarkText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#FFF' },
  statsGridContainer: { paddingHorizontal: 20, gap: 12 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statBox: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#F3F4F6', elevation: 3 },
  statHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  statIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statTitle: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 11, color: '#6B7280' },
  statValue: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A' },
  statTrendPos: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#10B981', marginTop: 4 },
  statTrendNeg: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#EF4444', marginTop: 4 },
  statTrendNeu: { fontFamily: fonts.body, fontSize: 10, color: '#9CA3AF', marginTop: 4 },
  menuIsland: { backgroundColor: '#FFFFFF', borderRadius: 24, marginHorizontal: 20, overflow: 'hidden', elevation: 3 },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 16 },
  menuIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuTextWrap: { flex: 1 },
  menuLabel: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
  menuSub: { fontFamily: fonts.body, fontSize: 11, color: '#6B7280', marginTop: 2 },
  rowDivider: { height: 1, backgroundColor: '#F3F4F6', marginLeft: 70 },
  unreadBadge: { backgroundColor: '#EF4444', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginRight: 4 },
  unreadText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#FFFFFF' },
  expandedArea: { backgroundColor: '#F8F9FE', padding: 20, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  expandedTitle: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#6B7280', marginBottom: 12, textTransform: 'uppercase' },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  dayCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  dayCircleActive: { backgroundColor: HEADER_BLUE },
  dayCircleInactive: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB' },
  dayText: { fontFamily: fonts.bodyBold, fontSize: 14 },
  dayTextActive: { color: '#FFFFFF' },
  dayTextInactive: { color: '#9CA3AF' },
  timeInputRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timeBlock: { flex: 1, backgroundColor: '#FFFFFF', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  timeLabel: { fontFamily: fonts.body, fontSize: 10, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 4 },
  timeInput: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A' },
  timeDivisor: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#9CA3AF', marginHorizontal: 12 },
  formContainer: { paddingHorizontal: 20, gap: 16 },
  premiumCardWrapper: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', elevation: 3 },
  internalInputHeader: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 12, letterSpacing: 0.3 },
  entitySelectionRow: { flexDirection: 'row', gap: 12 },
  entityCard: { flex: 1, backgroundColor: '#F8F9FE', borderRadius: 16, padding: 14, alignItems: 'center', gap: 8, borderWidth: 1.5, borderColor: '#E5E7EB' },
  entityCardActive: { backgroundColor: 'rgba(0, 102, 255, 0.05)', borderColor: HEADER_BLUE },
  entityText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#6B7280', textAlign: 'center' },
  entityTextActive: { color: HEADER_BLUE },
  autocompleteContainer: { backgroundColor: 'transparent', borderTopWidth: 0, borderBottomWidth: 0, paddingHorizontal: 0 },
  autocompleteInput: { backgroundColor: '#F8F9FE', borderRadius: 12, paddingHorizontal: 15, height: 48, color: '#1A1A1A', fontFamily: fonts.bodyBold, borderWidth: 1, borderColor: '#E5E7EB' },
  autocompleteListView: { position: 'absolute', top: 52, left: 0, right: 0, backgroundColor: '#FFF', borderRadius: 12, elevation: 999, zIndex: 99999, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 },
  mapBtnAction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 102, 255, 0.05)', paddingVertical: 12, borderRadius: 12, marginTop: 15, borderWidth: 1, borderColor: 'rgba(0, 102, 255, 0.1)' },
  mapBtnActionText: { marginLeft: 8, color: HEADER_BLUE, fontFamily: fonts.bodyBold, fontSize: 13 },
  chipsSelectionGrid: { gap: 8 },
  premiumSelectChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F3F4F6', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  premiumSelectChipActive: { backgroundColor: '#1A1A1A', borderColor: '#1A1A1A' },
  premiumSelectChipText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  premiumSelectChipTextActive: { color: '#FFF' },
  pricingPillsContainer: { flexDirection: 'row', backgroundColor: '#E5E7EB', borderRadius: 14, padding: 4 },
  pricingPillCapsule: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  pricingPillCapsuleActive: { backgroundColor: '#FFFFFF', elevation: 3 },
  pricingPillText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#6B7280' },
  pricingPillTextActive: { color: HEADER_BLUE },
  amenitiesControlGrid: { gap: 10 },
  amenityRowItem: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: '#F8F9FE', borderRadius: 14, borderWidth: 1, borderColor: '#E5E7EB' },
  amenityRowItemActive: { borderColor: 'rgba(0, 102, 255, 0.2)', backgroundColor: 'rgba(0, 102, 255, 0.01)' },
  amenityLabelText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
  customCheckCircle: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF' },
  customCheckCircleActive: { backgroundColor: HEADER_BLUE, borderColor: HEADER_BLUE },
  paymentControlGrid: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  paymentMethodCard: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, backgroundColor: '#F8F9FE', borderWidth: 1.5, borderColor: '#E5E7EB' },
  paymentMethodCardActive: { backgroundColor: '#FFFFFF', borderColor: '#1A1A1A', elevation: 3 },
  paymentCardText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#1A1A1A' },
  socialInputGroup: { gap: 12 },
  socialInlineField: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 16, height: 48, overflow: 'hidden' },
  socialIconWrapPrefix: { width: 44, height: '100%', alignItems: 'center', justifyContent: 'center' },
  socialPrefixText: { fontFamily: fonts.headline, fontSize: 15, color: '#6B7280', marginLeft: 12 },
  socialTextInputInner: { flex: 1, height: '100%', fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A', paddingRight: 16, paddingVertical: 0 },
  immersiveInputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB', elevation: 3 },
  inputIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0, 102, 255, 0.06)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  inputLabel: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase' },
  textInput: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A', marginTop: 2, padding: 0 },
  immersiveInputBlock: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', elevation: 3 },
  textArea: { minHeight: 90, fontFamily: fonts.bodyBold, fontSize: 14, marginTop: 6, padding: 0 },
  portfolioScroll: { gap: 12, paddingHorizontal: 20, paddingBottom: 10 },
  portfolioItemPortrait: { width: 100, height: 140, borderRadius: 16, overflow: 'hidden', elevation: 3 },
  portfolioImg: { width: '100%', height: '100%', objectFit: 'cover' },
  addMoreBtnDashed: { width: 100, height: 140, borderRadius: 16, borderStyle: 'dashed', borderWidth: 2, borderColor: HEADER_BLUE, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 102, 255, 0.02)', gap: 4 },
  addMoreText: { fontFamily: fonts.bodyBold, fontSize: 11, color: HEADER_BLUE },
  saveBtn: { backgroundColor: HEADER_BLUE, height: 56, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginHorizontal: 20, marginTop: 32, elevation: 3 },
  saveBtnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#FFFFFF' },
});