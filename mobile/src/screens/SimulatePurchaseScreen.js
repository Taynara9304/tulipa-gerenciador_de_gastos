import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { formatCurrency } from '../utils/format';

export default function SimulatePurchaseScreen({ navigation }) {
  const { activeHouse, simulationItems, refreshHouseData } = useApp();

  const toggleItem = async (item) => {
    await api.updateSimulationItem(activeHouse.id, item.id, { checked: !item.checked });
    await refreshHouseData();
  };

  const totalList = simulationItems.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const totalChecked = simulationItems
    .filter((i) => i.checked)
    .reduce((s, i) => s + i.quantity * i.unitPrice, 0);

  const handleFinish = async () => {
    const selected = simulationItems.filter((i) => i.checked);
    if (selected.length === 0) {
      Alert.alert('Atenção', 'Marque ao menos um item como comprado.');
      return;
    }
    await api.createPurchase(activeHouse.id, {
      store: 'Compra simulada',
      total: totalChecked,
      source: 'simulacao',
      items: selected.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    });
    await refreshHouseData();
    Alert.alert('Sucesso', 'Compra registrada no histórico da casa!');
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Simular compra</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddSimulationItem')}>
          <Ionicons name="add-circle" size={28} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.topCard}>
        <Text style={styles.topLabel}>Previsão da lista</Text>
        <Text style={styles.topVal}>{formatCurrency(totalList)}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {simulationItems.length === 0 ? (
          <Text style={styles.empty}>Sua lista está vazia. Toque no + acima para adicionar itens!</Text>
        ) : (
          simulationItems.map((item) => (
            <TouchableOpacity key={item.id} style={[styles.card, shadow.sm]} onPress={() => toggleItem(item)}>
              <Ionicons
                name={item.checked ? 'checkbox' : 'square-outline'}
                size={24}
                color={item.checked ? colors.secondary : colors.textMuted}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.itemName}>{item.product?.name}</Text>
                <Text style={styles.itemSub}>
                  {item.quantity}x • {item.product?.category?.name}
                </Text>
              </View>
              <Text style={styles.itemVal}>{formatCurrency(item.quantity * item.unitPrice)}</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerRow}>
          <Text style={{ fontWeight: '600', color: colors.textSecondary }}>Total comprado:</Text>
          <Text style={{ fontWeight: '800', fontSize: 18, color: colors.primary }}>{formatCurrency(totalChecked)}</Text>
        </View>
        <TouchableOpacity style={styles.btn} onPress={handleFinish}>
          <Text style={styles.btnText}>Finalizar simulação</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  topCard: { marginHorizontal: spacing.md, backgroundColor: colors.primaryLight, padding: spacing.md, borderRadius: radius.md, alignItems: 'center' },
  topLabel: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  topVal: { color: colors.primary, fontWeight: '800', fontSize: 24, marginTop: 2 },
  scroll: { padding: spacing.md },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md, marginBottom: 10 },
  itemName: { fontSize: 15, fontWeight: '700', color: colors.text },
  itemSub: { fontSize: 12, color: colors.textSecondary },
  itemVal: { fontSize: 15, fontWeight: '800', color: colors.text },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 32 },
  footer: { padding: spacing.md, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  btn: { backgroundColor: colors.primary, padding: 15, borderRadius: radius.md, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
