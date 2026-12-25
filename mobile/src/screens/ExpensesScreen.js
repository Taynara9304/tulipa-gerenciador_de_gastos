import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';

export default function ExpensesScreen() {
  const { bills, purchases } = useApp();
  const totalBillsPaid = bills.filter((b) => b.status === 'Pago').reduce((s, b) => s + b.amount, 0);
  const totalPurchases = purchases.reduce((s, p) => s + p.total, 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.title}>Gastos</Text>
        <View style={[styles.card, shadow.sm]}>
          <Text style={styles.label}>Contas pagas</Text>
          <Text style={styles.val}>{formatCurrency(totalBillsPaid)}</Text>
        </View>
        <View style={[styles.card, shadow.sm]}>
          <Text style={styles.label}>Compras ({purchases.length})</Text>
          <Text style={styles.val}>{formatCurrency(totalPurchases)}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 16 },
  card: { backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md, marginBottom: 12 },
  label: { color: colors.textSecondary, fontSize: 13 },
  val: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 4 },
});
