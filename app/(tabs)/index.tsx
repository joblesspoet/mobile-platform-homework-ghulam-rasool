import { StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../../store/useAppStore';

export default function HomeScreen() {
  const theme = useAppStore((state) => state.theme);
  
  return (
    <View style={[styles.container, { backgroundColor: theme === 'dark' ? '#000' : '#fff' }]}>
      <Text style={[styles.title, { color: theme === 'dark' ? '#fff' : '#000' }]}>Permission Agent</Text>
      <Text style={[styles.subtitle, { color: theme === 'dark' ? '#ccc' : '#666' }]}>
        Tap the AI button below to control the app using natural language.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
});
