import { FontAwesome } from '@expo/vector-icons';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { AgentMatcher } from '../agent/AgentMatcher';
import { CommandExecutor } from '../agent/CommandExecutor';
import { CommandRouter } from '../agent/CommandRouter';
import { useAppStore } from '../store/useAppStore';
import { ProposedActionCard } from './ProposedActionCard';

interface Message {
  id: string;
  type: 'user' | 'agent' | 'action';
  content: string;
  command?: string;
  params?: any;
}

const MessageItem = ({ item, isDark, handleConfirm, handleReject }: { 
  item: Message; 
  isDark: boolean; 
  handleConfirm: (id: string, cmd: string, params: any) => void;
  handleReject: (id: string, cmd: string, params: any) => void;
}) => {
  if (item.type === 'action') {
    return (
      <ProposedActionCard 
        command={item.command!} 
        params={item.params} 
        onConfirm={() => handleConfirm(item.id, item.command!, item.params)}
        onReject={() => handleReject(item.id, item.command!, item.params)}
      />
    );
  }
  return (
    <View style={[
      styles.message, 
      item.type === 'user' ? styles.userMessage : styles.agentMessage,
      { backgroundColor: item.type === 'user' ? '#007AFF' : (isDark ? '#222' : '#f0f0f0') }
    ]}>
      <Text style={{ color: item.type === 'user' ? '#fff' : (isDark ? '#fff' : '#333') }}>
        {item.content}
      </Text>
    </View>
  );
};

const ChatInput = ({ input, setInput, handleSend, isDark }: {
  input: string;
  setInput: (t: string) => void;
  handleSend: (t: string) => void;
  isDark: boolean;
}) => (
  <View style={[styles.inputContainer, { borderTopColor: isDark ? '#222' : '#eee' }]}>
    <TextInput
      style={[styles.input, { backgroundColor: isDark ? '#222' : '#f0f0f0', color: isDark ? '#fff' : '#000' }]}
      placeholder="Ask agent..."
      placeholderTextColor={isDark ? '#666' : '#999'}
      value={input}
      onChangeText={setInput}
      onSubmitEditing={() => handleSend(input)}
    />
    <TouchableOpacity style={styles.sendButton} onPress={() => handleSend(input)}>
      <FontAwesome name="paper-plane" size={18} color="#fff" />
    </TouchableOpacity>
  </View>
);

