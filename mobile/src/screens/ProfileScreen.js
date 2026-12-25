import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { useApp } from '../context/AppContext';

export default function ProfileScreen({ navigation }) {
  const { user, activeHouse, houses, switchHouse, logout } = useApp();

  const handleShareInvite = async () => {
    if (!activeHouse) return;
    await Share.share({
      message: `Entre na nossa casa "${activeHouse.name}" no Tulípa usando o código: ${activeHouse.inviteCode}`,
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: 40 }}>
        <Text style={styles.title}>Perfil</Text>

        <View style={[styles.card, shadow.sm]}>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.sub}>{user?.email}</Text>
        </View>

        {!activeHouse ? (
          <View style={[styles.card, shadow.sm, { alignItems: 'center', paddingVertical: 28 }]}>
            <Ionicons name="home-outline" size={48} color={colors.primary} />
            <Text style={[styles.name, { marginTop: 12 }]}>Você ainda não tem uma casa</Text>
            <Text style={[styles.sub, { textAlign: 'center', marginTop: 6 }]}>
              Crie uma casa para dividir contas ou entre usando o código de um amigo.
            </Text>
          </View>
        ) : (
          <View style={[styles.card, shadow.sm]}>
            <Text style={styles.sectionLabel}>Casa ativa</Text>
            <Text style={styles.name}>{activeHouse.name}</Text>
            <Text style={styles.sub}>Código de convite: <Text style={{ fontWeight: '800', color: colors.primary }}>{activeHouse.inviteCode}</Text></Text>
            <TouchableOpacity style={styles.inviteBtn} onPress={handleShareInvite}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>+ Convidar moradores</Text>
            </TouchableOpacity>
          </View>
        )}

        {houses.length > 1 && (
          <View style={[styles.card, shadow.sm]}>
            <Text style={styles.sectionLabel}>Trocar de casa</Text>
            {houses.map((h) => (
              <TouchableOpacity key={h.id} style={styles.houseSwitch} onPress={() => switchHouse(h.id)}>
                <Text style={{ fontWeight: h.id === activeHouse?.id ? '800' : '500', color: colors.text }}>
                  {h.name}
                </Text>
                {h.id === activeHouse?.id && <Ionicons name="checkmark-circle" size={20} color={colors.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('CreateHouseStep1')}>
          <Ionicons name="add-circle-outline" size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>Criar nova casa</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('JoinHouse')}>
          <Ionicons name="key-outline" size={20} color={colors.primary} />
          <Text style={styles.secondaryBtnText}>Entrar com código de convite</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 15 }}>Sair da conta</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 16 },
  sectionLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '700', textTransform: 'uppercase', marginBottom: 6 },
  card: { backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md, marginBottom: 12 },
  name: { fontSize: 18, fontWeight: '700', color: colors.text },
  sub: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  inviteBtn: { marginTop: 12, backgroundColor: colors.primaryLight, padding: 10, borderRadius: radius.md, alignItems: 'center' },
  houseSwitch: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  primaryBtn: { flexDirection: 'row', gap: 8, backgroundColor: colors.primary, padding: 14, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryBtn: { flexDirection: 'row', gap: 8, backgroundColor: colors.primaryLight, padding: 14, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  secondaryBtnText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  logoutBtn: { padding: 16, alignItems: 'center', marginTop: 12 },
});
