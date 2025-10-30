import { get, onValue, ref } from "firebase/database";
import { database, firestore } from "../config/firebase";
import {
  collection,
  doc,
  setDoc,
  increment,
  query,
  getDoc,
  where,
  getDocs,
} from "firebase/firestore";
import { promisify } from "util";
const onValuePromise = promisify(onValue);

const chatController = {
  createchat: async (chatData) => {
    try {
      // Check if chat already exists between these users
      const chatsRef = collection(firestore, "chats");
      const existingChats = query(
        chatsRef,
        where("users", "array-contains", chatData.creator)
      );
      const snapshot = await getDocs(existingChats);

      // If chat exists between these users, return existing chat id
      let existingChat = null;
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.users.includes(chatData.receiver)) {
          existingChat = doc.id;
        }
      });

      if (existingChat) {
        return existingChat;
      }

      // Create new chat if none exists
      const chatRef = doc(collection(firestore, "chats"));
      let user = [];
      user.push(chatData.creator);
      user.push(chatData.receiver);
      await setDoc(chatRef, {
        users: user,
        unread: 0,
        createdAt: new Date(),
        lastMessage: "",
        lastMessageAuthor: "",
        lastMessageTime: new Date(),
      });
      return chatRef.id;
    } catch (error) {
      throw new Error(`Error creating chat: ${error.message}`);
    }
  },

  getChat: async (chatId) => {
    try {
      const chatsRef = doc(firestore, `chats/${chatId}`);
      const snapshot = await getDoc(chatsRef);
      if (snapshot.exists()) {
        return snapshot.data();
      }
      return null;
    } catch (e) {
      console.log(e);
      throw new Error("Cannot get chat data.");
    }
  },

  createStory: async (storyData) => {
    try {
      const storyRef = doc(collection(firestore, "stories"));
      await setDoc(storyRef, {
        author: storyData.author,
        slides: storyData.slides,
        createdAt: new Date(),
      });
      return storyRef.id;
    } catch (error) {
      throw new Error(`Error creating chat: ${error.message}`);
    }
  },

  updateLastMessage: async (chatId, message, user) => {
    try {
      const chatRef = doc(firestore, "chats", chatId);
      await setDoc(
        chatRef,
        {
          lastMessage: message,
          lastMessageAuthor: user.uid,
          lastMessageTime: new Date(),
          unread: increment(1),
        },
        { merge: true }
      );
    } catch (error) {
      throw new Error(`Error updating last message: ${error.message}`);
    }
  },

  resetUnreadCount: async (chatId) => {
    try {
      const chatRef = doc(firestore, "chats", chatId);
      await setDoc(
        chatRef,
        {
          unread: 0,
        },
        { merge: true }
      );
    } catch (error) {
      throw new Error(`Error resetting unread count: ${error.message}`);
    }
  },
};

export default chatController;