export const AgentFlyout = () => {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const flatListRef = useRef<any>(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', type: 'agent', content: 'Hello! I am your Permission Agent. How can I help you today?' },
    { 
      id: '2', 
      type: 'agent', 
      content: "I can help you with:\n• Navigation: 'Take me to Explore'\n• Filters: 'Filter by newest'\n• Theme: 'Turn on light mode'\n• Flyout: 'Open agent' / 'Close agent'\n• Alerts: 'Alert: your message here'\n• Audit: 'Export activity log'" 
    },
  ]);
  
  const theme = useAppStore((state) => state.theme);
  const isFlyoutOpen = useAppStore((state) => state.isFlyoutOpen);
  const setIsFlyoutOpen = useAppStore((state) => state.setIsFlyoutOpen);
  const addLogEntry = useAppStore((state) => state.addLogEntry);
  const prefilledPrompt = useAppStore((state) => state.prefilledPrompt);
  const setPrefilledPrompt = useAppStore((state) => state.setPrefilledPrompt);
  
  const isDark = theme === 'dark';
  
  const snapPoints = useMemo(() => ['10%', '50%', '90%'], []);

  const scrollToBottom = useCallback((delay = 100) => {
    setTimeout(() => {
      const lastIndex = messages.length - 1;
      if (lastIndex < 0) return;
      try {
        flatListRef.current?.scrollToIndex({ index: lastIndex, animated: true });
      } catch {
        flatListRef.current?.scrollToEnd({ animated: true });
      }
    }, delay);
  }, [messages.length]);

  // Scroll to bottom whenever a new message arrives
  useEffect(() => {
    scrollToBottom(100);
  }, [messages.length]);

  // Sync bottom sheet with global store.
  // When reopening, wait for the sheet open animation (~300ms) then scroll to last message.
  useEffect(() => {
    if (isFlyoutOpen) {
      bottomSheetRef.current?.expand();
      scrollToBottom(350);
    } else {
      bottomSheetRef.current?.close();
    }
  }, [isFlyoutOpen]);
  
  // Consume prefilled prompt from deep links
  useEffect(() => {
    if (prefilledPrompt) {
      setInput(prefilledPrompt);
      setPrefilledPrompt(null);
    }
  }, [prefilledPrompt]);

  const handleSend = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), type: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Process command
    const matched = AgentMatcher.match(text);
    if (!matched) {
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        type: 'agent', 
        content: "I'm not sure how to do that. I can help with navigation, filters, theme settings, flyout controls, alerts, and exporting logs." 
      }]);
      return;
    }

    if (matched.command === 'showCapabilities') {
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        type: 'agent', 
        content: "I can help you with:\n• Navigation: 'Take me to Explore'\n• Filters: 'Filter by newest'\n• Theme: 'Turn on light mode'\n• Flyout: 'Open agent' / 'Close agent'\n• Alerts: 'Alert: your message here'\n• Audit: 'Export activity log'" 
      }]);
      return;
    }

    const { status, needsConfirmation, reason } = await CommandRouter.validateAndRoute(matched.command, matched.params);

    if (status === 'FAILED') {
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        type: 'agent', 
        content: `Sorry, I couldn't do that: ${reason}` 
      }]);
    } else if (needsConfirmation) {
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        type: 'action', 
        content: '',
        command: matched.command,
        params: matched.params
      }]);
    } else {
      CommandExecutor.execute(matched.command, matched.params);
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        type: 'agent', 
        content: `Executed: ${matched.command}` 
      }]);
    }
  }, []);

  const handleConfirm = (id: string, command: string, params: any) => {
    CommandExecutor.execute(command, params);
    setMessages(prev => prev.map(m => m.id === id ? { ...m, type: 'agent', content: `Confirmed and executed: ${command}` } : m));
  };

  const handleReject = (id: string, command: string, params: any) => {
    addLogEntry({
      command,
      params,
      status: 'REJECTED',
    });
    setMessages(prev => prev.map(m => m.id === id ? { ...m, type: 'agent', content: 'Action rejected and logged.' } : m));
  };

  const handleOpen = useCallback(() => {
    setIsFlyoutOpen(true);
  }, [setIsFlyoutOpen]);

  const handleSheetChange = useCallback((index: number) => {
    if (index === -1) {
      setIsFlyoutOpen(false);
    } else {
      setIsFlyoutOpen(true);
    }
  }, [setIsFlyoutOpen]);

  return (
    <View style={styles.floatingContainer} pointerEvents="box-none">
      {/* Floating AI Button */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: isDark ? '#333' : '#fff' }]} 
        onPress={handleOpen}
        activeOpacity={0.8}
      >
        <FontAwesome name="magic" size={24} color="#007AFF" />
      </TouchableOpacity>

      <BottomSheet
        ref={bottomSheetRef}
        index={-1} 
        snapPoints={snapPoints}
        enablePanDownToClose
        onChange={handleSheetChange}
        backgroundStyle={{ backgroundColor: isDark ? '#111' : '#fff' }}
        handleIndicatorStyle={{ backgroundColor: isDark ? '#444' : '#ccc' }}
        containerStyle={{ zIndex: 1000 }}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
      >
        <View style={styles.chatWrapper}>
          {Platform.OS === 'ios' ? (
            <KeyboardAvoidingView 
              behavior="padding" 
              style={styles.flex1}
              keyboardVerticalOffset={120}
            >
              <BottomSheetFlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                onScrollToIndexFailed={() => {
                  flatListRef.current?.scrollToEnd({ animated: true });
                }}
                renderItem={({ item }) => (
                  <MessageItem 
                    item={item} 
                    isDark={isDark} 
                    handleConfirm={handleConfirm} 
                    handleReject={handleReject} 
                  />
                )}
              />
              <ChatInput 
                input={input} 
                setInput={setInput} 
                handleSend={handleSend} 
                isDark={isDark} 
              />
            </KeyboardAvoidingView>
          ) : (
            <>
              <BottomSheetFlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                onScrollToIndexFailed={() => {
                  flatListRef.current?.scrollToEnd({ animated: true });
                }}
                renderItem={({ item }) => (
                  <MessageItem 
                    item={item} 
                    isDark={isDark} 
                    handleConfirm={handleConfirm} 
                    handleReject={handleReject} 
                  />
                )}
              />
              <ChatInput 
                input={input} 
                setInput={setInput} 
                handleSend={handleSend} 
                isDark={isDark} 
              />
            </>
          )}
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  chatWrapper: {
    flex: 1,
  },
  listContent: {
    padding: 15,
    paddingBottom: 20,
  },
  message: {
    padding: 12,
    borderRadius: 18,
    marginBottom: 10,
    maxWidth: '85%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 2,
  },
  agentMessage: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 15,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 15,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 100, // Above the tab bar
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    zIndex: 999,
  },
  flex1: {
    flex: 1,
  },
});