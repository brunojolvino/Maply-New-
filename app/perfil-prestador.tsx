import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Image, Platform, Dimensions, Switch, Alert, ActivityIndicator, DeviceEventEmitter, Modal, FlatList, LogBox } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons, FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy'; 
import { decode } from 'base64-arraybuffer';

LogBox.ignoreLogs([
  'VirtualizedLists should never be nested',
  'VirtualizedLists should never be nested inside plain ScrollViews',
  'ImagePicker.MediaTypeOptions'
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

const CATEGORIAS_APP = [
  'Restaurantes', 'Farmácias', 'Serviços', 'Mercados', 'Postos',
  'Pet Shops', 'Academias', 'Beleza', 'Educação', 'Reparos',
  'Tecnologia', 'Eventos'
];

type ServicoItem = { id: string; nome: string; preco?: string; detalhe?: string };

export default function PerfilPrestador() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { user } = useAuth();

  const googlePlacesRef = useRef<any>(null);

  // Estados Base
  const [isOnline, setIsOnline] = useState(false); 
  const [isElite, setIsElite] = useState(false); 
  const [nomeNegocio, setNomeNegocio] = useState('');
  const [whatsappProfissional, setWhatsappProfissional] = useState('');
  const [categoria, setCategoria] = useState('');
  const [modalCategoriaVisible, setModalCategoriaVisible] = useState(false);
  const [biografia, setBiografia] = useState('');
  const [localizacao, setLocalizacao] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [portfolio, setPortfolio] = useState<string[]>(INITIAL_PORTFOLIO);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  // Estados de Serviços
  const [servicos, setServicos] = useState<ServicoItem[]>([]);
  const [isAddingService, setIsAddingService] = useState(false);
  const [novoServicoNome, setNovoServicoNome] = useState('');
  const [novoServicoPreco, setNovoServicoPreco] = useState('');
  const [novoServicoDetalhe, setNovoServicoDetalhe] = useState('');

  // Estados de Avaliações
  const [minhasAvaliacoes, setMinhasAvaliacoes] = useState<any[]>([]);
  const [modalAvaliacoesVisible, setModalAvaliacoesVisible] = useState(false);

  // Estados de Notificação (Bolinhas Vermelhas)
  const [orcamentosPendentes, setOrcamentosPendentes] = useState(0);
  const [agendamentosPendentes, setAgendamentosPendentes] = useState(0);

  // Controle de Agenda
  const [feriasMode, setFeriasMode] = useState(false);
  const [bloquearHoje, setBloquearHoje] = useState(false);
  const [expandHorarios, setExpandHorarios] = useState(false);
  const [diasAtivos, setDiasAtivos] = useState([false, true, true, true, true, true, false]);
  const [abertura, setAbertura] = useState('');
  const [fecho, setFecho] = useState('');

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

  const [instagram, setInstagram] = useState('');
  const [website, setWebsite] = useState('');

  // Métricas
  const [salvando, setSalvando] = useState(false);
  const [visitas, setVisitas] = useState(0);
  const [receita, setReceita] = useState('R$ 0,00');
  const [avaliacaoMedia, setAvaliacaoMedia] = useState('0.0');
  const [totalAvaliacoes, setTotalAvaliacoes] = useState(0);
  const [taxaConversao, setTaxaConversao] = useState('0%');
  const [precoMedioConcorrencia, setPrecoMedioConcorrencia] = useState(0);
  const [locaisDemanda, setLocaisDemanda] = useState<{ local: string, qtd: number }[]>([]);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('updateLocation', (data) => {
      if (data.lat && data.lng) {
        setLatitude(Number(data.lat));
        setLongitude(Number(data.lng));
        if (data.endereco) {
          setLocalizacao(String(data.endereco));
          googlePlacesRef.current?.setAddressText(String(data.endereco));
        }
      }
    });
    return () => subscription.remove();
  }, []);

  // CARREGAMENTO DIRETO NO BANCO
  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) return;
      try {
        const { data: d, error } = await supabase
          .from('provider_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error || !d) return;

        setIsOnline(Boolean(d.is_online));
        setIsElite(d.subscription_plan === 'elite' || d.is_elite === true);

        setNomeNegocio(d.business_name || '');
        if (d.whatsapp) setWhatsappProfissional(formatBRPhone(d.whatsapp));
        setCategoria(d.category_main || '');
        setBiografia(d.description || '');
        
        if (d.location_text) {
          setLocalizacao(d.location_text);
          setTimeout(() => googlePlacesRef.current?.setAddressText(d.location_text), 600);
        }
        
        if (d.latitude) setLatitude(Number(d.latitude));
        if (d.longitude) setLongitude(Number(d.longitude));
        if (d.avatar_url) setAvatarUrl(d.avatar_url);
        if (d.cover_url) setCoverUrl(d.cover_url);
        if (d.portfolio_urls && Array.isArray(d.portfolio_urls) && d.portfolio_urls.length > 0) setPortfolio(d.portfolio_urls);
        if (d.services && Array.isArray(d.services)) setServicos(d.services);
        
        if (d.entity_type) setTipoEntidade(d.entity_type);
        if (d.pricing_model) setModeloPreco(d.pricing_model);
        if (d.instagram_handle) setInstagram(d.instagram_handle);
        if (d.website_url) setWebsite(d.website_url);
        if (d.amenities) setComodidades(d.amenities);
        if (d.payment_methods) setPagamentos(d.payment_methods);
        
        if (d.service_modalities) {
          setAtendLocal(!!d.service_modalities.local);
          setAtendDomicilio(!!d.service_modalities.domicilio);
          setAtendOnline(!!d.service_modalities.online);
        }

        if (d.availability) {
          if (d.availability.dias_ativos) setDiasAtivos(d.availability.dias_ativos);
          if (d.availability.ferias_mode !== undefined) setFeriasMode(d.availability.ferias_mode);
          if (d.availability.bloquear_hoje !== undefined) setBloquearHoje(d.availability.bloquear_hoje);
          if (d.availability.horario_abertura) setAbertura(d.availability.horario_abertura);
          if (d.availability.horario_fecho) setFecho(d.availability.horario_fecho);
        }

        const visitasAtuais = Number(d.views_count) || 0; 
        setVisitas(visitasAtuais);

        try {
          const { data: revs } = await supabase.from('reviews').select('*').eq('provider_id', d.id).order('created_at', { ascending: false });
          if (revs) {
            setMinhasAvaliacoes(revs);
            setTotalAvaliacoes(revs.length);
            const media = revs.length > 0 ? (revs.reduce((acc, r) => acc + Number(r.rating || 5), 0) / revs.length).toFixed(1) : '0.0';
            setAvaliacaoMedia(media);
          }
        } catch (e) {}

        // 🚀 CORREÇÃO AQUI: BUSCANDO CADA DADO NA SUA RESPECTIVA TABELA (orcamentos E appointments)
        try {
          const { count: countOrc } = await supabase
            .from('orcamentos')
            .select('*', { count: 'exact', head: true })
            .eq('provider_id', d.id)
            .eq('status', 'pendente');
          if (countOrc !== null) setOrcamentosPendentes(countOrc);

          const { count: countAgend } = await supabase
            .from('appointments')
            .select('*', { count: 'exact', head: true })
            .eq('provider_id', d.id)
            .eq('status', 'pendente');
          if (countAgend !== null) setAgendamentosPendentes(countAgend);

          const { data: agendamentos } = await supabase.from('appointments').select('price, status, client_location_text').eq('provider_id', d.id); 
          if (agendamentos) {
            const concluidos = agendamentos.filter(a => a.status === 'completed' || a.status === 'concluido');
            const totalSoma = concluidos.reduce((acc, atual) => acc + Number(atual.price || 0), 0);
            setReceita(new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalSoma));
            
            if (visitasAtuais > 0) {
              const conversaoMapeada = Math.min(Math.round((concluidos.length / visitasAtuais) * 100), 100);
              setTaxaConversao(`${conversaoMapeada}%`);
            }

            const locais = concluidos.reduce((acc: any, curr) => {
              const loc = curr.client_location_text || 'Região Local';
              acc[loc] = (acc[loc] || 0) + 1;
              return acc;
            }, {});
            const heatArray = Object.keys(locais).map(k => ({ local: k, qtd: locais[k] })).sort((a, b) => b.qtd - a.qtd).slice(0, 3);
            setLocaisDemanda(heatArray);
          }
        } catch (err) {}

        if (d.category_main) {
          try {
            const { data: concorrentes } = await supabase.from('provider_profiles')
              .select('services')
              .eq('category_main', d.category_main)
              .neq('id', d.id)
              .limit(10);
              
            if (concorrentes && concorrentes.length > 0) {
              let somaPrecos = 0; let qtdPrecos = 0;
              concorrentes.forEach(conc => {
                if (conc.services && conc.services[0] && conc.services[0].preco) {
                  const num = Number(conc.services[0].preco.replace(/\D/g, '')) / 100;
                  if (num > 0) { somaPrecos += num; qtdPrecos++; }
                }
              });
              if (qtdPrecos > 0) setPrecoMedioConcorrencia(somaPrecos / qtdPrecos);
            }
          } catch (e) {}
        }

      } catch (e) {}
    };
    loadProfile();
  }, [user?.id]);

  const excluirAvaliacao = async (idAvaliacao: string) => {
    Alert.alert('Excluir Avaliação', 'Tem certeza que deseja apagar esta avaliação permanentemente?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sim, Excluir', style: 'destructive', onPress: async () => {
        try {
          const { error } = await supabase.from('reviews').delete().eq('id', idAvaliacao);
          if (error) throw error;
          
          setMinhasAvaliacoes(prev => {
            const novaLista = prev.filter(r => r.id !== idAvaliacao);
            setTotalAvaliacoes(novaLista.length);
            if (novaLista.length > 0) {
              const media = (novaLista.reduce((acc, r) => acc + Number(r.rating || 5), 0) / novaLista.length).toFixed(1);
              setAvaliacaoMedia(media);
            } else {
              setAvaliacaoMedia('0.0');
            }
            return novaLista;
          });
          Alert.alert('Sucesso', 'A avaliação foi removida com sucesso.');
        } catch (e) {
          Alert.alert('Erro', 'Não foi possível excluir. Verifique sua conexão ou as permissões no banco.');
        }
      }}
    ]);
  };

  const toggleDia = (index: number) => {
    const novosDias = [...diasAtivos];
    novosDias[index] = !novosDias[index];
    setDiasAtivos(novosDias);
  };

  const toggleComodidade = (key: keyof typeof comodidades) => { setComodidades({ ...comodidades, [key]: !comodidades[key] }); };
  const togglePagamento = (key: keyof typeof pagamentos) => { setPagamentos({ ...pagamentos, [key]: !pagamentos[key] }); };

  const mascaraHorario = (texto: string) => {
    let valor = texto.replace(/\D/g, ''); 
    if (valor.length > 2) valor = valor.replace(/^(\d{2})(\d)/, '$1:$2'); 
    return valor.slice(0, 5); 
  };
  const handleAberturaChange = (texto: string) => setAbertura(mascaraHorario(texto));
  const handleFechoChange = (texto: string) => setFecho(mascaraHorario(texto));

  const formatBRPhone = (text: string) => {
    let v = text.replace(/\D/g, ''); 
    if (!v.startsWith('55') && v.length > 0) v = '55' + v;
    if (v.length === 0) return '';
    if (v.length <= 2) return `+${v}`; 
    if (v.length <= 4) return `+${v.slice(0, 2)} (${v.slice(2)}`; 
    if (v.length <= 9) return `+${v.slice(0, 2)} (${v.slice(2, 4)}) ${v.slice(4)}`; 
    return `+${v.slice(0, 2)} (${v.slice(2, 4)}) ${v.slice(4, 9)}-${v.slice(9, 13)}`; 
  };
  const handleWhatsappChange = (text: string) => setWhatsappProfissional(formatBRPhone(text));
  const handleWhatsappFocus = () => { if (!whatsappProfissional) setWhatsappProfissional('+55 '); };

  const handleServicoPrecoChange = (text: string) => {
    let v = text.replace(/\D/g, '');
    if (v === '') { setNovoServicoPreco(''); return; }
    v = (Number(v) / 100).toFixed(2);
    v = v.replace('.', ',');
    v = v.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
    setNovoServicoPreco('R$ ' + v);
  };

  const adicionarServico = () => {
    if (!novoServicoNome.trim()) {
      Alert.alert('Atenção', 'O nome do serviço é obrigatório.');
      return;
    }
    const novo = { id: Date.now().toString(), nome: novoServicoNome.trim(), preco: novoServicoPreco.trim(), detalhe: novoServicoDetalhe.trim() };
    setServicos([...servicos, novo]);
    setNovoServicoNome('');
    setNovoServicoPreco('');
    setNovoServicoDetalhe('');
    setIsAddingService(false);
  };

  const removerServico = (id: string) => { setServicos(servicos.filter(s => s.id !== id)); };

  const handleUploadImage = async (tipo: 'avatar_url' | 'cover_url' | 'portfolio') => {
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], 
        allowsEditing: true,
        aspect: tipo === 'avatar_url' ? [1, 1] : (tipo === 'cover_url' ? [16, 9] : [3, 4]),
        quality: 0.7,
      });

      if (!result.canceled) {
        setSalvando(true);
        const uri = result.assets[0].uri;
        const fileExt = uri.split('.').pop() || 'jpg';
        const fileName = `${tipo}_${Date.now()}.${fileExt}`;
        const filePath = `${user?.id}/${fileName}`;

        const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
        const { error: uploadError } = await supabase.storage.from('profiles').upload(filePath, decode(base64), { contentType: `image/${fileExt}` });

        if (uploadError) throw new Error(uploadError.message);

        const { data } = supabase.storage.from('profiles').getPublicUrl(filePath);
        const imageUrl = data.publicUrl;

        if (tipo === 'portfolio') {
          const isMock = portfolio.every(img => INITIAL_PORTFOLIO.includes(img));
          const novoPortfolio = isMock ? [imageUrl] : [...portfolio, imageUrl];
          setPortfolio(novoPortfolio);
          await supabase.from('provider_profiles').update({ portfolio_urls: novoPortfolio }).eq('user_id', user?.id);
        } else {
          await supabase.from('provider_profiles').update({ [tipo]: imageUrl }).eq('user_id', user?.id);
          if (tipo === 'avatar_url') setAvatarUrl(imageUrl);
          if (tipo === 'cover_url') setCoverUrl(imageUrl);
        }
        Alert.alert('Sucesso', 'Imagem adicionada com sucesso!');
      }
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Falha ao subir a imagem.');
    } finally {
      setSalvando(false);
    }
  };

  const handleSalvar = async () => {
    if (!user?.id) return;
    setSalvando(true);

    try {
      const whatsappLimpo = whatsappProfissional ? '+' + whatsappProfissional.replace(/\D/g, '') : null;
      const payload: any = {
        user_id: user.id,
        business_name: nomeNegocio,
        category_main: categoria,
        whatsapp: whatsappLimpo,
        description: biografia,
        location_text: localizacao,
        latitude: latitude,
        longitude: longitude,
        is_online: isOnline,
        entity_type: tipoEntidade,
        amenities: comodidades,
        payment_methods: pagamentos,
        instagram_handle: instagram,
        website_url: website,
        pricing_model: modeloPreco,
        portfolio_urls: portfolio,
        services: servicos, 
        service_modalities: { local: atendLocal, domicilio: atendDomicilio, online: atendOnline },
        availability: { 
          dias_ativos: diasAtivos, ferias_mode: feriasMode, bloquear_hoje: bloquearHoje,
          horario_abertura: abertura, horario_fecho: fecho
        }
      };

      const { data: existe, error: fetchError } = await supabase.from('provider_profiles').select('id').eq('user_id', user.id).maybeSingle();
      if (fetchError) throw fetchError;

      let dbError;
      if (existe) {
        const { error } = await supabase.from('provider_profiles').update(payload).eq('user_id', user.id);
        dbError = error;
      } else {
        const { error } = await supabase.from('provider_profiles').insert([payload]);
        dbError = error;
      }
      
      if (dbError) throw dbError;
      Alert.alert('Sucesso', 'Alterações guardadas com sucesso!');
    } catch (error: any) {
      console.error(error);
      Alert.alert('Aviso', 'Não foi possível salvar as alterações. Verifique sua conexão e tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.headerSafe}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}><MaterialIcons name="arrow-back" size={26} color="#FFF" /></Pressable>
        <View style={styles.headerTitleContainer} pointerEvents="none"><Text style={styles.headerTitle}>Perfil Profissional</Text></View>
        <Pressable onPress={() => router.push('/suporte-prestador')} style={styles.supportBtnTop} hitSlop={12}><MaterialIcons name="headset-mic" size={24} color="#FFF" /></Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        
        <View style={styles.coverContainer}>
          <Image source={{ uri: coverUrl || 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=600' }} style={styles.coverImage} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.4)']} style={StyleSheet.absoluteFillObject} />
          <Pressable style={styles.editCoverBtn} onPress={() => handleUploadImage('cover_url')}><MaterialIcons name="photo-camera" size={14} color="#FFF" /><Text style={styles.editCoverText}>Alterar Capa</Text></Pressable>
        </View>

        <View style={styles.avatarOverlapContainer}>
          <View style={styles.avatarWrapper}>
            <Image source={{ uri: avatarUrl || 'https://randomuser.me/api/portraits/women/44.jpg' }} style={styles.profileAvatar} />
            <Pressable style={styles.editAvatarBtn} onPress={() => handleUploadImage('avatar_url')}><MaterialIcons name="camera-alt" size={12} color="#fff" /></Pressable>
          </View>
          {isElite && (
            <View style={styles.badgeRow}><Ionicons name="diamond" size={12} color="#F59E0B" /><Text style={styles.badgeText}>MEMBRO ELITE</Text></View>
          )}
        </View>

        <View style={[styles.statusMainCard, isOnline ? styles.statusOnline : styles.statusOffline]}>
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
          <Switch value={isOnline} onValueChange={setIsOnline} trackColor={{ false: '#D1D5DB', true: '#34D399' }} thumbColor={'#FFFFFF'} style={{ transform: [{ scale: 1.1 }] }} />
        </View>

        <Text style={styles.sectionLabel}>💎 Central de Inteligência</Text>
        <LinearGradient colors={['#1E293B', '#0F172A']} style={styles.premiumIsland}>
          <Pressable style={styles.premiumRow} onPress={() => setExpandRadar(!expandRadar)}>
            <View style={[styles.premiumIconWrap, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}><MaterialIcons name="track-changes" size={20} color={AMBER} /></View>
            <View style={styles.premiumTextWrap}><Text style={styles.premiumTitleText}>Radar da Concorrência</Text><Text style={styles.premiumSubText}>Análise de preços no seu bairro</Text></View>
            <MaterialIcons name={expandRadar ? "expand-less" : "expand-more"} size={24} color="#94A3B8" />
          </Pressable>
          {expandRadar && (
            <View style={styles.premiumExpandedArea}>
              {precoMedioConcorrencia > 0 ? (
                <Text style={styles.premiumDataText}>O preço médio para <Text style={{color: '#FFF'}}>{categoria || 'Serviços'}</Text> na sua região hoje é de <Text style={{color: '#10B981', fontFamily: fonts.headline}}>R$ {precoMedioConcorrencia.toFixed(2).replace('.', ',')}</Text>.</Text>
              ) : (
                <Text style={styles.premiumDataText}>Ainda não há dados suficientes de concorrentes na sua categoria para traçar uma média exata.</Text>
              )}
            </View>
          )}
          <View style={styles.darkDivider} />
          <Pressable style={styles.premiumRow} onPress={() => setExpandHeatmap(!expandHeatmap)}>
            <View style={[styles.premiumIconWrap, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}><MaterialIcons name="local-fire-department" size={20} color="#EF4444" /></View>
            <View style={styles.premiumTextWrap}><Text style={styles.premiumTitleText}>Mapa de Calor de Demanda</Text><Text style={styles.premiumSubText}>Veja de onde vêm os clientes</Text></View>
            <MaterialIcons name={expandHeatmap ? "expand-less" : "expand-more"} size={24} color="#94A3B8" />
          </Pressable>
          {expandHeatmap && (
            <View style={styles.premiumExpandedArea}>
              <Text style={styles.premiumDataText}>Polos de alta procura nas últimas 24h:</Text>
              <View style={styles.heatmapList}>
                {locaisDemanda.length > 0 ? locaisDemanda.map((loc, i) => (
                  <View key={i} style={styles.heatmapItem}>
                    <View style={[styles.heatDot, { backgroundColor: i === 0 ? '#EF4444' : AMBER }]} />
                    <Text style={styles.heatText} numberOfLines={1}>{loc.local}</Text>
                    <Text style={styles.heatNumber}>{loc.qtd} pedidos</Text>
                  </View>
                )) : <Text style={styles.premiumDataText}>Você ainda não possui agendamentos suficientes para gerar o mapa.</Text>}
              </View>
            </View>
          )}
          <View style={styles.darkDivider} />
          <Pressable style={styles.premiumRow} onPress={() => router.push('/gerar-orcamento')}>
            <View style={[styles.premiumIconWrap, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}><Ionicons name="document-text" size={20} color="#10B981" /></View>
            <View style={styles.premiumTextWrap}><Text style={styles.premiumTitleText}>Emissão de Orçamentos</Text><Text style={styles.premiumSubText}>Gerar PDF com selo Maply</Text></View>
            <View style={styles.actionBtnDark}><Text style={styles.actionBtnDarkText}>Gerar</Text></View>
          </Pressable>
        </LinearGradient>

        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, marginTop: 32, marginBottom: 12 }}><Text style={[styles.sectionLabel, { marginTop: 0, marginBottom: 0, paddingHorizontal: 0 }]}>📈 Seu Desempenho</Text></View>
        <View style={styles.statsGridContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <View style={styles.statHeader}><View style={[styles.statIconWrap, { backgroundColor: 'rgba(0, 102, 255, 0.1)' }]}><Ionicons name="eye" size={16} color={HEADER_BLUE} /></View><Text style={styles.statTitle}>Visitas no Perfil</Text></View>
              <Text style={styles.statValue}>{visitas}</Text><Text style={styles.statTrendPos}>Acumulado</Text>
            </View>
            <View style={styles.statBox}>
              <View style={styles.statHeader}><View style={[styles.statIconWrap, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}><Ionicons name="cash" size={16} color="#10B981" /></View><Text style={styles.statTitle}>Receita Gerada</Text></View>
              <Text style={[styles.statValue, {fontSize: 16}]} numberOfLines={1}>{receita}</Text><Text style={styles.statTrendPos}>Serviços Concluídos</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <View style={styles.statHeader}><View style={[styles.statIconWrap, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}><Ionicons name="star" size={16} color={AMBER} /></View><Text style={styles.statTitle}>Avaliação</Text></View>
              <Text style={styles.statValue}>{avaliacaoMedia}</Text><Text style={styles.statTrendNeu}>{totalAvaliacoes} avaliações</Text>
            </View>
            <View style={styles.statBox}>
              <View style={styles.statHeader}><View style={[styles.statIconWrap, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}><Ionicons name="funnel" size={16} color="#8B5CF6" /></View><Text style={styles.statTitle}>Conversão</Text></View>
              <Text style={styles.statValue}>{taxaConversao}</Text><Text style={styles.statTrendNeu}>Visitas vs Pedidos</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>⭐ Gerenciar Avaliações</Text>
        <View style={styles.menuIsland}>
           <Pressable style={styles.menuRow} onPress={() => setModalAvaliacoesVisible(true)}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}><MaterialIcons name="reviews" size={20} color={AMBER} /></View>
            <View style={styles.menuTextWrap}><Text style={styles.menuLabel}>Minhas Avaliações</Text><Text style={styles.menuSub}>Visualize ou exclua comentários</Text></View>
            <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
          </Pressable>
        </View>

        <Text style={styles.sectionLabel}>📦 Pedidos e Agendamentos</Text>
        <View style={styles.menuIsland}>
          <Pressable style={styles.menuRow} onPress={() => router.push('/solicitacoes-orcamento')}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}><Ionicons name="receipt" size={20} color="#10B981" /></View>
            <View style={styles.menuTextWrap}><Text style={styles.menuLabel}>Solicitações de Orçamento</Text><Text style={styles.menuSub}>Pedidos da sua região</Text></View>
            {orcamentosPendentes > 0 && <View style={styles.redBadge}><Text style={styles.unreadText}>{orcamentosPendentes}</Text></View>}
            <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
          </Pressable>
          <View style={styles.rowDivider} />
          <Pressable style={styles.menuRow} onPress={() => router.push('/agendamentos-prestador')}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}><Ionicons name="calendar" size={20} color="#8B5CF6" /></View>
            <View style={styles.menuTextWrap}><Text style={styles.menuLabel}>Meus Agendamentos</Text><Text style={styles.menuSub}>Gerencie seus horários</Text></View>
            {agendamentosPendentes > 0 && <View style={styles.redBadge}><Text style={styles.unreadText}>{agendamentosPendentes}</Text></View>}
            <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
          </Pressable>
        </View>

        <Text style={styles.sectionLabel}>📅 Controle de Agenda</Text>
        <View style={styles.menuIsland}>
          <View style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}><Ionicons name="airplane" size={20} color={AMBER} /></View>
            <View style={styles.menuTextWrap}><Text style={styles.menuLabel}>Modo Férias</Text><Text style={styles.menuSub}>Oculta o seu perfil temporariamente</Text></View>
            <Switch value={feriasMode} onValueChange={setFeriasMode} trackColor={{ false: '#D1D5DB', true: AMBER }} thumbColor="#FFF" />
          </View>
          <View style={styles.rowDivider} />
          
          <View style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}><Ionicons name="lock-closed" size={20} color="#EF4444" /></View>
            <View style={styles.menuTextWrap}><Text style={styles.menuLabel}>Bloquear resto do dia</Text><Text style={styles.menuSub}>Não aceitar mais pedidos hoje</Text></View>
            <Switch value={bloquearHoje} onValueChange={setBloquearHoje} trackColor={{ false: '#D1D5DB', true: '#EF4444' }} thumbColor="#FFF" />
          </View>
          <View style={styles.rowDivider} />
          
          <Pressable style={styles.menuRow} onPress={() => setExpandHorarios(!expandHorarios)}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(0, 102, 255, 0.1)' }]}><Ionicons name="time" size={20} color={HEADER_BLUE} /></View>
            <View style={styles.menuTextWrap}><Text style={styles.menuLabel}>Dias de Atendimento</Text><Text style={styles.menuSub}>Toque para editar a sua rotina</Text></View>
            <MaterialIcons name={expandHorarios ? "expand-less" : "expand-more"} size={24} color="#9CA3AF" />
          </Pressable>

          {expandHorarios && (
            <View style={styles.expandedArea}>
              <Text style={styles.expandedTitle}>Dias de funcionamento</Text>
              <View style={styles.daysRow}>
                {DIAS_SEMANA.map((dia, idx) => (
                  <Pressable key={idx} style={[styles.dayCircle, diasAtivos[idx] ? styles.dayCircleActive : styles.dayCircleInactive]} onPress={() => toggleDia(idx)}>
                    <Text style={[styles.dayText, diasAtivos[idx] ? styles.dayTextActive : styles.dayTextInactive]}>{dia}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.timeInputRow}>
                <View style={styles.timeBlock}>
                  <Text style={styles.timeLabel}>Abertura</Text>
                  <TextInput style={styles.timeInput} value={abertura} onChangeText={handleAberturaChange} keyboardType="numbers-and-punctuation" placeholder="08:00" maxLength={5} />
                </View>
                <Text style={styles.timeDivisor}>até</Text>
                <View style={styles.timeBlock}>
                  <Text style={styles.timeLabel}>Fecho</Text>
                  <TextInput style={styles.timeInput} value={fecho} onChangeText={handleFechoChange} keyboardType="numbers-and-punctuation" placeholder="18:00" maxLength={5} />
                </View>
              </View>
            </View>
          )}
        </View>

        <Text style={styles.sectionLabel}>🛠️ Catálogo de Serviços</Text>
        <View style={styles.formContainer}>
          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Serviços Oferecidos</Text>
            
            {servicos.length === 0 ? (
              <View style={styles.emptyServiceContainer}>
                <Ionicons name="build-outline" size={32} color="#D1D5DB" />
                <Text style={styles.emptyServiceText}>Você ainda não adicionou nenhum serviço ao seu catálogo.</Text>
              </View>
            ) : (
              <View style={styles.serviceList}>
                {servicos.map((srv) => (
                  <View key={srv.id} style={styles.serviceItemCard}>
                    <View style={styles.serviceItemInfo}>
                      <Text style={styles.serviceItemName}>{srv.nome}</Text>
                      {(srv.preco || srv.detalhe) && (
                        <Text style={styles.serviceItemPrice}>
                          {srv.preco ? srv.preco : ''}{srv.preco && srv.detalhe ? ' • ' : ''}{srv.detalhe ? srv.detalhe : ''}
                        </Text>
                      )}
                    </View>
                    <Pressable onPress={() => removerServico(srv.id)} style={styles.serviceItemDelete} hitSlop={10}><Ionicons name="trash-outline" size={18} color="#EF4444" /></Pressable>
                  </View>
                ))}
              </View>
            )}

            {isAddingService ? (
              <View style={styles.inlineFormContainer}>
                <Text style={styles.inlineFormTitle}>Novo Serviço</Text>
                <TextInput style={styles.inlineInput} placeholder="Nome do Serviço *" value={novoServicoNome} onChangeText={setNovoServicoNome} />
                <TextInput style={styles.inlineInput} placeholder="Preço (Ex: R$ 50,00)" keyboardType="numeric" value={novoServicoPreco} onChangeText={handleServicoPrecoChange} />
                <TextInput style={styles.inlineInput} placeholder="Detalhes (Ex: Por Hora, A partir de)" value={novoServicoDetalhe} onChangeText={setNovoServicoDetalhe} />
                
                <View style={styles.inlineActionRow}>
                  <Pressable style={styles.inlineCancelBtn} onPress={() => setIsAddingService(false)}><Text style={styles.inlineCancelText}>Cancelar</Text></Pressable>
                  <Pressable style={styles.inlineConfirmBtn} onPress={adicionarServico}><Text style={styles.inlineConfirmText}>Adicionar</Text></Pressable>
                </View>
              </View>
            ) : (
              <Pressable style={styles.addServiceBtnDashed} onPress={() => setIsAddingService(true)}>
                <Ionicons name="add-circle-outline" size={20} color={HEADER_BLUE} /><Text style={styles.addMoreText}>Adicionar Novo Serviço</Text>
              </Pressable>
            )}
          </View>
        </View>

        <Text style={styles.sectionLabel}>📝 Configurações Básicas</Text>
        <View style={styles.formContainer}>
          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Tipo de Perfil</Text>
            <View style={styles.entitySelectionRow}>
              <Pressable style={[styles.entityCard, tipoEntidade === 'autonomo' && styles.entityCardActive]} onPress={() => setTipoEntidade('autonomo')}><Ionicons name="person-outline" size={22} color={tipoEntidade === 'autonomo' ? HEADER_BLUE : '#6B7280'} /><Text style={[styles.entityText, tipoEntidade === 'autonomo' && styles.entityTextActive]}>Autónomo</Text></Pressable>
              <Pressable style={[styles.entityCard, tipoEntidade === 'empresa' && styles.entityCardActive]} onPress={() => setTipoEntidade('empresa')}><Ionicons name="business-outline" size={22} color={tipoEntidade === 'empresa' ? HEADER_BLUE : '#6B7280'} /><Text style={[styles.entityText, tipoEntidade === 'empresa' && styles.entityTextActive]}>Empresa / Espaço</Text></Pressable>
            </View>
          </View>

          <View style={styles.immersiveInputRow}><View style={styles.inputIconWrap}><MaterialIcons name="business" size={20} color={HEADER_BLUE} /></View><View style={{ flex: 1 }}><Text style={styles.inputLabel}>Nome Comercial</Text><TextInput value={nomeNegocio} onChangeText={setNomeNegocio} style={styles.textInput} /></View></View>
          <Pressable style={styles.immersiveInputRow} onPress={() => setModalCategoriaVisible(true)}><View style={styles.inputIconWrap}><MaterialIcons name="category" size={20} color={HEADER_BLUE} /></View><View style={{ flex: 1 }}><Text style={styles.inputLabel}>Categoria Principal</Text><Text style={[styles.textInput, { marginTop: 4, paddingVertical: 4 }, !categoria && { color: '#9CA3AF' }]}>{categoria || "Selecione..."}</Text></View><MaterialIcons name="keyboard-arrow-down" size={24} color="#6B7280" /></Pressable>
          <View style={styles.immersiveInputRow}><View style={[styles.inputIconWrap, { backgroundColor: 'rgba(37, 211, 102, 0.1)' }]}><FontAwesome name="whatsapp" size={22} color="#25D366" /></View><View style={{ flex: 1 }}><Text style={styles.inputLabel}>WhatsApp Comercial</Text><TextInput value={whatsappProfissional} onChangeText={handleWhatsappChange} onFocus={handleWhatsappFocus} keyboardType="phone-pad" placeholder="+55 (11) 99999-9999" style={styles.textInput} /></View></View>

          <View style={[styles.premiumCardWrapper, { zIndex: 9999, overflow: 'visible' }]}>
            <Text style={styles.internalInputHeader}>Endereço ou Região</Text>
            <GooglePlacesAutocomplete
              ref={googlePlacesRef} placeholder={localizacao || "Digite o endereço..."} fetchDetails={true} enablePoweredByContainer={false}
              onPress={(data, details = null) => { if (details?.geometry?.location) { setLatitude(details.geometry.location.lat); setLongitude(details.geometry.location.lng); setLocalizacao(data.description); } }}
              query={{ key: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY, language: 'pt-BR', components: 'country:br' }}
              styles={{ container: { flex: 0 }, textInputContainer: styles.autocompleteContainer, textInput: styles.autocompleteInput, listView: styles.autocompleteListView }}
            />
          </View>

          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Onde realiza os Serviços?</Text>
            <View style={styles.chipsSelectionGrid}>
              <Pressable style={[styles.premiumSelectChip, atendLocal && styles.premiumSelectChipActive]} onPress={() => setAtendLocal(!atendLocal)}><MaterialIcons name="storefront" size={16} color={atendLocal ? '#FFF' : '#4B5563'} /><Text style={[styles.premiumSelectChipText, atendLocal && styles.premiumSelectChipTextActive]}>Atendo no meu espaço</Text></Pressable>
              <Pressable style={[styles.premiumSelectChip, atendDomicilio && styles.premiumSelectChipActive]} onPress={() => setAtendDomicilio(!atendDomicilio)}><MaterialIcons name="directions-car" size={16} color={atendDomicilio ? '#FFF' : '#4B5563'} /><Text style={[styles.premiumSelectChipText, atendDomicilio && styles.premiumSelectChipTextActive]}>Vou até ao cliente</Text></Pressable>
              <Pressable style={[styles.premiumSelectChip, atendOnline && styles.premiumSelectChipActive]} onPress={() => setAtendOnline(!atendOnline)}><MaterialIcons name="laptop-mac" size={16} color={atendOnline ? '#FFF' : '#4B5563'} /><Text style={[styles.premiumSelectChipText, atendOnline && styles.premiumSelectChipTextActive]}>Atendimento Online</Text></Pressable>
            </View>
          </View> 
          
          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Modelo Base de Cobrança</Text>
            <View style={styles.pricingPillsContainer}>
              <Pressable style={[styles.pricingPillCapsule, modeloPreco === 'fixo' && styles.pricingPillCapsuleActive]} onPress={() => setModeloPreco('fixo')}><Text style={[styles.pricingPillText, modeloPreco === 'fixo' && styles.pricingPillTextActive]}>Valores Fixos</Text></Pressable> 
              <Pressable style={[styles.pricingPillCapsule, modeloPreco === 'apartir' && styles.pricingPillCapsuleActive]} onPress={() => setModeloPreco('apartir')}><Text style={[styles.pricingPillText, modeloPreco === 'apartir' && styles.pricingPillTextActive]}>A partir de</Text></Pressable>
              <Pressable style={[styles.pricingPillCapsule, modeloPreco === 'orcamento' && styles.pricingPillCapsuleActive]} onPress={() => setModeloPreco('orcamento')}><Text style={[styles.pricingPillText, modeloPreco === 'orcamento' && styles.pricingPillTextActive]}>Sob Orçamento</Text></Pressable>
            </View>
          </View>

          {atendLocal && (
            <View style={styles.premiumCardWrapper}>
              <Text style={styles.internalInputHeader}>Infraestrutura e Comodidades</Text>
              <View style={styles.amenitiesControlGrid}>
                <Pressable style={[styles.amenityRowItem, comodidades.wifi && styles.amenityRowItemActive]} onPress={() => toggleComodidade('wifi')}><Ionicons name="wifi" size={18} color={comodidades.wifi ? HEADER_BLUE : '#9CA3AF'} /><Text style={styles.amenityLabelText}>Wi-Fi Gratuito</Text><View style={[styles.customCheckCircle, comodidades.wifi && styles.customCheckCircleActive]}>{comodidades.wifi && <MaterialIcons name="check" size={12} color="#FFF" />}</View></Pressable>
                <Pressable style={[styles.amenityRowItem, comodidades.arcondicionado && styles.amenityRowItemActive]} onPress={() => toggleComodidade('arcondicionado')}><Ionicons name="snow-outline" size={18} color={comodidades.arcondicionado ? HEADER_BLUE : '#9CA3AF'} /><Text style={styles.amenityLabelText}>Ar Condicionado</Text><View style={[styles.customCheckCircle, comodidades.arcondicionado && styles.customCheckCircleActive]}>{comodidades.arcondicionado && <MaterialIcons name="check" size={12} color="#FFF" />}</View></Pressable>
                <Pressable style={[styles.amenityRowItem, comodidades.estacionamento && styles.amenityRowItemActive]} onPress={() => toggleComodidade('estacionamento')}><FontAwesome5 name="parking" size={16} color={comodidades.estacionamento ? HEADER_BLUE : '#9CA3AF'} style={{marginRight: 2}} /><Text style={styles.amenityLabelText}>Estacionamento Próprio</Text><View style={[styles.customCheckCircle, comodidades.estacionamento && styles.customCheckCircleActive]}>{comodidades.estacionamento && <MaterialIcons name="check" size={12} color="#FFF" />}</View></Pressable>
                <Pressable style={[styles.amenityRowItem, comodidades.acessibilidade && styles.amenityRowItemActive]} onPress={() => toggleComodidade('acessibilidade')}><FontAwesome5 name="wheelchair" size={16} color={comodidades.acessibilidade ? HEADER_BLUE : '#9CA3AF'} style={{marginRight: 2}} /><Text style={styles.amenityLabelText}>Acessibilidade PNE</Text><View style={[styles.customCheckCircle, comodidades.acessibilidade && styles.customCheckCircleActive]}>{comodidades.acessibilidade && <MaterialIcons name="check" size={12} color="#FFF" />}</View></Pressable>
                <Pressable style={[styles.amenityRowItem, comodidades.petFriendly && styles.amenityRowItemActive]} onPress={() => toggleComodidade('petFriendly')}><Ionicons name="paw-outline" size={18} color={comodidades.petFriendly ? HEADER_BLUE : '#9CA3AF'} /><Text style={styles.amenityLabelText}>Espaço Pet Friendly</Text><View style={[styles.customCheckCircle, comodidades.petFriendly && styles.customCheckCircleActive]}>{comodidades.petFriendly && <MaterialIcons name="check" size={12} color="#FFF" />}</View></Pressable>
              </View>
            </View>
          )}

          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Formas de Pagamento</Text>
            <View style={styles.paymentControlGrid}>
              <Pressable style={[styles.paymentMethodCard, pagamentos.pix && styles.paymentMethodCardActive]} onPress={() => togglePagamento('pix')}><Ionicons name="flash" size={16} color={pagamentos.pix ? GREEN : '#6B7280'} /><Text style={styles.paymentCardText}>PIX</Text></Pressable>
              <Pressable style={[styles.paymentMethodCard, pagamentos.credito && styles.paymentMethodCardActive]} onPress={() => togglePagamento('credito')}><FontAwesome name="credit-card" size={14} color={pagamentos.credito ? HEADER_BLUE : '#6B7280'} /><Text style={styles.paymentCardText}>Crédito</Text></Pressable>
              <Pressable style={[styles.paymentMethodCard, pagamentos.debito && styles.paymentMethodCardActive]} onPress={() => togglePagamento('debito')}><FontAwesome name="credit-card-alt" size={14} color={pagamentos.debito ? HEADER_BLUE : '#6B7280'} /><Text style={styles.paymentCardText}>Débito</Text></Pressable>
              <Pressable style={[styles.paymentMethodCard, pagamentos.dinheiro && styles.paymentMethodCardActive]} onPress={() => togglePagamento('dinheiro')}><FontAwesome name="money" size={14} color={pagamentos.dinheiro ? AMBER : '#6B7280'} /><Text style={styles.paymentCardText}>Dinheiro</Text></Pressable>
            </View>
          </View>

          <View style={styles.premiumCardWrapper}>
            <Text style={styles.internalInputHeader}>Links e Redes Sociais</Text>
            <View style={styles.socialInputGroup}>
              <View style={styles.socialInlineField}>
                <View style={[styles.socialIconWrapPrefix, { backgroundColor: '#E1306C' }]}><FontAwesome name="instagram" size={18} color="#FFF" /></View>
                <Text style={styles.socialPrefixText}>@</Text>
                <TextInput value={instagram} onChangeText={setInstagram} style={styles.socialTextInputInner} placeholder="seu.perfil" placeholderTextColor="#9CA3AF" />
              </View>
              <View style={styles.socialInlineField}>
                <View style={[styles.socialIconWrapPrefix, { backgroundColor: HEADER_BLUE }]}><Ionicons name="globe-outline" size={18} color="#FFF" /></View>
                <TextInput value={website} onChangeText={setWebsite} style={[styles.socialTextInputInner, { paddingLeft: 12 }]} placeholder="www.seuwebsite.com" placeholderTextColor="#9CA3AF" />
              </View>
            </View>
          </View>

          <View style={styles.immersiveInputBlock}>
            <Text style={styles.inputLabel}>Biografia ou Descrição</Text>
            <TextInput value={biografia} onChangeText={setBiografia} style={styles.textArea} multiline maxLength={300} textAlignVertical="top" placeholder="Conte um pouco sobre a sua experiência..." />
          </View>
        </View>

        <Text style={styles.sectionLabel}>📸 Portfólio de Trabalhos</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.portfolioScroll}>
          {portfolio.map((img: string, index: number) => (
            <View key={index} style={styles.portfolioItemPortrait}><Image source={{ uri: img }} style={styles.portfolioImg} /></View>
          ))}
          <Pressable style={styles.addMoreBtnDashed} onPress={() => handleUploadImage('portfolio')}><Ionicons name="cloud-upload-outline" size={24} color={HEADER_BLUE} /><Text style={styles.addMoreText}>Adicionar</Text></Pressable>
        </ScrollView>

        <Pressable style={[styles.saveBtn, salvando && { opacity: 0.7 }]} onPress={handleSalvar} disabled={salvando}>
          {salvando ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>Guardar Todas as Alterações</Text>}
        </Pressable>
      </ScrollView>

      {/* MODAL DE CATEGORIAS */}
      <Modal visible={modalCategoriaVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlayCenter}>
          <View style={[styles.modalContent, { width: '90%', maxHeight: Dimensions.get('window').height * 0.7, borderRadius: 24, overflow: 'hidden' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Escolha uma Categoria</Text>
              <Pressable onPress={() => setModalCategoriaVisible(false)} hitSlop={10}><MaterialIcons name="close" size={24} color="#6B7280" /></Pressable>
            </View>
            <FlatList
              data={CATEGORIAS_APP} keyExtractor={(item) => item} showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <Pressable style={[styles.modalItem, categoria === item && styles.modalItemSelecionado]} onPress={() => { setCategoria(item); setModalCategoriaVisible(false); }}>
                  <Text style={[styles.modalItemText, categoria === item && styles.modalItemTextSelecionado]}>{item}</Text>
                  {categoria === item && <MaterialIcons name="check" size={20} color={HEADER_BLUE} />}
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* MODAL DE AVALIAÇÕES */}
      <Modal visible={modalAvaliacoesVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlayFull}>
          <View style={styles.modalContentFull}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Minhas Avaliações</Text>
              <Pressable onPress={() => setModalAvaliacoesVisible(false)} hitSlop={10}><MaterialIcons name="close" size={24} color="#6B7280" /></Pressable>
            </View>
            {minhasAvaliacoes.length === 0 ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <MaterialIcons name="star-border" size={48} color="#D1D5DB" />
                <Text style={{ fontFamily: fonts.body, color: '#9CA3AF', marginTop: 10 }}>Nenhuma avaliação recebida.</Text>
              </View>
            ) : (
              <FlatList
                data={minhasAvaliacoes}
                keyExtractor={(i) => i.id}
                contentContainerStyle={{ padding: 20, gap: 16 }}
                renderItem={({ item }) => (
                  <View style={styles.reviewCardItem}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: fonts.bodyBold, color: '#1A1A1A' }}>{item.client_name || 'Cliente'}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                           {Array.from({ length: item.rating || 5 }).map((_, i) => ( <MaterialIcons key={i} name="star" size={14} color={AMBER} /> ))}
                        </View>
                        <Text style={{ fontFamily: fonts.body, color: '#4B5563', marginTop: 8 }}>{item.comment}</Text>
                      </View>
                      <Pressable onPress={() => excluirAvaliacao(item.id)} style={{ padding: 8, backgroundColor: '#FEE2E2', borderRadius: 8 }}>
                        <Ionicons name="trash" size={18} color="#EF4444" />
                      </Pressable>
                    </View>
                  </View>
                )}
              />
            )}
          </View>
        </View>
      </Modal>

    </View>
  );
}

const ultraShadow = Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 12 }, default: { elevation: 3 } });

