import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { formatCurrency } from '../utils/format';

export default function BillsScreen() {
  const { activeHouse, bills, refreshHouseData } = useApp();

  const toggleStatus = async (bill) => {
    const next = bill.status === 'Pago' ? 'Pendente' : 'Pago';
    await api.updateBill(activeHouse.id, bill.id, { status: next });
    await refreshHouseData();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Contas</Text>
      <FlatList
        data={bills}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md }}
        ListEmptyComponent={<Text style={styles.empty}>Nenhuma conta cadastrada nesta casa.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.card, shadow.sm]} onPress={() => toggleStatus(item)}>
            <View>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.sub}>{item.category?.name} • {item.status}</Text>
            </View>
            <Text style={styles.val}>{formatCurrency(item.amount)}</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, paddingHorizontal: spacing.md, paddingTop: 10 },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md, marginBottom: 10 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  sub: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  val: { fontSize: 16, fontWeight: '800', color: colors.text },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 40 },
});
