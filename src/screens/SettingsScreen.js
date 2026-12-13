import { View, Text, Switch, StyleSheet } from 'react-native';
import { useExpenses } from '../context/ExpensesContext';

export default function SettingsScreen() {
  const { settings, updateSettings } = useExpenses();
  const isDark = settings.darkMode;

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Text style={[styles.title, isDark && styles.textDark]}>Ajustes</Text>
      <Text style={[styles.subtitle, isDark && styles.subtextDark]}>
        Preferencias de la aplicación
      </Text>

      <View style={[styles.card, isDark && styles.cardDark]}>
        <View style={styles.row}>
          <View style={styles.rowInfo}>
            <Text style={[styles.label, isDark && styles.textDark]}>
              Notificaciones
            </Text>
            <Text style={[styles.description, isDark && styles.subtextDark]}>
              Recordatorios diarios para registrar gastos
            </Text>
          </View>
          <Switch
            value={settings.notifications}
            onValueChange={(value) => updateSettings({ notifications: value })}
            trackColor={{ false: '#cbd5e1', true: '#86efac' }}
            thumbColor={settings.notifications ? '#2ecc71' : '#f8fafc'}
          />
        </View>

        <View style={[styles.divider, isDark && styles.dividerDark]} />

        <View style={styles.row}>
          <View style={styles.rowInfo}>
            <Text style={[styles.label, isDark && styles.textDark]}>
              Modo oscuro
            </Text>
            <Text style={[styles.description, isDark && styles.subtextDark]}>
              Adaptar la interfaz a colores oscuros
            </Text>
          </View>
          <Switch
            value={settings.darkMode}
            onValueChange={(value) => updateSettings({ darkMode: value })}
            trackColor={{ false: '#cbd5e1', true: '#86efac' }}
            thumbColor={settings.darkMode ? '#2ecc71' : '#f8fafc'}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fffefe',
  },
  containerDark: {
    backgroundColor: '#0f172a',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  cardDark: {
    backgroundColor: '#1e293b',
    borderColor: '#334155',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  rowInfo: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 2,
  },
  description: {
    fontSize: 13,
    color: '#64748b',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 10,
  },
  dividerDark: {
    backgroundColor: '#334155',
  },
  textDark: {
    color: '#f8fafc',
  },
  subtextDark: {
    color: '#94a3b8',
  },
});