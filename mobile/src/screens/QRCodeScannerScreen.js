import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export default function QRCodeScannerScreen({ navigation }) {
  const { activeHouse, refreshHouseData } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);

  const handleScan = async ({ data }) => {
    if (busy) return;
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
      {!permission?.granted ? (
        <View style={styles.center}>
          <Text style={{ color: '#fff', textAlign: 'center', marginBottom: 16 }}>
            Permita o acesso à câmera para ler o QR Code real da nota fiscal.
          </Text>
          <TouchableOpacity style={styles.btn} onPress={requestPermission}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Permitir câmera</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <CameraView
            style={StyleSheet.absoluteFillObject}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={busy ? undefined : handleScan}
          />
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md },
  title: { color: '#fff', fontSize: 17, fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  btn: { backgroundColor: colors.primary, paddingVertical: 12, paddingHorizontal: 20, borderRadius: radius.md },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', alignItems: 'center' },
});
