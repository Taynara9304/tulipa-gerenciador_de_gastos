import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { parseCurrencyInput } from '../utils/format';

export default function AddBillScreen({ navigation }) {
  const { activeHouse, categories, refreshHouseData } = useApp();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDay, setDueDay] = useState('10');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || null);
  const [busy, setBusy] = useState(false);

  const handleSave = async () => {
    const val = parseCurrencyInput(amount);
    if (!name.trim() || val <= 0 || !categoryId) {
      Alert.alert('Atenção', 'Preencha nome, valor e categoria da conta.');
      return;
    }
    setBusy(true);
    try {
      await api.createBill(activeHouse.id, {
        name: name.trim(),
        amount: val,
        dueDay: parseInt(dueDay, 10) || 10,
        categoryId,
        remind: true,
      });
      await refreshHouseData();
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova conta</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.label}>Nome da conta</Text>
        <TextInput style={styles.input} placeholder="Ex.: Conta de Luz" value={name} onChangeText={setName} />

        <Text style={styles.label}>Valor (R$)</Text>
        <TextInput style={styles.input} placeholder="0,00" keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />

        <Text style={styles.label}>Dia do vencimento</Text>
        <TextInput style={styles.input} placeholder="10" keyboardType="number-pad" value={dueDay} onChangeText={setDueDay} />

        <Text style={styles.label}>Categoria</Text>
        <View style={styles.chipsWrap}>
          {categories.map((cat) => {
            const active = categoryId === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setCategoryId(cat.id)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.btn} onPress={handleSave} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Cadastrar conta</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  label: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, fontSize: 15 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  footer: { padding: spacing.md, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  btn: { backgroundColor: colors.primary, padding: 15, borderRadius: radius.md, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
