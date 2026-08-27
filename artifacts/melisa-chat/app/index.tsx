import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Alert,
  FlatList,
  ImageBackground,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

type Message = {
  id: string;
  text: string;
  time: string;
  date: string;
  outgoing: boolean;
  order: number;
  attachment?: 'receipt' | 'bank-email';
  event?: 'missed-voice-call';
};

type DateItem = {
  type: 'date';
  id: string;
  label: string;
};

type MessageItem = Message & {
  type: 'message';
};

type ChatItem = DateItem | MessageItem;

const STORAGE_KEY = '@melisa-chat/messages';

const initialMessages: Message[] = [
  { id: 'm1', text: 'I know, thank you my love. How was your day?', time: '4:42 PM', date: '10 August', outgoing: false, order: 1 },
  { id: 'm2', text: "Take it easy tonight, okay? I'm here if you want to talk.", time: '4:44 PM', date: '10 August', outgoing: true, order: 2 },
  { id: 'm3', text: "Hey my love, I'm doing okay. Today was a little tiring but not too bad.", time: '4:46 PM', date: '10 August', outgoing: false, order: 3 },
  { id: 'm4', text: 'Hey bby, how are you doing? How did your day go?', time: '4:48 PM', date: '10 August', outgoing: true, order: 4 },
  { id: 'm5', text: 'Yes, I did. I had a busy morning, then finally got some time to relax.', time: '6:17 PM', date: '10 August', outgoing: false, order: 5 },
  { id: 'm6', text: 'I missed you too. Did you get a chance to eat?', time: '6:20 PM', date: '10 August', outgoing: true, order: 6 },
  { id: 'm7', text: 'It was a long day, but talking to you made it better. I missed you.', time: '6:22 PM', date: '10 August', outgoing: false, order: 7 },
  { id: 'm8', text: "I'm glad your day went well. Get some rest tonight, my love. I wish I was there with you.", time: '6:24 PM', date: '10 August', outgoing: true, order: 8 },
  { id: 'm9', text: 'Good morning bby, how are you doing?', time: '8:57 AM', date: '11 August', outgoing: true, order: 9 },
  { id: 'm10', text: "Good morning my love, I'm doing well. I slept better today. How are you?", time: '8:59 AM', date: '11 August', outgoing: false, order: 10 },
  { id: 'm11', text: "I'm good too. How is your morning going so far?", time: '9:01 AM', date: '11 August', outgoing: true, order: 11 },
  { id: 'm12', text: "It's going okay, just getting ready and thinking about you.", time: '9:03 AM', date: '11 August', outgoing: false, order: 12 },
  { id: 'm13', text: 'I wanted to let you know another payment is going to be made too. Once it comes through, you can withdraw the whole money together.', time: '9:06 AM', date: '11 August', outgoing: true, order: 13 },
  { id: 'm14', text: 'Okay my love, thank you for letting me know. That will be easier.', time: '9:08 AM', date: '11 August', outgoing: false, order: 14 },
  { id: 'm15', text: "Of course bby. I'll keep you updated when it is made.", time: '9:10 AM', date: '11 August', outgoing: true, order: 15 },
  { id: 'm16', text: 'Thank you love, I appreciate you. Have a beautiful day.', time: '9:12 AM', date: '11 August', outgoing: false, order: 16 },
  { id: 'm17', text: 'Will you be working today, Melisa?', time: '9:15 AM', date: '11 August', outgoing: true, order: 17 },
  { id: 'm18', text: 'Did the other payment reflect, my love? We will be receiving another $8,000 and $10,000 into the account, so you can withdraw the whole money together.', time: '9:18 AM', date: '11 August', outgoing: true, order: 18 },
  { id: 'm19', text: "I'm not sure yet, bby. I'll check and let you know as soon as it reflects.", time: '9:20 AM', date: '11 August', outgoing: false, order: 19 },
  { id: 'm20', text: 'Okay, please check when you can and keep me updated.', time: '9:22 AM', date: '11 August', outgoing: true, order: 20 },
  { id: 'm21', text: "I will, my love. I'm going for doctor's therapy with my cousin today, so I'll check after that.", time: '9:24 AM', date: '11 August', outgoing: false, order: 21 },
  { id: 'm22', text: "Good morning, my love. I hope you slept well and woke up feeling okay. I'm checking in to see how you're doing. Let's both remember what we agreed for today—take care of what you need to, keep each other updated, and make time to check in later. I hope you have a beautiful day.", time: '7:30 AM', date: '12 August', outgoing: true, order: 22 },
  { id: 'm23', text: "Okay honey, I'm good. I'll keep in touch. I love you, baby.", time: '7:35 AM', date: '12 August', outgoing: false, order: 23 },
  { id: 'm24', text: 'Payment receipt', time: '5:08 PM', date: '12 August', outgoing: true, order: 24, attachment: 'receipt' },
  { id: 'm25', text: "Once the $10,000 is sent, I'll update you. If you get the money, please let me know.", time: '5:09 PM', date: '12 August', outgoing: true, order: 25 },
  { id: 'm26', text: 'Hello honey, how are you?', time: '11:55 AM', date: '13 August', outgoing: true, order: 26 },
  { id: 'm27', text: "I'm doing okay, honey. How are you?", time: '11:58 AM', date: '13 August', outgoing: false, order: 27 },
  { id: 'm28', text: 'Baby, have you gotten the money yet?', time: '12:00 PM', date: '13 August', outgoing: true, order: 28 },
  { id: 'm29', text: "Not yet, baby. It's still showing as a recent balance in my account, but the transfer should enter by the end of today.", time: '12:02 PM', date: '13 August', outgoing: false, order: 29 },
  { id: 'm30', text: 'Okay honey, just let me know as soon as the money comes in. My business partners are already asking me about it.', time: '12:05 PM', date: '13 August', outgoing: true, order: 30 },
  { id: 'm31', text: 'That’s good, honey. Process it tomorrow and let me know when it is ready to send.', time: '3:56 PM', date: '13 August', outgoing: true, order: 31 },
  { id: 'm32', text: "I've received the transfer. I'll process it tomorrow and send your share.", time: '4:00 PM', date: '13 August', outgoing: false, order: 32 },
  { id: 'm33', text: 'Honey, I got a message from the bank saying the last transaction is under a compliance review. They want me to explain the purpose of the transfer and who sent it. They are asking several questions, and my account is being reviewed.', time: '9:05 AM', date: '14 August', outgoing: false, order: 33 },
  { id: 'm34', text: "Okay, my love. Please follow the bank's instructions, answer their questions honestly, and keep me updated.", time: '9:12 AM', date: '14 August', outgoing: true, order: 34 },
  { id: 'm35', text: '', time: '9:15 AM', date: '14 August', outgoing: false, order: 35, attachment: 'bank-email' },
  { id: 'm35b', text: 'The bank said we have to wait six working days while the investigation continues.', time: '9:15 AM', date: '14 August', outgoing: false, order: 36 },
  { id: 'm36', text: 'Okay honey, please keep checking your email for any response from the bank concerning your account.', time: '9:20 AM', date: '14 August', outgoing: true, order: 37 },
  { id: 'm37', text: "But honey, I'm scared.", time: '9:22 AM', date: '14 August', outgoing: false, order: 38 },
  { id: 'm38', text: 'You have nothing to worry about. We will finally resolve everything.', time: '9:24 AM', date: '14 August', outgoing: true, order: 39 },
  { id: 'm44', text: 'Good morning my love. I woke up thinking about you.', time: '8:41 AM', date: '17 August', outgoing: true, order: 40 },
  { id: 'm45', text: 'Good morning honey. I was thinking about you too. How did you sleep?', time: '8:46 AM', date: '17 August', outgoing: false, order: 41 },
  { id: 'm46', text: 'I slept well, just missing you. What are you doing today?', time: '8:49 AM', date: '17 August', outgoing: true, order: 42 },
  { id: 'm47', text: "I'm just at home resting. I might cook later and take it easy.", time: '8:52 AM', date: '17 August', outgoing: false, order: 43 },
  { id: 'm48', text: 'That sounds good. Eat something nice for me. I love you.', time: '8:55 AM', date: '17 August', outgoing: true, order: 44 },
  { id: 'm49', text: 'I love you too, baby. Talk later.', time: '8:58 AM', date: '17 August', outgoing: false, order: 45 },
  { id: 'm50', text: 'Honey no response', time: '11:05 AM', date: '20 August', outgoing: true, order: 46 },
  { id: 'm51', text: 'Hey baby', time: '2:40 PM', date: '20 August', outgoing: true, order: 47 },
  { id: 'm52', text: 'Voice call', time: '7:18 PM', date: '20 August', outgoing: true, order: 48, event: 'missed-voice-call' },
  { id: 'm39', text: 'Good morning my love, how are you?', time: '10:12 AM', date: '24 August', outgoing: true, order: 49 },
  { id: 'm40', text: "What's going on?", time: '10:14 AM', date: '24 August', outgoing: true, order: 50 },
  { id: 'm41', text: "The account is still on hold, honey. The bank hasn't contacted me.", time: '10:17 AM', date: '24 August', outgoing: false, order: 51 },
  { id: 'm42', text: "My son advised me not to go inside the bank because there have been fraudulent activities on my account.", time: '10:18 AM', date: '24 August', outgoing: false, order: 52 },
  { id: 'm43', text: 'Alright honey, do well to keep checking your mail to know if the bank has contacted you.', time: '10:21 AM', date: '24 August', outgoing: true, order: 53 },
];

