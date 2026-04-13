import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useAppStore } from '../../store/useAppStore';

export default function ProfileScreen() {
  const theme = useAppStore((state) => state.theme);
  const activityLog = useAppStore((state) => state.activityLog);
  const clearLog = useAppStore((state) => state.clearLog);
  
  return (
    <ScrollView style={[styles.container, { backgroundColor: theme === 'dark' ? '#000' : '#fff' }]}>
      <Text style={[styles.title, { color: theme === 'dark' ? '#fff' : '#000' }]}>Profile & Settings</Text>
      
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme === 'dark' ? '#aaa' : '#666' }]}>App Appearance</Text>
        <View style={styles.row}>
          <Text style={{ color: theme === 'dark' ? '#fff' : '#000' }}>Theme: {theme}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: theme === 'dark' ? '#aaa' : '#666' }]}>Activity Log</Text>
          <TouchableOpacity onPress={clearLog}>
            <Text style={{ color: '#007AFF' }}>Clear</Text>
          </TouchableOpacity>
        </View>
        
        {activityLog.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme === 'dark' ? '#666' : '#999' }]}>No activity yet.</Text>
        ) : (
          activityLog.slice().reverse().map((entry) => (
            <View key={entry.id} style={[styles.logEntry, { borderLeftColor: entry.status === 'EXECUTED' ? '#4CAF50' : '#F44336' }]}>
              <View style={styles.rowBetween}>
                <Text style={[styles.logCommand, { color: theme === 'dark' ? '#fff' : '#000' }]}>{entry.command}</Text>
                <Text style={[styles.logStatus, { color: entry.status === 'EXECUTED' ? '#4CAF50' : '#F44336' }]}>{entry.status}</Text>
              </View>
              <Text style={[styles.logParams, { color: theme === 'dark' ? '#888' : '#555' }]}>
                {JSON.stringify(entry.params)}
              </Text>
              <Text style={styles.logTime}>{new Date(entry.timestamp).toLocaleTimeString()}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  row: {
    padding: 15,
    borderRadius: 8,
    backgroundColor: 'rgba(150, 150, 150, 0.1)',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  logEntry: {
    padding: 10,
    marginBottom: 10,
    borderLeftWidth: 3,
    backgroundColor: 'rgba(150, 150, 150, 0.05)',
  },
  logCommand: {
    fontWeight: 'bold',
  },
  logStatus: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  logParams: {
    fontSize: 12,
    marginTop: 4,
  },
  logTime: {
    fontSize: 10,
    color: '#888',
    marginTop: 4,
  },
  emptyText: {
    fontStyle: 'italic',
    marginTop: 10,
  },
});
