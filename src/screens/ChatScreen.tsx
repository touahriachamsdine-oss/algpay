import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../theme';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/Avatar';
import { formatTime } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface ChatScreenProps {
  navigation: any;
  route?: {
    params?: {
      transactionId?: string;
      recipientName?: string;
      recipientHandle?: string;
    };
  };
}

export const ChatScreen = ({ navigation, route }: ChatScreenProps) => {
  const transactionId = route?.params?.transactionId ?? '0';
  const recipientName = route?.params?.recipientName ?? 'Chat';
  const recipientHandle = route?.params?.recipientHandle ?? '@user';
  const { user, messages, sendMessage } = useApp();
  const [newMessage, setNewMessage] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);

  const transactionMessages = messages.filter(m => m.transactionId === transactionId);

  const quickReplies = [
    'Thanks! 🙏',
    'Payment received ✓',
    'Will pay soon',
    'Can you remind me?',
    'All settled! 🎉',
  ];

  const handleSend = async () => {
    if (!newMessage.trim()) return;

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await sendMessage(transactionId, newMessage.trim());
    setNewMessage('');

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleQuickReply = async (reply: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await sendMessage(transactionId, reply);
    setNewMessage('');

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Avatar name={recipientName} size="small" />
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>{recipientName}</Text>
            <Text style={styles.headerHandle}>{recipientHandle}</Text>
          </View>
        </View>

        <TouchableOpacity>
          <Ionicons name="ellipsis-vertical" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.messagesContainer}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {transactionMessages.length === 0 ? (
            <View style={styles.emptyChat}>
              <Ionicons name="chatbubbles-outline" size={64} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>Start a conversation</Text>
              <Text style={styles.emptySubtitle}>
                Chat with {recipientName} about this transaction
              </Text>
            </View>
          ) : (
            transactionMessages.map(message => {
              const isOwn = message.senderId === user?.id;
              return (
                <View
                  key={message.id}
                  style={[styles.messageBubble, isOwn ? styles.ownMessage : styles.otherMessage]}
                >
                  {!isOwn && <Avatar name={recipientName} size="small" />}
                  <View style={[styles.messageContent, isOwn ? styles.ownContent : styles.otherContent]}>
                    <Text style={[styles.messageText, isOwn && styles.ownMessageText]}>
                      {message.text}
                    </Text>
                    <Text style={[styles.messageTime, isOwn && styles.ownMessageTime]}>
                      {formatTime(message.date)}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        <View style={styles.quickReplies}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {quickReplies.map((reply, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickReplyButton}
                onPress={() => handleQuickReply(reply)}
              >
                <Text style={styles.quickReplyText}>{reply}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.attachButton}>
            <Ionicons name="add-circle" size={28} color={COLORS.primary} />
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Type a message..."
            placeholderTextColor={COLORS.textTertiary}
            multiline
            maxLength={500}
          />

          <TouchableOpacity
            style={[styles.sendButton, !newMessage.trim() && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!newMessage.trim()}
          >
            <Ionicons
              name="send"
              size={20}
              color={newMessage.trim() ? COLORS.white : COLORS.textTertiary}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: SPACING.md,
  },
  headerInfo: {
    marginLeft: SPACING.sm,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  headerHandle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  chatContainer: {
    flex: 1,
  },
  messagesContainer: {
    padding: SPACING.md,
    flexGrow: 1,
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.lg,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  messageBubble: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
    maxWidth: '80%',
  },
  ownMessage: {
    alignSelf: 'flex-end',
  },
  otherMessage: {
    alignSelf: 'flex-start',
  },
  messageContent: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginLeft: SPACING.sm,
  },
  ownContent: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  otherContent: {
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  messageText: {
    fontSize: 15,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  ownMessageText: {
    color: COLORS.white,
  },
  messageTime: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  ownMessageTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  quickReplies: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  quickReplyButton: {
    backgroundColor: COLORS.primary50,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.sm,
  },
  quickReplyText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  attachButton: {
    marginRight: SPACING.sm,
    marginBottom: 4,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: 15,
    color: COLORS.textPrimary,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.backgroundGray,
  },
});
