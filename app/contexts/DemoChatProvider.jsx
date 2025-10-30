// app/contexts/DemoChatProvider.js
"use client";

import {
    ref,
    onValue,
    push,
    set as rtdbSet,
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
import { auth, database, firestore } from "@/app/config/firebase";
import { collection, getDocs, where } from "firebase/firestore";
import { getById, updateOne } from "../utils/firebase/firestore";

const DemoChatContext = createContext();

export const MSG_SENT = 0;
export const MSG_READ = 1;

export const DemoChatProvider = ({ children, chatId, guest, host }) => {
    const [messages, setMessages] = useState([]);
    const [typingUsers, setTypingUsers] = useState([]);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [recipientName, setRecipientName] = useState(`Guest Room: ${chatId}`);
    const [recipientId, setRecipientId] = useState(chatId);
    const [loading, setLoading] = useState(false);
    const processedKeys = useRef(new Set());
    const [recipientHasPersonaEnabled, setRecipientHasPersonaEnabled] = useState(true);

    const mountTimeRef = useRef(Date.now());

    console.log("chat id: ", chatId);


    useEffect(() => {
        if (!chatId) return;


        // ── Fetch the demo-user’s record so we can show its real name ──
        (async () => {
            try {
                const demoUser = await getById("demoUsers", chatId);
                if (demoUser?.name) {
                    setRecipientName(demoUser.name);
                }
            } catch (e) {
                console.warn("Could not load demoUser for name:", e);
            }
        })();

        console.log(`Initializing DEMO chat with ID: ${chatId}`);
        const messagesRef = ref(database, `demoMessages/${chatId}`);

        const fetchInitialMessages = async () => {
            setLoading(true);
            try {
                const snap = await get(query(messagesRef, limitToLast(30)));
                const data = snap.val() || {};

                // turn into an array
                const list = Object.entries(data).map(([key, msg]) => {
                    const isFromGuest = msg.author === `guest-${chatId}`;
                    const isFromHost = msg.author === `demo-${chatId}`;
                    const isAI = !!msg.isAI;

                    // who “am I”?
                    const isMe = guest ? isFromGuest : isFromHost;

                    return {
                        id: key,
                        isMe,
                        type: msg.type || 'text',
                        time: msg.created_at,
                        content: msg.content,
                        isAI,
                    };
                });

                processedKeys.current = new Set(Object.keys(data));
                setMessages(list);

                // zero out unread…
                const meta = await getById("demoChats", chatId).catch(() => null);
                if (meta?.unread) await updateOne("demoChats", chatId, { unread: 0 });
            } catch (e) {
                console.error("Error fetching initial messages:", e);
            } finally {
                setLoading(false);
            }
        };


        fetchInitialMessages();

        // Listen for child_added under `demoMessages/{chatId}`
        const handleNewMessage = async (snapshot) => {
            const key = snapshot.key;
            if (processedKeys.current.has(key)) return;
            processedKeys.current.add(key);

            const msg = snapshot.val();
            const ts = new Date(msg.created_at).getTime();
            if (ts <= mountTimeRef.current) return;

            const isFromGuest = msg.author === `guest-${chatId}`;
            const isFromHost = msg.author === `demo-${chatId}`;
            const isAI = !!msg.isAI;

            // 1) Show the message in **every** tab
            setMessages(prev => [
                ...prev,
                {
                    id: key,
                    isMe: guest ? isFromGuest : isFromHost,
                    type: msg.type || 'text',
                    time: msg.created_at,
                    content: msg.content,
                    isAI,
                }
            ]);

            // 2) If **I’m** the guest tab, and **this** message is a **guest**-authored, non-AI text…
            if (
                guest &&
                isFromGuest &&
                !isAI &&
                msg.type === "text" &&
                recipientHasPersonaEnabled
            ) {
                console.log("→ Guest tab: triggering AI reply…");
                await new Promise(r => setTimeout(r, 5000));  // wait
                setTyping(true, `demo-${chatId}`);
                await new Promise(r => setTimeout(r, 7000));  // wait

                // build context and call your API…
                const lastSnap = await get(query(messagesRef, limitToLast(10)));
                const history = Object.values(lastSnap.val() || {})
                    .filter(m => m.type === "text")
                    .map(m => ({ role: "user", content: m.content }));

                const res = await fetch(`/api/users/persona/test?id=${chatId}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ message: msg.content, chatHistory: history }),
                });
                const { message: aiMessage } = await res.json();

                if (aiMessage) {
                    await push(messagesRef, {
                        content: typeof aiMessage === "string" ? aiMessage : aiMessage.content,
                        type: "text",
                        author: `demo-${chatId}`,
                        created_at: new Date().toISOString(),
                        isAI: true,
                        status: MSG_SENT,
                    });
                    await updateOne("demoChats", chatId, {
                        lastMessage: aiMessage,
                        lastMessageAuthor: `demo-${chatId}`,
                        lastMessageTime: new Date(),
                        unread: 1,
                    });
                }
                setTyping(false, `guest-${chatId}`);
            }

            // 3) finally reset unread
            await updateOne("demoChats", chatId, { unread: 0 }).catch(() => { });
        };


        const childAddedListener = onChildAdded(messagesRef, handleNewMessage);
        return () => off(messagesRef, "child_added", childAddedListener);
    }, [chatId, recipientHasPersonaEnabled]);

    /**
     * Typing indicator (optional)
     */
    useEffect(() => {
        if (!chatId) return;

        const typingRef = ref(database, `demoTyping/${chatId}`);
        const onlineRef = ref(database, "demoOnline");

        const typingListener = onValue(typingRef, (snapshot) => {
            const data = snapshot.val() || {};
            const ids = Object.entries(data)
                .filter(([, v]) => v === true)
                .map(([uid]) => uid);
            setTypingUsers(ids);
        });

        const onlineListener = onValue(onlineRef, (snapshot) => {
            const data = snapshot.val() || {};
            setOnlineUsers(Object.keys(data));
        });

        return () => {
            off(typingRef, "value", typingListener);
            off(onlineRef, "value", onlineListener);
        };
    }, [chatId]);

    /**
     * sendMessage() → writes to `demoMessages/{chatId}`
     */
    const sendMessage = useCallback(
        async (text, type = "text") => {
            if (!chatId) {
                console.error("Demo Chat ID not set!");
                return;
            }
            console.log(`  → Demo sendMessage: [${type}] ${text}`);
            const messagesRef = ref(database, `demoMessages/${chatId}/`);
            try {
                let author;
                if (guest) {
                    author = `guest-${chatId}`;
                } else {
                    author = `demo-${chatId}`;
                }
                const newMsgRef = await push(messagesRef, {
                    content: text,
                    type,
                    author: author,
                    created_at: new Date().toISOString(),
                    isAI: false,
                    status: MSG_SENT,
                });
                console.log("  → Demo message pushed with key:", newMsgRef.key);

                let lastMessageAuthor;
                if (guest) {
                    lastMessageAuthor = `demo-${chatId}`;
                } else {
                    lastMessageAuthor = `guest-${chatId}`;
                }

                await updateOne("demoChats", chatId, {
                    lastMessage: type === "text" ? text : `Sent a ${type}`,
                    lastMessageAuthor: lastMessageAuthor,
                    lastMessageTime: new Date(),
                    unread: 1,
                });
            } catch (err) {
                console.error("  → Error pushing demo message:", err);
            }
        },
        [chatId]
    );

    /**
     * setTyping() writes under `demoTyping/{chatId}/{guestId}`
     */
    const setTyping = useCallback(
        (isTyping, guestId) => {
            if (!chatId || !guestId) return;
            console.log(`  → Demo setTyping: ${guestId} → ${isTyping}`);
            const typingRef = ref(database, `demoTyping/${chatId}/${guestId}`);
            rtdbSet(typingRef, isTyping);
            if (isTyping) {
                setTimeout(() => {
                    rtdbSet(typingRef, false);
                }, 10000);
            }
        },
        [chatId]
    );

    /**
     * Optionally fetch persona settings for the demo bot
     */
    useEffect(() => {
        if (!chatId) return;
        (async () => {
            try {
                // Load the demoUsers/{chatId} doc
                const du = await getById("demoUsers", chatId);
                // Flip on/off based on their saved setting
                setRecipientHasPersonaEnabled(
                    Boolean(du?.personaSetting?.enablePersona)
                );
            } catch (e) {
                console.warn("Could not load personaSetting:", e);
                setRecipientHasPersonaEnabled(false);
            }
        })();
    }, [chatId]);

    const contextValue = useMemo(
        () => ({
            messages,
            sendMessage,
            typingUsers,
            setTyping,
            onlineUsers,
            recipientId,
            recipientName,
            loading,                  // make sure this is updated correctly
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
            loading,
            recipientHasPersonaEnabled,
        ]
    );

    return (
        <DemoChatContext.Provider value={contextValue}>
            {children}
        </DemoChatContext.Provider>
    );
};

export const useDemoChat = () => useContext(DemoChatContext);
