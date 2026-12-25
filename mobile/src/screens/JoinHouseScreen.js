import React, { useState } from 'react';
import { Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme/theme';
import { useApp } from '../context/AppContext';

export default function JoinHouseScreen({ navigation }) {
  const { joinHouse } = useApp();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const handleJoin = async () => {
    if (!code.trim()) {
      Alert.alert('Atenção', 'Digite o código de convite da casa.');
      return;
    }
    setBusy(true);
    try {
      const house = await joinHouse(code.trim().toUpperCase());
      Alert.alert('Bem-vindo!', `Você entrou na casa "${house.name}"!`);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 20 }}>
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>
      <Text style={styles.title}>Entrar em uma casa</Text>
      <Text style={styles.subtitle}>
        Peça o código de convite para o administrador da casa e digite abaixo:
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: A1B2C3"
        autoCapitalize="characters"
        value={code}
        onChangeText={setCode}
      />
      <TouchableOpacity style={styles.btn} onPress={handleJoin} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Entrar na casa</Text>}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 6, marginBottom: 24 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    fontSize: 18,
    textAlign: 'center',
    letterSpacing: 3,
    fontWeight: '700',
    marginBottom: 16,
  },
  btn: { backgroundColor: colors.primary, padding: 15, borderRadius: radius.md, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
