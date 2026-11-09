import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  Keyboard,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { FontFamily, FontSize } from '../../constants/Typography';
import { Layout } from '../../constants/Layout';
import { AnimatedOrb, OrbState } from '../../components/ui/AnimatedOrb';
import { TypingIndicator } from '../../components/ui/TypingIndicator';
import { useChatStore } from '../../store/chatStore';
import { useMoodStore } from '../../store/moodStore';
import { useAuthStore } from '../../store/authStore';
import { Message } from '../../types';
import { sendChatMessage } from '../../lib/openai';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

const QUICK_PROMPTS = [
  'I feel overwhelmed right now 🌧️',
  'Help me calm down before sleep 🌙',
  'Need a gentle perspective ✨',
  'Can we do a breathing exercise? 🌿',
  'I had a small win today! 🎉',
];

const STORAGE_KEY_CHAT = 'solace_chat_messages_v2';
const STORAGE_KEY_CHAT_OLD = 'solace_chat_messages_v1';

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { messages, addMessage, setMessages, isTyping, setTyping, clearChat, getOpenAIHistory } =
    useChatStore();
  const todaysMood = useMoodStore((state) => state.todaysMood);
  const [inputText, setInputText] = useState('');
  const [orbState, setOrbState] = useState<OrbState>('idle');
  const flatListRef = useRef<FlatList>(null);
  const inputRef = useRef<any>(null);

  // Animated keyboard offset — the input bar slides up with the keyboard
  const keyboardOffset = useRef(new Animated.Value(0)).current;
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      const h = e.endCoordinates.height;
      setKeyboardVisible(true);
      Animated.timing(keyboardOffset, {
        toValue: h,
        duration: Platform.OS === 'ios' ? e.duration ?? 250 : 200,
        useNativeDriver: false,
      }).start();
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 150);
    });

    const hideSub = Keyboard.addListener(hideEvent, (e) => {
      setKeyboardVisible(false);
      Animated.timing(keyboardOffset, {
        toValue: 0,
        duration: Platform.OS === 'ios' ? e.duration ?? 200 : 150,
        useNativeDriver: false,
      }).start();
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [keyboardOffset]);

  // Load chat history from storage on mount (with automatic Luma -> Clara migration)
  useEffect(() => {
    (async () => {
      try {
        let stored = await AsyncStorage.getItem(STORAGE_KEY_CHAT);
        if (!stored) {
          stored = await AsyncStorage.getItem(STORAGE_KEY_CHAT_OLD);
        }
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const cleaned = parsed.map((m: Message) => ({
              ...m,
              content:
                typeof m.content === 'string'
                  ? m.content.replace(/\bLuma\b/g, 'Clara')
                  : m.content,
            }));
            setMessages(cleaned);
            return;
          }
        }
        // Initial friendly greeting if no messages
        const initialGreeting: Message = {
          id: 'welcome-msg',
          conversationId: 'default',
          role: 'assistant',
          content:
            "Hello my friend ☀️ I'm Clara, your wellness companion. How is your heart and mind feeling today? You can share whatever is on your mind — no judgment, ever.",
          createdAt: new Date().toISOString(),
        };
        setMessages([initialGreeting]);
      } catch {
        // Fallback
      }
    })();
  }, []);

  // Save to AsyncStorage whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      AsyncStorage.setItem(STORAGE_KEY_CHAT, JSON.stringify(messages)).catch(() => {});
    }
  }, [messages]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim();
    if (!text || isTyping) return;

    setInputText('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      conversationId: 'default',
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };

    addMessage(userMessage);
    useAuthStore.getState().recordActivity();
    setTyping(true);
    setOrbState('thinking');

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      const history = getOpenAIHistory();
      const contextPrefix = todaysMood
        ? `[User logged their mood today as ${todaysMood}/5] `
        : '';

      const updatedHistory = [
        ...history,
        { role: 'user' as const, content: contextPrefix + text },
      ];

      setOrbState('speaking');
      const responseText = await sendChatMessage(updatedHistory);

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        conversationId: 'default',
        role: 'assistant',
        content: responseText,
        createdAt: new Date().toISOString(),
      };

      addMessage(assistantMessage);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      const fallbackMsg: Message = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        conversationId: 'default',
        content: "I'm right here with you. Take a soft breath. Let's take it one step at a time 🌿",
        createdAt: new Date().toISOString(),
      };
      addMessage(fallbackMsg);
    } finally {
      setTyping(false);
      setOrbState('idle');
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 150);
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Reset Conversation',
      'Start fresh with Clara? Your previous messages in this chat will be cleared.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Chat',
          style: 'destructive',
          onPress: async () => {
            clearChat();
            await AsyncStorage.removeItem(STORAGE_KEY_CHAT);
            const freshGreeting: Message = {
              id: `welcome-${Date.now()}`,
              conversationId: 'default',
              role: 'assistant',
              content: 'A fresh page for your thoughts. How are you feeling right now? 🌸',
              createdAt: new Date().toISOString(),
            };
            setMessages([freshGreeting]);
          },
        },
      ]
    );
  };

  // Bottom clearance for FlatList so last message scrolls comfortably above input area
  const listBottomPad = (keyboardVisible ? 80 : 130) + insets.bottom;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.headerLeftGroup}>
            <TouchableOpacity
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/(tabs)');
                }
              }}
              style={styles.headerBackBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>

            <View style={styles.headerClara}>
              <AnimatedOrb size={40} state={orbState} />
              <View>
                <Text style={styles.headerName}>Clara</Text>
                <View style={styles.statusRow}>
                  <View style={styles.onlineDot} />
                  <Text style={styles.statusText}>
                    {isTyping ? 'Reflecting with care...' : 'Always listening'}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Header Action Buttons */}
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/breathe')}
              style={styles.headerActionBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="flower-outline" size={20} color={Colors.coral} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleClearHistory}
              style={styles.headerActionBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Message Thread — flex: 1 so it takes all space above the absolute input bar */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.messageList, { paddingBottom: listBottomPad }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onScrollBeginDrag={Keyboard.dismiss}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          renderItem={({ item }) => {
            const isUser = item.role === 'user';
            const mentionsBreathing =
              !isUser &&
              (item.content.toLowerCase().includes('breath') ||
                item.content.toLowerCase().includes('breathe'));

            return (
              <View
                style={[
                  styles.messageBubbleRow,
                  isUser ? styles.userBubbleRow : styles.assistantBubbleRow,
                ]}
              >
                {!isUser && (
                  <View style={styles.avatarMini}>
                    <Ionicons name="sparkles" size={12} color="#FF7243" />
                  </View>
                )}
                <View style={{ maxWidth: '82%' }}>
                  {isUser ? (
                    <LinearGradient
                      colors={['#FF7243', '#FF5E62']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[styles.bubble, styles.userBubble]}
                    >
                      <Text style={[styles.bubbleText, styles.userBubbleText]}>
                        {item.content}
                      </Text>
                    </LinearGradient>
                  ) : (
                    <View style={[styles.bubble, styles.assistantBubble]}>
                      <Text style={[styles.bubbleText, styles.assistantBubbleText]}>
                        {item.content}
                      </Text>
                    </View>
                  )}

                  {/* Suggest Breathing Action Chip if relevant */}
                  {mentionsBreathing && (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => router.push('/(tabs)/breathe')}
                      style={styles.embeddedActionChip}
                    >
                      <Ionicons name="flower" size={14} color="#059669" />
                      <Text style={styles.embeddedActionText}>Start 4-7-8 Breathing</Text>
                      <Ionicons name="chevron-forward" size={12} color="#059669" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
          ListFooterComponent={() =>
            isTyping ? (
              <View style={styles.typingWrapper}>
                <TypingIndicator />
              </View>
            ) : null
          }
        />
      </SafeAreaView>

      {/* ── Absolutely-positioned input area ─────────────────────────────────
          Animated.View bottom = keyboardOffset so it rises with the keyboard.
          This is the most reliable approach on Android.
      ──────────────────────────────────────────────────────────────────────── */}
      <Animated.View
        style={[
          styles.inputArea,
          {
            bottom: keyboardOffset,
          },
        ]}
      >
        {/* Quick Suggestion Chips — hidden when keyboard is open */}
        {!keyboardVisible && (
          <FlatList
            horizontal
            data={QUICK_PROMPTS}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.quickPromptsContainer}
            style={styles.quickPromptsSection}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => handleSend(item)}
                style={styles.quickPromptChip}
                activeOpacity={0.7}
              >
                <Text style={styles.quickPromptText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        )}

        {/* Input Row */}
        <View
          style={[
            styles.inputBar,
            { paddingBottom: Math.max(insets.bottom, 8) },
          ]}
        >
          <TextInput
            ref={inputRef}
            style={styles.textInput}
            placeholder="Talk to Clara..."
            placeholderTextColor={Colors.textMuted}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={600}
            selectionColor={Colors.coral}
          />
          <TouchableOpacity
            onPress={() => handleSend()}
            disabled={!inputText.trim() || isTyping}
            style={[
              styles.sendBtn,
              !inputText.trim() || isTyping ? styles.sendBtnDisabled : styles.sendBtnActive,
            ]}
            activeOpacity={0.8}
          >
            <Ionicons
              name="arrow-up"
              size={20}
              color={!inputText.trim() || isTyping ? Colors.textMuted : Colors.white}
            />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9F7F2',
  },
  headerClara: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerName: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.mint,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerActionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F9F7F2',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  messageBubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginVertical: 4,
  },
  userBubbleRow: {
    justifyContent: 'flex-end',
  },
  assistantBubbleRow: {
    justifyContent: 'flex-start',
  },
  avatarMini: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF2EB',
    borderWidth: 1,
    borderColor: 'rgba(255, 114, 67, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  bubble: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  userBubble: {
    borderBottomRightRadius: 4,
    shadowColor: '#FF7243',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 2,
  },
  assistantBubble: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    borderBottomLeftRadius: 4,
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  bubbleText: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.regular,
    lineHeight: FontSize.base * 1.5,
  },
  userBubbleText: {
    color: Colors.white,
    fontFamily: FontFamily.medium,
  },
  assistantBubbleText: {
    color: Colors.textPrimary,
  },
  embeddedActionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    borderRadius: Layout.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  embeddedActionText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: '#059669',
  },
  typingWrapper: {
    marginVertical: 6,
    marginLeft: 36,
  },
  // ── Absolute input area ───────────────────────────────────────────────────
  inputArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 8,
  },
  quickPromptsSection: {
    paddingTop: 8,
    paddingBottom: 4,
  },
  quickPromptsContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  quickPromptChip: {
    backgroundColor: '#F9F7F2',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Layout.radius.full,
  },
  quickPromptText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textPrimary,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 10,
  },
  textInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    backgroundColor: '#F9F7F2',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 10,
    fontSize: FontSize.base,
    fontFamily: FontFamily.regular,
    color: Colors.textPrimary,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnActive: {
    backgroundColor: Colors.coral,
    shadowColor: Colors.coral,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  sendBtnDisabled: {
    backgroundColor: '#F3EFEA',
  },
});
