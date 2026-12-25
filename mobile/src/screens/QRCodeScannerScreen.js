import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export default function QRCodeScannerScreen({ navigation }) {
  const { activeHouse, refreshHouseData } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const isFocused = useIsFocused();
  const [busy, setBusy] = useState(false);
  const scannedRef = useRef(false);

  const handleScan = async ({ data }) => {
    if (busy || scannedRef.current) return;
    if (!activeHouse) {
      Alert.alert('Crie ou entre em uma casa', 'Vá em Perfil para criar uma casa antes de ler notas.');
      return;
    }
    scannedRef.current = true;
    setBusy(true);
    try {
      const parsed = await api.parseReceipt(activeHouse.id, data);
      await api.createPurchase(activeHouse.id, {
        store: parsed.store,
        total: parsed.total,
        qrCodeUrl: data,
        source: 'qrcode',
        items: parsed.items,
      });
      await refreshHouseData();
      Alert.alert('Nota registrada!', `${parsed.items.length} itens adicionados com nomes padronizados.`);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro na leitura', e.message);
      scannedRef.current = false;
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Leitor de QR Code (NFC-e)</Text>
        <View style={{ width: 26 }} />
      </View>

      {!permission ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      ) : !permission.granted ? (
        <View style={styles.center}>
          <Ionicons name="camera-outline" size={56} color="#fff" style={{ marginBottom: 16 }} />
          <Text style={{ color: '#fff', textAlign: 'center', marginBottom: 16 }}>
            Precisamos de permissão para acessar a câmera e ler o QR Code da sua nota fiscal.
          </Text>
          <TouchableOpacity style={styles.btn} onPress={requestPermission}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Permitir câmera</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.cameraContainer}>
          {isFocused && (
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={busy ? undefined : handleScan}
            />
          )}
          <View style={styles.overlay} pointerEvents="none">
            <View style={styles.frame} />
            <Text style={styles.hint}>Aponte para o QR Code da nota fiscal</Text>
          </View>
          {busy && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={{ color: '#fff', marginTop: 10 }}>Lendo e padronizando nota fiscal...</Text>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, zIndex: 10 },
  title: { color: '#fff', fontSize: 17, fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  btn: { backgroundColor: colors.primary, paddingVertical: 12, paddingHorizontal: 20, borderRadius: radius.md },
  cameraContainer: { flex: 1, position: 'relative' },
  camera: { flex: 1, width: '100%', height: '100%' },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  frame: { width: 240, height: 240, borderWidth: 3, borderColor: colors.secondary, borderRadius: 20 },
  hint: { color: '#fff', marginTop: 16, fontSize: 14, fontWeight: '600', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12 },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
});
