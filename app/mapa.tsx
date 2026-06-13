import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Alert, Dimensions, ActivityIndicator, DeviceEventEmitter } from 'react-native';
import MapView, { Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '../constants/theme';

const HEADER_BLUE = '#0066FF';
const { width, height } = Dimensions.get('window');

export default function Mapa() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  
  const [region, setRegion] = useState<Region>({
    latitude: -16.686891, 
    longitude: -49.264790,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  
  const [endereco, setEndereco] = useState('Procurando endereço...');
  const [cidadeIsolada, setCidadeIsolada] = useState('Goiânia, GO');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Aviso', 'Permissão de localização negada. Mostrando o mapa padrão.');
        setIsLoading(false);
        return;
      }

      try {
        let location = await Location.getCurrentPositionAsync({});
        const newRegion = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        };
        setRegion(newRegion);
        mapRef.current?.animateToRegion(newRegion, 1000);
        await getAddressFromCoords(newRegion.latitude, newRegion.longitude);
      } catch (error) {
        console.log("Erro GPS: ", error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const getAddressFromCoords = async (lat: number, lng: number) => {
    try {
      let geocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        const formatado = `${place.street || place.name || 'Endereço desconhecido'}${place.district ? `, ${place.district}` : ''} - ${place.city || place.subregion || ''}, ${place.region || ''}`;
        setEndereco(formatado);

        const cidade = place.city || place.subregion || 'Sua localização';
        const estado = place.region || '';
        setCidadeIsolada(`${cidade}${estado ? `, ${estado}` : ''}`);
      } else {
        setEndereco('Endereço não encontrado');
      }
    } catch (e) {
      setEndereco('Erro ao buscar endereço');
    }
  };

  const onRegionChangeComplete = async (newRegion: Region) => {
    setIsDragging(false);
    setRegion(newRegion);
    await getAddressFromCoords(newRegion.latitude, newRegion.longitude);
  };

  // 🚀 MÁGICA AQUI: O Rádio Transmissor envia o sinal e volta rapidamente!
  const handleConfirmar = () => {
    DeviceEventEmitter.emit('updateLocation', {
      lat: region.latitude,
      lng: region.longitude,
      endereco: endereco,
      cidade: cidadeIsolada
    });
    router.back();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <Pressable style={[styles.backBtn, { top: insets.top + 10 }]} onPress={() => router.back()}>
        <MaterialIcons name="arrow-back" size={24} color="#1A1A1A" />
      </Pressable>

      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={region}
        showsUserLocation={true}
        onRegionChange={() => setIsDragging(true)}
        onRegionChangeComplete={onRegionChangeComplete}
      />

      <View style={styles.centerMarkerContainer} pointerEvents="none">
        <View style={[styles.markerPulse, isDragging && styles.markerPulseDragging]} />
        <MaterialIcons name="location-pin" size={48} color={HEADER_BLUE} style={{ marginTop: -24 }} />
      </View>

      <View style={[styles.bottomPanel, { paddingBottom: insets.bottom || 20 }]}>
        <View style={styles.addressBox}>
          {isLoading ? (
            <ActivityIndicator size="small" color={HEADER_BLUE} style={{ alignSelf: 'flex-start', marginVertical: 8 }} />
          ) : (
            <>
              <Text style={styles.panelLabel}>Local Selecionado</Text>
              <Text style={styles.addressText} numberOfLines={2}>{endereco}</Text>
            </>
          )}
        </View>

        <Pressable 
          style={[styles.confirmBtn, (isDragging || isLoading) && styles.confirmBtnDisabled]} 
          onPress={handleConfirmar}
          disabled={isDragging || isLoading}
        >
          <Text style={styles.confirmBtnText}>
            {isDragging ? 'Movendo mapa...' : 'Confirmar Localização'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  map: { width: width, height: height },
  backBtn: { position: 'absolute', left: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', zIndex: 10, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  centerMarkerContainer: { position: 'absolute', top: '50%', left: '50%', marginLeft: -24, marginTop: -48, alignItems: 'center', justifyContent: 'center' },
  markerPulse: { position: 'absolute', top: 38, width: 16, height: 16, borderRadius: 8, backgroundColor: 'rgba(0, 102, 255, 0.3)' },
  markerPulseDragging: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0, 102, 255, 0.15)' },
  bottomPanel: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, elevation: 15, shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 10 },
  addressBox: { backgroundColor: '#F3F4F6', padding: 16, borderRadius: 12, marginBottom: 16 },
  panelLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  addressText: { fontFamily: fonts.headline, fontSize: 15, color: '#1A1A1A', lineHeight: 22 },
  confirmBtn: { backgroundColor: HEADER_BLUE, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  confirmBtnDisabled: { backgroundColor: '#9CA3AF' },
  confirmBtnText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#FFF' },
});