// controllers/demoChatController.js

import {
    collection,
    doc,
    setDoc,
    increment,
    getDoc,
  } from "firebase/firestore";
  import { firestore } from "../config/firebase";
  
  const demoChatController = {
    /**
     * createChat: Called by POST /api/demo/chat
     *   - Creates a new document under “demoChats/{autoId}” 
     *   - Initializes metadata fields for a public/demo chat
     */
    createChat: async (chatData) => {
      try {
        // Generate a new document reference in "demoChats"
        const chatRef = doc(collection(firestore, "demoChats"));
  
        // Prepare initial metadata payload
        const initialPayload = {
          // You can store any demo-specific data from chatData if needed,
          // or omit fields not relevant for a guest chat.
          createdAt: new Date(),
          lastMessage: "",
          lastMessageAuthor: "",
          lastMessageTime: new Date(),
          unread: 0,
        };
  
        // Create the Firestore document
        await setDoc(chatRef, initialPayload);
        return chatRef.id;
      } catch (error) {
        throw new Error(`Error creating demo chat: ${error.message}`);
      }
    },
  
    /**
     * getChat: Called by GET /api/demo/chat?id=chatId
     *   - Retrieves the metadata for “demoChats/{chatId}”
     */
    getChat: async (chatId) => {
      try {
        const chatRef = doc(firestore, "demoChats", chatId);
        const snapshot = await getDoc(chatRef);
        if (snapshot.exists()) {
          return snapshot.data();
        }
        return null;
      } catch (e) {
        console.error(e);
        throw new Error("Cannot get demo chat data.");
      }
    },
  
    /**
     * updateLastMessage: 
     *   - Increments the unread count and updates last message fields
     *   - Mirrors normal chat logic but on "demoChats/{chatId}"
     */
    updateLastMessage: async (chatId, message, author = "") => {
      try {
        const chatRef = doc(firestore, "demoChats", chatId);
        await setDoc(
          chatRef,
          {
            lastMessage: message,
            lastMessageAuthor: author,
            lastMessageTime: new Date(),
            unread: increment(1),
          },
          { merge: true }
        );
      } catch (error) {
        throw new Error(`Error updating last demo message: ${error.message}`);
      }
    },
  
    /**
     * resetUnreadCount:
     *   - Sets the unread counter back to 0 for “demoChats/{chatId}”
     */
    resetUnreadCount: async (chatId) => {
      try {
        const chatRef = doc(firestore, "demoChats", chatId);
        await setDoc(
          chatRef,
          {
            unread: 0,
          },
          { merge: true }
        );
      } catch (error) {
        throw new Error(`Error resetting demo unread count: ${error.message}`);
      }
    },
  };
  
  export default demoChatController;
  