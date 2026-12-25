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
import { parseCurrencyInput, formatCurrency } from '../utils/format';

export default function AddSimulationItemScreen({ navigation }) {
  const { activeHouse, categories, products, refreshHouseData } = useApp();
  const [mode, setMode] = useState('new'); // 'new' ou 'existing'
  const [name, setName] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(categories[0]?.id || null);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateNew = async () => {
    if (!name.trim()) {
      Alert.alert('Atenção', 'Digite o nome do item.');
      return;
    }
    if (!selectedCategoryId) {
      Alert.alert('Atenção', 'Selecione uma categoria.');
      return;
    }
    setSubmitting(true);
    try {
      await api.addSimulationItem(activeHouse.id, {
        name: name.trim(),
        unitPrice: parseCurrencyInput(unitPrice),
        categoryId: selectedCategoryId,
        quantity: 1,
      });
      await refreshHouseData();
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectExisting = async (product) => {
    setSubmitting(true);
    try {
      await api.addSimulationItem(activeHouse.id, {
        productId: product.id,
        unitPrice: product.lastUnitPrice || 0,
        quantity: 1,
      });
      await refreshHouseData();
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Adicionar item</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, mode === 'new' && styles.tabActive]}
          onPress={() => setMode('new')}
        >
          <Text style={[styles.tabText, mode === 'new' && styles.tabTextActive]}>
            Cadastrar novo
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, mode === 'existing' && styles.tabActive]}
          onPress={() => setMode('existing')}
        >
          <Text style={[styles.tabText, mode === 'existing' && styles.tabTextActive]}>
            Já cadastrados ({products.length})
          </Text>
        </TouchableOpacity>
      </View>

      {mode === 'new' ? (
        <>
          <ScrollView contentContainerStyle={styles.scroll}>
            <Text style={styles.label}>Nome do item</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Pão de forma Gisele..."
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Preço (un) (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="R$ 0,00"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              value={unitPrice}
              onChangeText={setUnitPrice}
            />

            <Text style={styles.label}>Categoria</Text>
            <Text style={styles.subLabel}>Selecionar categoria</Text>
            <View style={styles.chipsWrap}>
              {categories.map((cat) => {
                const active = selectedCategoryId === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setSelectedCategoryId(cat.id)}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleCreateNew}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Cadastrar item</Text>
              )}
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {products.length === 0 ? (
            <Text style={styles.empty}>
              Sua casa ainda não tem itens cadastrados. Leia uma nota ou cadastre manualmente!
            </Text>
          ) : (
            products.map((prod) => (
              <TouchableOpacity
                key={prod.id}
                style={styles.productRow}
                onPress={() => handleSelectExisting(prod)}
              >
                <View>
                  <Text style={styles.productName}>{prod.name}</Text>
                  <Text style={styles.productCat}>{prod.category?.name}</Text>
                </View>
                <Text style={styles.productPrice}>{formatCurrency(prod.lastUnitPrice)}</Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    backgroundColor: colors.border,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: 8,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.sm },
  tabActive: { backgroundColor: colors.surface },
  tabText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  tabTextActive: { color: colors.primary, fontWeight: '700' },
  scroll: { padding: spacing.md, paddingBottom: 32 },
  label: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 14, marginBottom: 6 },
  subLabel: { fontSize: 12, color: colors.textSecondary, marginBottom: 8 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.text,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  footer: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  submitBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 15,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: 8,
  },
  productName: { fontSize: 15, fontWeight: '700', color: colors.text },
  productCat: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  productPrice: { fontSize: 15, fontWeight: '700', color: colors.primary },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 40, fontSize: 14 },
});
