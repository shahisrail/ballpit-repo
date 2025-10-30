"use client";

import {
  ref,
  onValue,
  push,
  set,
  onDisconnect,
  limitToLast,
  query,
  get,
  onChildAdded,
  off,
} from "firebase/database";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { database, firestore } from "@/app/config/firebase";
import { useAuth } from "./AuthProvider";
import { collection, getDocs, where } from "firebase/firestore";
import { getById, updateOne } from "../utils/firebase/firestore";
import { useSession } from "next-auth/react";
import { ref as rtdbRef, set as rtdbSet } from "firebase/database";


const ChatContext = createContext();

export const MSG_SENT = 0;
export const MSG_READ = 1;





export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const { status, data: session } = useSession();
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [chatId, setChatId] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [loading, setLoading] = useState(false);
  const processedKeys = useRef(new Set()); // Track processed message keys
  const [url, setUrl] = useState("");
  const [blur, setBlur] = useState(false);
  const [recipientHasPersonaEnabled, setRecipientHasPersonaEnabled] = useState(false);

  const recipientIdRef = useRef();
  useEffect(() => { recipientIdRef.current = recipientId; }, [recipientId]);

  useEffect(() => {
    const handleFocus = () => {
      console.log("Window focused");
      setBlur(false);
    };

    const handleBlur = () => {
      console.log("Window blurred");
      setBlur(true);
    };

    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);

    // Cleanup event listeners on unmount
    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  const writeTyping = useCallback(
    (whoId, isTyping) => {
      if (!chatId) return;
      const typingRef = rtdbRef(database, `typing/${chatId}/${whoId}`);
      rtdbSet(typingRef, isTyping);
    },
    [chatId]
  );

  /**
   * Fetch Initial Messages & Listen for New Messages
   */

  useEffect(() => {
    if (!user || !chatId) return;

    console.log(`Initializing chat with ID: ${chatId}`);
    const messagesRef = ref(database, `messages/${chatId}`);

    const fetchInitialMessages = async () => {
      console.log("Fetching initial messages");
      setLoading(true);
      const snapshot = await get(query(messagesRef, limitToLast(30)));
      const data = snapshot.val() || {};
      console.log(`Found ${Object.keys(data).length} initial messages`);
      const messageList = Object.entries(data).map(([key, value]) => {
        processedKeys.current.add(key); // Mark as processed
        return {
          id: key,
          isMe: value.author === user.uid,
          type: value.type || "text",
          time: value.created_at,
          content: value.content,
          isAI: value.isAI || false,
        };
      });
      setMessages(messageList);
      setLoading(false);

      const chatMetaData = await getById("chats", chatId);
      console.log("Chat metadata:", chatMetaData);
      if (
        chatMetaData.unread > 0 &&
        chatMetaData.lastMessageAuthor !== user.uid
      ) {
        console.log("Resetting unread count");
        await updateOne("chats", chatId, {
          unread: 0,
        });
      }
    };

    fetchInitialMessages();

    const fetchChatData = async () => {
      let avatar = "";
      try {
        setLoading(true);
        console.log(`Fetching chat data for chat ID: ${chatId}`);
        const response = await fetch(`/api/chat?id=${chatId}`);
        const data = await response.json();
        console.log("Chat data received:", data);
        const usersRef = collection(firestore, "users");
        const recipientId = data?.users?.filter((item) => item !== user.uid)[0];
        console.log(`Identified recipient ID: ${recipientId}`);
        const q = query(usersRef, where("uid", "==", recipientId));
        const querySnapshot = await getDocs(q);
        querySnapshot.docs.map((doc) => {
          const data = doc.data();
          console.log("Recipient user data:", data);
          setRecipientId(data.uid);
          setRecipientName(data.name);
          setUrl(data.uid);
        });
      } catch (e) {
        console.error("Error fetching chat data:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchChatData();
    // Listen for new messages
    const handleNewMessage = async (snapshot) => {
      if (processedKeys.current.has(snapshot.key)) return; // Ignore already processed messages
      console.log("Triggering AI response for new message...  (1)");



      processedKeys.current.add(snapshot.key); // Mark as processed
      const data = snapshot.val();
      console.log("New message received:", data);

      if (blur && data.author !== user.uid) {
        console.log("Showing notification for message", data.type);
        if (Notification.permission === "granted") {
          switch (data.type) {
            case "text":
              new Notification("New Message", {
                body: data.content,
              });
              break;
            case "media":
              if (data.content.type === "image") {
                new Notification("New Image", {
                  body: "Received a New Image",
                });
              } else {
                new Notification("New Video", {
                  body: "Received a New Video",
                });
              }
              break;
            case "gift":
              new Notification("New Gift", {
                body: "Received a New Gift",
              });
              break;
            default:
              break;
          }
        } else if (Notification.permission !== "denied") {
          console.log("Requesting notification permission");
          Notification.requestPermission();
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: snapshot.key,
          isMe: data.author === user.uid,
          type: data.type || "text",
          time: data.created_at,
          content: data.content,
          isAI: data.isAI || false,
        },
      ]);



      // Check: if message is not from me AND it's a text message

      if (data.author !== user.uid && data.type === "text" && recipientHasPersonaEnabled) {
        console.log("Triggering AI response for new message...");

        console.log("💬 [AI] Marking bot typing:", {
          chatId,
          recipientId,
        });
        writeTyping(recipientId, true);



        try {
          // Load recent chat history
          const chatHistorySnapshot = await get(query(messagesRef, limitToLast(10)));
          const chatHistoryData = chatHistorySnapshot.val() || {};

          const chatHistory = Object.values(chatHistoryData)
            .filter((msg) => msg.type === "text")
            .map((msg) => ({
              role: msg.author === user.uid ? "user" : "assistant",
              content: msg.content,
            }));

          // Add current message
          chatHistory.push({ role: "user", content: data.content });

          // 🧠 Call your Go-based AI API
          console.log(`Calling persona API with recipient ID: ${recipientId}`);
          const response = await fetch(`/api/users/persona/test?id=${recipientId}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              message: data.content,
              chatHistory,
              recipientId,
            }),
          });


          console.log("API response status:", response.status);
          const aiData = await response.json();
          console.log("Full AI response data:", aiData);

          if (aiData && aiData.message) {
            // Log for debugging
            console.log("AI response received:", aiData.message);

            // Extract content correctly based on message structure
            let messageContent;
            if (typeof aiData.message === 'string') {
              messageContent = aiData.message;
            } else if (aiData.message.content) {
              messageContent = aiData.message.content;
            } else {
              console.error("Unexpected message format:", aiData.message);
              return; // Don't process invalid message formats
            }

            console.log("Extracted message content:", messageContent);


            // delay before sending
            const BOT_DELAY_MS = 5000;  // 2 seconds
            setTimeout(async () => {
              await push(messagesRef, {
                content: messageContent,
                type: "text",
                author: recipientId,
                created_at: new Date().toISOString(),
                isAI: true,
                status: MSG_SENT,
              });
              // update Firestore lastMessage…
              await updateOne("chats", chatId, {
                lastMessage: messageContent,
                lastMessageAuthor: recipientId,
                lastMessageTime: new Date(),
                unread: 1,
              });
              console.log("💬 [AI] Clearing bot typing:", {
                chatId,
                recipientId,
              });
              writeTyping(recipientId, false);

              writeTyping(recipientId, false);
            }, BOT_DELAY_MS);

            console.log("✅ AI message sent");
          }

        } catch (error) {
          console.error("❌ Error sending AI response:", error);
        }
      }

      console.log("💬 [AI] Starting bot typing…", { chatId, recipientId });
      const botId = recipientIdRef.current;
      if (!botId) return;
      console.log("⏳ AI thinking…", { chatId, botId });

      // mark bot typing
      console.log("data is: ", user);
      if (user?.role === "0") {
        console.log("setting typing to true");
        writeTyping(botId, true);
      } else {
        console.log("setting typing to false");
        writeTyping(botId, false);

      }
      if (data.author !== user.uid) {
        await updateOne("chats", chatId, {
          unread: 0,
        });
      }
    };

    const childAddedListener = onChildAdded(messagesRef, handleNewMessage);

    return () => {
      off(messagesRef, "child_added", childAddedListener);
    };
  }, [user, chatId, recipientHasPersonaEnabled, recipientId]);

  /**
   * Manage Typing Status
   */
  useEffect(() => {
    if (status === "authenticated") {
      // Track online users
      const userStatusRef = ref(database, `online/${session.user.id}`);
      set(userStatusRef, true);
      onDisconnect(userStatusRef).set(false);

      if (!user || !chatId) return; // Added !chatId check

      const typingRef = ref(database, `typing/${chatId}`);
      const onlineRef = ref(database, "online");

      // Listen for typing indicators
      const typingListener = onValue(typingRef, (snapshot) => {
        const data = snapshot.val() || {};
        console.log("🔍 typing flags in RTDB:", data);

        // Filter out any null/undefined values and ensure we only get user IDs
        const typingUserIds = Object.entries(data)
          .filter(([_, value]) => value === true)
          .map(([userId]) => userId);
        console.log("🔍 parsed typingUsers:", typingUserIds);

        setTypingUsers(typingUserIds);
      });

      const onlineListener = onValue(onlineRef, (snapshot) => {
        const data = snapshot.val() || {};
        setOnlineUsers(Object.keys(data));
      });

      return () => {
        off(typingRef, "value", typingListener);
        off(onlineRef, "value", onlineListener);
      };
    }
  }, [user, chatId, status]);

  /**
   * Memoized sendMessage Function
   */
  const sendMessage = useCallback(
    async (text, type) => {
      if (!user) return;

      let chatid = chatId || localStorage.getItem("chatId"); // ✅ Get chatId from localStorage if needed

      if (!chatid) {
        console.error("Error: chatId is not set!");
        return;
      }

      console.log(`Sending message to chat ${chatid}, type: ${type}`, text);
      const messagesRef = ref(database, `messages/${chatid}/`);

      try {
        const newMessageRef = await push(messagesRef, {
          content: text,
          type: type || "text",
          author: user.uid,
          created_at: new Date().toISOString(),
          updated_at: null,
          is_edited: false,
          status: MSG_SENT,
        });

        console.log("Message sent with key:", newMessageRef.key);

        // ✅ Ensure chatId exists before updating chat document
        try {
          console.log("Updating last message in chat document");
          await updateOne("chats", chatid, {
            lastMessage: type === "text" ? text : `Sent a ${type}`,
            lastMessageAuthor: user.uid,
            lastMessageTime: new Date(),
            unread: 1,
          });

          // Check if recipient is offline and has persona enabled
          const isRecipientOnline = onlineUsers.includes(recipientId);
          if (recipientHasPersonaEnabled && type === "text") {
            console.log("Recipient is offline and has persona enabled, generating AI response");
            try {
              // Create chat history array for context
              const chatHistorySnapshot = await get(query(messagesRef, limitToLast(10)));
              const chatHistoryData = chatHistorySnapshot.val() || {};

              const chatHistory = Object.values(chatHistoryData)
                .filter(msg => msg.type === "text")
                .map(msg => ({
                  role: msg.author === user.uid ? "user" : "assistant",
                  content: msg.content,
                }));

              // Add the current message
              chatHistory.push({
                role: "user",
                content: text
              });

              // Call the AI endpoint to get a response
              console.log("beinng called");
              const response = await fetch(`/api/users/persona/test?id=${recipientId}`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  message: text,
                  chatHistory: chatHistory,
                }),
              });

              const data = await response.json();

              // Send the AI response
              if (data && data.message) {
                // Log for debugging
                console.log("AI response in sendMessage:", data.message);

                // Extract content correctly based on message structure
                let messageContent;
                if (typeof data.message === 'string') {
                  messageContent = data.message;
                } else if (data.message.content) {
                  messageContent = data.message.content;
                } else {
                  console.error("Unexpected message format:", data.message);
                  return; // Don't process invalid message formats
                }

                const BOT_DELAY_MS = 5000;
                console.log("💬 [AI] Pushing bot message");
                setTimeout(async () => {
                  console.log("💬 [AI] Pushing bot message");
                  await push(messagesRef, {
                    content: messageContent,
                    type: "text",
                    author: recipientId,
                    created_at: new Date().toISOString(),
                    updated_at: null,
                    is_edited: false,
                    status: MSG_SENT,
                    isAI: true,
                  });
                  await updateOne("chats", chatid, {
                    lastMessage: messageContent,
                    lastMessageAuthor: recipientId,
                    lastMessageTime: new Date(),
                    unread: 1,
                  });
                  // clear the bot typing flag
                  console.log("💬 [AI] Clearing bot typing…");
                  writeTyping(recipientIdRef.current, false);
                }, BOT_DELAY_MS);

                console.log("Extracted message content:", messageContent);

                // const aiMessageRef = await push(messagesRef, {
                //   content: messageContent,
                //   type: "text",
                //   author: recipientId,
                //   created_at: new Date().toISOString(),
                //   updated_at: null,
                //   is_edited: false,
                //   status: MSG_SENT,
                //   isAI: true,
                // });

                // console.log("AI message sent with key:", aiMessageRef.key);

                // Update chat document with AI response
                // await updateOne("chats", chatid, {
                //   lastMessage: messageContent,
                //   lastMessageAuthor: recipientId,
                //   lastMessageTime: new Date(),
                //   unread: 1,
                // });
              }
            } catch (error) {
              console.error("Error generating AI response:", error);
            }
          }
        } catch (error) {
          console.error("Error updating chat document:", error);
        }

        return newMessageRef.key;
      } catch (error) {
        console.error("Error sending message:", error);
        throw error;
      }
    },
    [chatId, user, recipientId, onlineUsers, recipientHasPersonaEnabled, writeTyping]
  );


  /**
   * Typing Indicator Function
   */
  const setTyping = useCallback(
    (isTyping) => {
      if (!user || !chatId) return;

      console.log(`Setting typing status to ${isTyping} for user ${user.uid} in chat ${chatId}`);
      try {
        const typingRef = ref(database, `typing/${chatId}/${user.uid}`);
        set(typingRef, isTyping);

        // Auto-reset typing status after 10 seconds
        if (isTyping) {
          setTimeout(() => {
            const typingRef = ref(database, `typing/${chatId}/${user.uid}`);
            set(typingRef, false);
          }, 10000);
        }
      } catch (error) {
        console.error("Error setting typing status:", error);
      }
    },
    [chatId, user]
  );

  // Fetch recipient persona settings
  useEffect(() => {
    const fetchRecipientPersonaSettings = async () => {
      if (!recipientId) return;

      try {
        console.log(`Fetching persona settings for recipient: ${recipientId}`);
        const response = await fetch(`/api/users/persona?id=${recipientId}`);
        const data = await response.json();

        console.log("Recipient persona settings FULL DATA:", data);
        console.log("Persona enabled:", data.enablePersona === true ? "YES" : "NO");
        console.log("Personality type:", data.personality || "not set");
        console.log("Custom prompt:", data.extraPrompt || "not set");

        setRecipientHasPersonaEnabled(data.enablePersona === true);
      } catch (error) {
        console.error("Error fetching recipient persona settings:", error);
        setRecipientHasPersonaEnabled(false);
      }
    };

    fetchRecipientPersonaSettings();
  }, [recipientId]);

  /**
   * Memoized Context Value
   */
  const contextValue = useMemo(
    () => ({
      messages,
      sendMessage,
      typingUsers,
      setTyping,
      writeTyping,
      onlineUsers,
      setChatId,
      recipientId,
      recipientName,
      setRecipientName,
      setUrl,
      loading,
      url,
      recipientHasPersonaEnabled,
    }),
    [
      messages,
      sendMessage,
      typingUsers,
      setTyping,
      onlineUsers,
      recipientId,
      recipientName,
      url,
      recipientHasPersonaEnabled,
    ]
  );

  return (
    <ChatContext.Provider value={contextValue}>{children}</ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);