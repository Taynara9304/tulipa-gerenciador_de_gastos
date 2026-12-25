import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';

export default function HomeScreen({ navigation }) {
  const { user, activeHouse, bills, purchases } = useApp();
  const totalSpent =
    bills.filter((b) => b.status === 'Pago').reduce((s, b) => s + b.amount, 0) +
    purchases.reduce((s, p) => s + p.total, 0);
  const billsToPay = bills.filter((b) => b.status !== 'Pago').reduce((s, b) => s + b.amount, 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Olá, {user?.name?.split(' ')[0]}!</Text>
            <Text style={styles.sub}>{activeHouse?.name}</Text>
          </View>
          <TouchableOpacity style={styles.qrBtn} onPress={() => navigation.navigate('QRCodeScanner')}>
            <Ionicons name="qr-code-outline" size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.row}>
          <View style={[styles.kpi, { backgroundColor: colors.primary }]}>
            <Text style={styles.kpiLabelLight}>Total gasto no mês</Text>
            <Text style={styles.kpiValLight}>{formatCurrency(totalSpent)}</Text>
          </View>
          <View style={[styles.kpi, { backgroundColor: colors.surface }, shadow.sm]}>
            <Text style={styles.kpiLabel}>Contas a pagar</Text>
            <Text style={[styles.kpiVal, { color: colors.danger }]}>{formatCurrency(billsToPay)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.banner, shadow.sm]}
          onPress={() => navigation.navigate('SimulatePurchase')}
        >
          <Ionicons name="cart" size={24} color={colors.secondary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>Simular compra</Text>
            <Text style={styles.bannerSub}>Monte sua lista de compras da casa</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Últimas compras</Text>
        {purchases.length === 0 ? (
          <Text style={styles.empty}>Nenhuma compra registrada ainda. Escaneie uma nota fiscal!</Text>
        ) : (
          purchases.slice(0, 5).map((p) => (
            <View key={p.id} style={[styles.card, shadow.sm]}>
              <View>
                <Text style={styles.cardTitle}>{p.store}</Text>
                <Text style={styles.cardSub}>{p.items?.length || 0} itens</Text>
              </View>
              <Text style={styles.cardVal}>{formatCurrency(p.total)}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.md, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  greeting: { fontSize: 26, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.textSecondary },
  qrBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  row: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  kpi: { flex: 1, padding: spacing.md, borderRadius: radius.lg },
  kpiLabelLight: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  kpiValLight: { color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 4 },
  kpiLabel: { color: colors.textSecondary, fontSize: 13 },
  kpiVal: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, marginBottom: 20 },
  bannerTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  bannerSub: { fontSize: 13, color: colors.textSecondary },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 10 },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md, marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  cardSub: { fontSize: 13, color: colors.textSecondary },
  cardVal: { fontSize: 16, fontWeight: '800', color: colors.text },
  empty: { color: colors.textMuted, fontSize: 14, textAlign: 'center', marginTop: 12 },
});
