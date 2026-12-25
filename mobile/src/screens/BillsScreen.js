import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { formatCurrency } from '../utils/format';

export default function BillsScreen({ navigation }) {
  const { activeHouse, bills, refreshHouseData } = useApp();

  const toggleStatus = async (bill) => {
    const next = bill.status === 'Pago' ? 'Pendente' : 'Pago';
    await api.updateBill(activeHouse.id, bill.id, { status: next });
    await refreshHouseData();
  };

  const handleAddPress = () => {
    if (!activeHouse) {
      Alert.alert('Crie ou entre em uma casa', 'Vá em Perfil para criar uma casa ou entrar com um código.');
      return;
    }
    navigation.navigate('AddBill');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Contas</Text>
        <TouchableOpacity style={styles.addBtn} onPress={handleAddPress}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={bills}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 40 }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {activeHouse
              ? 'Nenhuma conta cadastrada nesta casa. Toque no botão + acima para adicionar!'
              : 'Você ainda não está em uma casa. Acesse o Perfil para criar ou entrar em uma.'}
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.card, shadow.sm]} onPress={() => toggleStatus(item)}>
            <View>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.sub}>
                {item.category?.name} • Vence dia {item.dueDay} • {item.status}
              </Text>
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.md, paddingTop: 10 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  addBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md, marginBottom: 10 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  sub: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  val: { fontSize: 16, fontWeight: '800', color: colors.text },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 40, paddingHorizontal: 20 },
});