function createStyles(colors: any) {
  return StyleSheet.create({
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
    statusMainCard: { flexDirection: 'row', alignItems: 'center', ...ultraShadow, padding: 20, borderRadius: 24, borderWidth: 2, backgroundColor: '#FFF', marginHorizontal: 20, marginTop: 24 },
    statusOnline: { borderColor: '#34D399' },
    statusOffline: { borderColor: '#E5E7EB' },
    statusContent: { flex: 1, paddingRight: 12 },
    statusTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
    pulseDot: { width: 12, height: 12, borderRadius: 6 },
    statusTitle: { fontFamily: fonts.headline, fontSize: 16 },
    statusSub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: '#6B7280' },
    sectionLabel: { fontFamily: fonts.headline, fontSize: 13, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 32, marginBottom: 12, paddingHorizontal: 24 },
    premiumIsland: { borderRadius: 24, marginHorizontal: 20, overflow: 'hidden', elevation: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10 },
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
    actionBtnDark: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
    actionBtnDarkText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#FFF' },
    statsGridContainer: { paddingHorizontal: 20, gap: 12 },
    statsRow: { flexDirection: 'row', gap: 12 },
    statBox: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#F3F4F6', ...ultraShadow },
    statHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    statIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    statTitle: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 11, color: '#6B7280' },
    statValue: { fontFamily: fonts.headline, fontSize: 20, color: '#1A1A1A' },
    statTrendPos: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#10B981', marginTop: 4 },
    statTrendNeu: { fontFamily: fonts.body, fontSize: 10, color: '#9CA3AF', marginTop: 4 },
    menuIsland: { backgroundColor: '#FFFFFF', borderRadius: 24, marginHorizontal: 20, overflow: 'hidden', ...ultraShadow },
    menuRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 16 },
    menuIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    menuTextWrap: { flex: 1 },
    menuLabel: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
    menuSub: { fontFamily: fonts.body, fontSize: 11, color: '#6B7280', marginTop: 2 },
    rowDivider: { height: 1, backgroundColor: '#F3F4F6', marginLeft: 70 },
    redBadge: { backgroundColor: '#EF4444', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginRight: 4, minWidth: 24, alignItems: 'center', justifyContent: 'center' },
    unreadText: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#FFFFFF' },
    expandedArea: { backgroundColor: '#F8F9FE', padding: 20, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
    expandedTitle: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#6B7280', marginBottom: 12, textTransform: 'uppercase' },
    daysRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    dayCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', ...ultraShadow },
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
    premiumCardWrapper: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow },
    internalInputHeader: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 12, letterSpacing: 0.3 },
    
    emptyServiceContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 20, backgroundColor: '#F8F9FE', borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: '#D1D5DB' },
    emptyServiceText: { fontFamily: fonts.body, fontSize: 13, color: '#9CA3AF', textAlign: 'center', marginTop: 8, paddingHorizontal: 20 },
    serviceList: { gap: 8, marginBottom: 12 },
    serviceItemCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FE', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#E5E7EB' },
    serviceItemInfo: { flex: 1 },
    serviceItemName: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A' },
    serviceItemPrice: { fontFamily: fonts.body, fontSize: 13, color: '#10B981', marginTop: 2 },
    serviceItemDelete: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FEE2E2', borderRadius: 10 },
    addServiceBtnDashed: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(0, 102, 255, 0.05)', paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: HEADER_BLUE },
    inlineFormContainer: { backgroundColor: '#F8F9FE', padding: 16, borderRadius: 16, marginTop: 12, borderWidth: 1, borderColor: '#E5E7EB' },
    inlineFormTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A', marginBottom: 12 },
    inlineInput: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, padding: 12, fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A', marginBottom: 10 },
    inlineActionRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 4 },
    inlineCancelBtn: { paddingVertical: 10, paddingHorizontal: 16 },
    inlineCancelText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#6B7280' },
    inlineConfirmBtn: { backgroundColor: HEADER_BLUE, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
    inlineConfirmText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#FFF' },

    entitySelectionRow: { flexDirection: 'row', gap: 12 },
    entityCard: { flex: 1, backgroundColor: '#F8F9FE', borderRadius: 16, padding: 14, alignItems: 'center', gap: 8, borderWidth: 1.5, borderColor: '#E5E7EB' },
    entityCardActive: { backgroundColor: 'rgba(0, 102, 255, 0.05)', borderColor: HEADER_BLUE },
    entityText: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#6B7280', textAlign: 'center' },
    entityTextActive: { color: HEADER_BLUE },
    chipsSelectionGrid: { gap: 8 },
    premiumSelectChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F3F4F6', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
    premiumSelectChipActive: { backgroundColor: '#1A1A1A', borderColor: '#1A1A1A' },
    premiumSelectChipText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#4B5563' },
    premiumSelectChipTextActive: { color: '#FFF' },
    pricingPillsContainer: { flexDirection: 'row', backgroundColor: '#E5E7EB', borderRadius: 14, padding: 4 },
    pricingPillCapsule: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
    pricingPillCapsuleActive: { backgroundColor: '#FFFFFF', ...ultraShadow },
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
    paymentMethodCardActive: { backgroundColor: '#FFFFFF', borderColor: '#1A1A1A', ...ultraShadow },
    paymentCardText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#1A1A1A' },
    socialInputGroup: { gap: 12 },
    socialInlineField: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 16, height: 48, overflow: 'hidden' },
    socialIconWrapPrefix: { width: 44, height: '100%', alignItems: 'center', justifyContent: 'center' },
    socialPrefixText: { fontFamily: fonts.headline, fontSize: 15, color: '#6B7280', marginLeft: 12 },
    socialTextInputInner: { flex: 1, height: '100%', fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A', paddingRight: 16, paddingVertical: 0 },
    immersiveInputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow },
    inputIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0, 102, 255, 0.06)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    inputLabel: { fontFamily: fonts.body, fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase' },
    textInput: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 14, color: '#1A1A1A', marginTop: 2, padding: 0 },
    autocompleteContainer: { backgroundColor: 'transparent', borderTopWidth: 0, borderBottomWidth: 0, paddingHorizontal: 0 },
    autocompleteInput: { backgroundColor: '#F8F9FE', borderRadius: 12, paddingHorizontal: 15, height: 48, color: '#1A1A1A', fontFamily: fonts.bodyBold, borderWidth: 1, borderColor: '#E5E7EB', marginTop: 6 },
    autocompleteListView: { position: 'absolute', top: 62, left: 0, right: 0, backgroundColor: '#FFF', borderRadius: 12, elevation: 999, zIndex: 99999, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 },
    mapBtnAction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 102, 255, 0.05)', paddingVertical: 12, borderRadius: 12, marginTop: 15, borderWidth: 1, borderColor: 'rgba(0, 102, 255, 0.1)' },
    mapBtnActionText: { marginLeft: 8, color: HEADER_BLUE, fontFamily: fonts.bodyBold, fontSize: 13 },
    immersiveInputBlock: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', ...ultraShadow },
    textArea: { minHeight: 90, fontFamily: fonts.bodyBold, fontSize: 14, marginTop: 6, padding: 0 },
    portfolioScroll: { gap: 12, paddingHorizontal: 20, paddingBottom: 10 },
    portfolioItemPortrait: { width: 100, height: 140, borderRadius: 16, overflow: 'hidden', ...ultraShadow },
    portfolioImg: { width: '100%', height: '100%', objectFit: 'cover' },
    addMoreBtnDashed: { width: 100, height: 140, borderRadius: 16, borderStyle: 'dashed', borderWidth: 2, borderColor: HEADER_BLUE, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 102, 255, 0.02)', gap: 4 },
    addMoreText: { fontFamily: fonts.bodyBold, fontSize: 11, color: HEADER_BLUE },
    saveBtn: { backgroundColor: HEADER_BLUE, height: 56, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginHorizontal: 20, marginTop: 32, marginBottom: 20, ...ultraShadow },
    saveBtnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#FFFFFF' },
    modalOverlayCenter: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: '#FFF' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
    modalTitle: { fontFamily: fonts.headline, fontSize: 16, color: '#1A1A1A' },
    modalItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
    modalItemSelecionado: { backgroundColor: 'rgba(0, 102, 255, 0.05)' },
    modalItemText: { fontFamily: fonts.body, fontSize: 15, color: '#4B5563' },
    modalItemTextSelecionado: { fontFamily: fonts.bodyBold, color: HEADER_BLUE },

    // ESTILOS ADICIONADOS PARA O MODAL DE AVALIAÇÕES
    modalOverlayFull: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContentFull: { backgroundColor: '#FFF', height: '80%', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    reviewCardItem: { backgroundColor: '#F8F9FE', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB' }
  });
}