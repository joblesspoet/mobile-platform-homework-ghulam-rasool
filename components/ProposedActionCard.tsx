import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useAppStore } from '../store/useAppStore';

interface Props {
  command: string;
  params: any;
  onConfirm: () => void;
  onReject: () => void;
}

export const ProposedActionCard = ({ command, params, onConfirm, onReject }: Props) => {
  const theme = useAppStore((state) => state.theme);
  const isDark = theme === 'dark';

  return (
    <View style={[styles.card, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9', borderColor: isDark ? '#333' : '#ddd' }]}>
      <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>Proposed Action</Text>
      <View style={styles.details}>
        <Text style={[styles.command, { color: isDark ? '#ddd' : '#444' }]}>{command}({JSON.stringify(params)})</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.button, styles.rejectButton]} 
          onPress={onReject}
        >
          <Text style={styles.buttonText}>Reject</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.button, styles.confirmButton]} 
          onPress={onConfirm}
        >
          <Text style={styles.buttonText}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 10,
    width: '100%',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  details: {
    marginBottom: 15,
  },
  command: {
    fontFamily: 'Courier',
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  confirmButton: {
    backgroundColor: '#007AFF',
  },
  rejectButton: {
    backgroundColor: '#333',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