function buildChatItems(messages: Message[]): ChatItem[] {
  const items: ChatItem[] = [];
  const ordered = [...messages].sort((a, b) => a.order - b.order);
  let currentDate = '';

  ordered.forEach((message) => {
    if (message.date !== currentDate) {
      currentDate = message.date;
      items.push({ type: 'date', id: `date-${message.date}`, label: message.date });
    }
    items.push({ ...message, type: 'message' });
  });

  return items.reverse();
}

function IconButton({
  accessibilityLabel,
  children,
  onPress,
  testID,
}: {
  accessibilityLabel: string;
  children: ReactNode;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
      testID={testID}
    >
      {children}
    </Pressable>
  );
}

function DatePill({ label }: { label: string }) {
  const colors = useColors();
  return (
    <View style={styles.dateRow}>
      <View style={[styles.datePill, { backgroundColor: colors.datePill }]}>
        <Text style={[styles.dateText, { color: colors.mutedForeground }]}>{label}</Text>
      </View>
    </View>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const colors = useColors();
  const isMissedCall = message.event === 'missed-voice-call';
  return (
    <View
      style={[
        styles.messageRow,
        message.outgoing ? styles.outgoingRow : styles.incomingRow,
      ]}
    >
      <View
        style={[
          styles.bubble,
          (message.attachment === 'receipt' || message.attachment === 'bank-email') &&
            styles.receiptBubble,
          isMissedCall && styles.callBubble,
          message.outgoing
            ? { backgroundColor: colors.outgoingBubble }
            : { backgroundColor: colors.incomingBubble },
        ]}
      >
        {isMissedCall ? (
          <View style={styles.callContent}>
            <View style={[styles.callIcon, { backgroundColor: colors.secondary }]}>
              <Feather name="phone-off" size={16} color={colors.mutedForeground} />
            </View>
            <View style={styles.callText}>
              <Text style={[styles.callTitle, { color: colors.foreground }]}>
                Voice call
              </Text>
              <Text style={[styles.callSubtitle, { color: colors.mutedForeground }]}>
                No answer
              </Text>
            </View>
          </View>
        ) : null}
        {message.attachment === 'receipt' || message.attachment === 'bank-email' ? (
          <Image
            accessibilityLabel={
              message.attachment === 'receipt' ? 'Payment receipt' : 'Bank email'
            }
            contentFit="cover"
            source={
              message.attachment === 'receipt'
                ? require('../assets/images/payment-receipt.jpeg')
                : require('../assets/images/bank-email.jpeg')
            }
            style={[
              styles.receiptImage,
              message.attachment === 'bank-email' && styles.bankEmailImage,
            ]}
          />
        ) : null}
        {!isMissedCall && message.text ? (
          <Text style={[styles.messageText, { color: colors.foreground }]}>
            {message.text}
          </Text>
        ) : null}
        <View style={styles.messageMeta}>
          <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
            {message.time}
          </Text>
          {message.outgoing ? (
            <Ionicons name="checkmark-done" size={15} color={colors.readReceipt} />
          ) : null}
        </View>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored) {
          const parsed = JSON.parse(stored) as Message[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            const storedIds = new Set(parsed.map((message) => message.id));
            const patched = parsed.map((message) => {
              if (message.id === 'm21') {
                return {
                  ...message,
                  text: "I will, my love. I'm going for doctor's therapy with my cousin today, so I'll check after that.",
                };
              }
              if (message.id === 'm23') {
                return { ...message, outgoing: false };
              }
              if (message.id === 'm35' && message.attachment === 'bank-email') {
                return { ...message, text: '' };
              }
              if (message.id === 'm42') {
                return {
                  ...message,
                  text: 'My son advised me not to go inside the bank because there have been fraudulent activities on my account.',
                };
              }
              return message;
            });
            const patchedIds = new Set(patched.map((message) => message.id));
            setMessages([
              ...patched,
              ...initialMessages.filter((message) => !patchedIds.has(message.id)),
            ]);
          }
        }
      })
      .catch(() => {
        setNotice('Your saved conversation could not be loaded.');
      })
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(messages)).catch(() => {
        setNotice('Your latest message could not be saved.');
      });
    }
  }, [hydrated, messages]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const chatItems = useMemo(() => buildChatItems(messages), [messages]);
  const topInset = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  const sendMessage = useCallback(() => {
    const text = draft.trim();
    if (!text) return;

    setMessages((current) => {
      const nextOrder = current.reduce((max, item) => Math.max(max, item.order), 0) + 1;
      const now = new Date();
      const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      return [
        ...current,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          text,
          time,
          date: 'Today',
          outgoing: true,
          order: nextOrder,
        },
      ];
    });
    setDraft('');
    setShowAttachments(false);
    setShowQuickReplies(false);
  }, [draft]);

  const useQuickReply = (text: string) => {
    setDraft(text);
    setShowQuickReplies(false);
    inputRef.current?.focus();
  };

  const showCallNotice = (kind: 'video' | 'voice') => {
    setNotice(`${kind === 'video' ? 'Video' : 'Voice'} call controls are ready.`);
  };

  const renderItem = ({ item }: { item: ChatItem }) => {
    if (item.type === 'date') return <DatePill label={item.label} />;
    return <MessageBubble message={item} />;
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={0}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <View style={styles.screen}>
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.header,
              paddingTop: topInset,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <IconButton
            accessibilityLabel="Go back"
            onPress={() => Alert.alert('Melisa Chat', 'You are already in this conversation.')}
            testID="back-button"
          >
            <Ionicons name="chevron-back" size={27} color={colors.foreground} />
          </IconButton>

          <View style={styles.contactBlock}>
            <Image
              contentFit="cover"
              source={require('../assets/images/icon.png')}
                style={[styles.avatar, { backgroundColor: colors.avatar }]}
            />
            <View style={styles.contactText}>
              <Text style={[styles.contactName, { color: colors.foreground }]}>
                melisa my love
              </Text>
              <View style={styles.presenceRow}>
                <View style={[styles.onlineDot, { backgroundColor: colors.statusOnline }]} />
                <Text style={[styles.presenceText, { color: colors.mutedForeground }]}>
                  last seen today at 6:24
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.headerActions, { backgroundColor: colors.headerAction }]}>
            <IconButton
              accessibilityLabel="Start video call"
              onPress={() => showCallNotice('video')}
              testID="video-call-button"
            >
              <Feather name="video" size={21} color={colors.foreground} />
            </IconButton>
            <IconButton
              accessibilityLabel="Start voice call"
              onPress={() => showCallNotice('voice')}
              testID="voice-call-button"
            >
              <Feather name="phone" size={21} color={colors.foreground} />
            </IconButton>
          </View>
        </View>

        <ImageBackground
          imageStyle={styles.wallpaperImage}
          source={require('../assets/images/chat-wallpaper.jpg')}
          style={styles.chatArea}
        >
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: colors.wallpaperOverlay }]}
          />
          {!hydrated ? (
            <View style={styles.loadingState}>
              <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
                Loading conversation
              </Text>
            </View>
          ) : (
            <FlatList
              contentContainerStyle={styles.listContent}
              data={chatItems}
              inverted
              keyboardDismissMode="interactive"
              keyboardShouldPersistTaps="handled"
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              scrollEnabled={chatItems.length > 0}
              showsVerticalScrollIndicator={false}
            />
          )}
          {notice ? (
            <View style={[styles.notice, { backgroundColor: colors.callout }]}>
              <Text style={[styles.noticeText, { color: colors.accentForeground }]}>
                {notice}
              </Text>
            </View>
          ) : null}
        </ImageBackground>

        {showAttachments ? (
          <View style={[styles.attachmentTray, { backgroundColor: colors.composer }]}>
            {[
              { icon: 'camera', label: 'Camera' },
              { icon: 'image', label: 'Photos' },
              { icon: 'file-text', label: 'Document' },
            ].map((item) => (
              <Pressable
                accessibilityLabel={`Add ${item.label}`}
                accessibilityRole="button"
                key={item.label}
                onPress={() => setNotice(`${item.label} sharing is ready.`)}
                style={({ pressed }) => [styles.attachmentOption, pressed && styles.pressed]}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: colors.secondary }]}>
                  <Feather name={item.icon as 'camera'} size={20} color={colors.primary} />
                </View>
                <Text style={[styles.attachmentLabel, { color: colors.foreground }]}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {showQuickReplies ? (
          <View style={[styles.quickReplyTray, { backgroundColor: colors.composer }]}>
            {['Thinking of you', 'Love you too', 'Talk later'].map((reply) => (
              <Pressable
                accessibilityRole="button"
                key={reply}
                onPress={() => useQuickReply(reply)}
                style={({ pressed }) => [
                  styles.quickReply,
                  { backgroundColor: colors.secondary, borderColor: colors.border },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.quickReplyText, { color: colors.secondaryForeground }]}>
                  {reply}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View
          style={[
            styles.composerBar,
            {
              backgroundColor: colors.header,
              paddingBottom: Math.max(bottomInset, 10),
              borderTopColor: colors.border,
            },
          ]}
        >
          <IconButton
            accessibilityLabel="Add an attachment"
            onPress={() => {
              setShowAttachments((current) => !current);
              setShowQuickReplies(false);
            }}
            testID="attachment-button"
          >
            <Feather name="plus" size={25} color={colors.primary} />
          </IconButton>
          <View style={[styles.inputShell, { backgroundColor: colors.composer }]}>
            <TextInput
              accessibilityLabel="Message"
              autoCapitalize="sentences"
              multiline
              onChangeText={setDraft}
              onSubmitEditing={sendMessage}
              placeholder="Message"
              placeholderTextColor={colors.mutedForeground}
              ref={inputRef}
              returnKeyType="send"
              style={[styles.input, { color: colors.foreground }]}
              testID="message-input"
              value={draft}
            />
            <IconButton
              accessibilityLabel="Show quick replies"
              onPress={() => {
                setShowQuickReplies((current) => !current);
                setShowAttachments(false);
              }}
              testID="quick-replies-button"
            >
              <Ionicons name="happy-outline" size={23} color={colors.mutedForeground} />
            </IconButton>
            <IconButton
              accessibilityLabel="Send voice message"
              onPress={() => setNotice('Hold to record a voice message.')}
              testID="voice-message-button"
            >
              <Feather name="mic" size={21} color={colors.mutedForeground} />
            </IconButton>
          </View>
          {draft.trim() ? (
            <Pressable
              accessibilityLabel="Send message"
              accessibilityRole="button"
              onPress={sendMessage}
              style={({ pressed }) => [
                styles.sendButton,
                { backgroundColor: colors.primary },
                pressed && styles.pressed,
              ]}
              testID="send-button"
            >
              <Ionicons name="arrow-up" size={22} color={colors.primaryForeground} />
            </Pressable>
          ) : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    minHeight: 86,
    paddingBottom: 10,
    paddingHorizontal: 10,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    minWidth: 38,
  },
  pressed: {
    opacity: 0.55,
  },
  contactBlock: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    minWidth: 0,
    paddingHorizontal: 3,
  },
  avatar: {
    borderRadius: 21,
    height: 42,
    width: 42,
  },
  contactText: {
    flex: 1,
    minWidth: 0,
  },
  contactName: {
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
    letterSpacing: -0.2,
  },
  presenceRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    marginTop: 2,
  },
  onlineDot: {
    borderRadius: 4,
    height: 7,
    width: 7,
  },
  presenceText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  headerActions: {
    alignItems: 'center',
    borderRadius: 25,
    flexDirection: 'row',
    paddingHorizontal: 1,
  },
  chatArea: {
    flex: 1,
    overflow: 'hidden',
  },
  wallpaperImage: {
    opacity: 0.9,
  },
  listContent: {
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  dateRow: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    width: '100%',
  },
  messageRow: {
    flexDirection: 'row',
    width: '100%',
  },
  incomingRow: {
    justifyContent: 'flex-start',
  },
  outgoingRow: {
    justifyContent: 'flex-end',
  },
  bubble: {
    borderRadius: 16,
    maxWidth: '86%',
    paddingHorizontal: 14,
    paddingTop: 10,
    shadowColor: '#18221b',
    shadowOffset: { height: 1, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  receiptBubble: {
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  receiptImage: {
    borderRadius: 12,
    height: 260,
    width: 215,
  },
  bankEmailImage: {
    height: 330,
  },
  callBubble: {
    minWidth: 168,
    paddingBottom: 2,
  },
  callContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingRight: 8,
  },
  callIcon: {
    alignItems: 'center',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  callText: {
    flex: 1,
    minWidth: 0,
  },
  callTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
  },
  callSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    marginTop: 1,
  },
  attachmentCaption: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 19,
    paddingHorizontal: 7,
    paddingTop: 8,
  },
  messageText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15.5,
    lineHeight: 21,
  },
  messageMeta: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    flexDirection: 'row',
    gap: 3,
    marginBottom: 7,
    marginLeft: 10,
    marginTop: 4,
  },
  timeText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10.5,
  },
  datePill: {
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 7,
    shadowColor: '#18221b',
    shadowOffset: { height: 1, width: 0 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  dateText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
  loadingState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },
  notice: {
    alignSelf: 'center',
    borderRadius: 18,
    bottom: 16,
    paddingHorizontal: 15,
    paddingVertical: 9,
    position: 'absolute',
  },
  noticeText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },
  attachmentTray: {
    alignItems: 'center',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingBottom: 13,
    paddingTop: 12,
  },
  attachmentOption: {
    alignItems: 'center',
    gap: 5,
    minWidth: 78,
  },
  attachmentIcon: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  attachmentLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
  },
  quickReplyTray: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  quickReply: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  quickReplyText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
  },
  composerBar: {
    alignItems: 'flex-end',
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 3,
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  inputShell: {
    alignItems: 'flex-end',
    borderRadius: 23,
    flex: 1,
    flexDirection: 'row',
    minHeight: 46,
    paddingLeft: 14,
    paddingRight: 2,
  },
  input: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    maxHeight: 100,
    minHeight: 42,
    paddingBottom: 10,
    paddingTop: 10,
  },
  sendButton: {
    alignItems: 'center',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
});