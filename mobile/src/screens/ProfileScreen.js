import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { useApp } from '../context/AppContext';

export default function ProfileScreen({ navigation }) {
  const { user, activeHouse, logout } = useApp();

  const handleShareInvite = async () => {
    await Share.share({
      message: `Entre na nossa casa "${activeHouse?.name}" no Tulípa usando o código: ${activeHouse?.inviteCode}`,
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={{ padding: spacing.md }}>
        <Text style={styles.title}>Perfil</Text>
        <View style={[styles.card, shadow.sm]}>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.sub}>{user?.email}</Text>
        </View>

        <View style={[styles.card, shadow.sm]}>
          <Text style={styles.name}>{activeHouse?.name}</Text>
          <Text style={styles.sub}>Código de convite: {activeHouse?.inviteCode}</Text>
          <TouchableOpacity style={styles.inviteBtn} onPress={handleShareInvite}>
            <Text style={{ color: colors.primary, fontWeight: '700' }}>+ Convidar moradores</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.newHouseBtn} onPress={() => navigation.navigate('CreateHouseStep1')}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Criar nova casa</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={{ color: colors.danger, fontWeight: '700' }}>Sair da conta</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 16 },
  card: { backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md, marginBottom: 12 },
  name: { fontSize: 18, fontWeight: '700', color: colors.text },
  sub: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  inviteBtn: { marginTop: 12, backgroundColor: colors.primaryLight, padding: 10, borderRadius: radius.md, alignItems: 'center' },
  newHouseBtn: { backgroundColor: colors.primary, padding: 14, borderRadius: radius.md, alignItems: 'center', marginTop: 8 },
  logoutBtn: { padding: 14, alignItems: 'center', marginTop: 12 },
});
