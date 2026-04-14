import { StyleSheet, Text, View, FlatList } from 'react-native';
import { useGlobalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';

const MOCK_DATA = [
  { id: '1', title: 'New Arrival: Agent Protocol', type: 'newest' },
  { id: '2', title: 'Popular: Command Pipeline', type: 'popular' },
  { id: '3', title: 'New Arrival: Native Bridge', type: 'newest' },
  { id: '4', title: 'Popular: Secure Audit', type: 'popular' },
  { id: '5', title: 'Classic: Navigation Stack', type: 'classic' },
];

export default function ExploreScreen() {
  const theme = useAppStore((state) => state.theme);
  const filter = useAppStore((state) => state.exploreFilter);
  const setExploreFilter = useAppStore((state) => state.setExploreFilter);
  const params = useGlobalSearchParams<{ filter?: string }>();

  useEffect(() => {
    if (params.filter) {
      if (params.filter === 'all' || params.filter === 'newest' || params.filter === 'popular') {
        setExploreFilter(params.filter);
      }
    }
  }, [params.filter]);
  
  const filteredData = filter === 'all' 
    ? MOCK_DATA 
    : MOCK_DATA.filter(item => item.type === filter);

  return (
    <View style={[styles.container, { backgroundColor: theme === 'dark' ? '#000' : '#fff' }]}>
      <Text style={[styles.title, { color: theme === 'dark' ? '#fff' : '#000' }]}>Explore</Text>
      <Text style={[styles.subtitle, { color: theme === 'dark' ? '#aaa' : '#666' }]}>
        Filter: <Text style={{ fontWeight: 'bold' }}>{filter}</Text>
      </Text>
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.item, { borderBottomColor: theme === 'dark' ? '#333' : '#eee' }]}>
            <Text style={[styles.itemText, { color: theme === 'dark' ? '#fff' : '#000' }]}>{item.title}</Text>
          </View>
        )}
        style={styles.list}
      />
    </View>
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
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
  },
  list: {
    flex: 1,
  },
  item: {
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  itemText: {
    fontSize: 18,
  },
});
