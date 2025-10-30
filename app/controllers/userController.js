import { firestore } from "../config/firebase";
import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  writeBatch,
} from "firebase/firestore";

const userController = {
  // Create a new user
  createUser: async (userData, userId) => {
    try {
      const userRef = doc(collection(firestore, "users"));
      await setDoc(userRef, {
        name: userData.name,
        role: userData.role,
        gender: userData.gender || true,
        birthday: userData.birthday,
        description: userData.description,
        interests: Array.isArray(userData.interests) ? userData.interests : [],
        createdAt: new Date(),
        updatedAt: new Date(),
        likes: Array.isArray(userData.likes) ? userData.likes : [],
        gift: Array.isArray(userData.gift) ? userData.gift : [],
        hope: userData.hope,
        interested: userData.interested,
        location: userData.location,
        notificationstate: userData.notificationstate,
        coin: 0,
        uid: userId,
        free: false,
      });
      return userRef.id; // Return the ID of the created user
    } catch (error) {
      throw new Error(`Error creating user: ${error.message}`); // Handle errors
    }
  },

  // Get a user by ID
  getUser: async (userId) => {
    try {
      const usersRef = collection(firestore, "users");
      const q = query(usersRef, where("uid", "==", userId));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        throw new Error("User not found");
      }

      const userSnap = querySnapshot.docs[0]; // Get the first matching user
      const userData = userSnap.data();
      let like = [];
      if (Array.isArray(userData.likes)) {
        await Promise.all(
          userData.likes.map(async (userId) => {
            const likeSnap = await getDoc(doc(firestore, "users", userId));
            if (likeSnap.exists()) {
              like.push({ id: likeSnap.id, ...likeSnap.data() });
            }
          })
        );
      }
      let photos = [];
      if (Array.isArray(userData.photos)) {
        photos = [...photos, ...userData.photos];
      }

      let gift = [];
      if (Array.isArray(userData.gift)) {
        await Promise.all(
          userData.gift.map(async (giftId) => {
            const giftSnap = await getDoc(doc(firestore, "gifts", giftId.id));
            if (giftSnap.exists()) {
              gift.push({ id: giftSnap.id, ...giftSnap.data(), no: giftId.no });
            }
          })
        );
      }

      let interests = [];
      if (Array.isArray(userData.interests)) {
        await Promise.all(
          userData.interests.map(async (interestId) => {
            const interestSnap = await getDoc(
              doc(firestore, "interests", interestId)
            );
            if (interestSnap.exists()) {
              interests.push({ id: interestSnap.id, ...interestSnap.data() });
            }
          })
        );
      }
      return {
        ...userData,
        likes: like,
        gift: gift,
        interests: interests,
        photos: photos,
      };
    } catch (error) {
      throw new Error(`Error retrieving user: ${error.message}`); // Handle errors
    }
  },
  // Get all users
  getAllUsers: async () => {
    try {
      const usersCollection = collection(firestore, "users"); // Reference to the users collection
      const usersSnapshot = await getDocs(usersCollection); // Get all documents in the collection
      return usersSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })); // Return an array of users
    } catch (error) {
      throw new Error(`Error retrieving users: ${error.message}`); // Handle errors
    }
  },

  // Update a user
  updateUser: async (userId, updateData) => {
    try {
      const usersRef = collection(firestore, "users");
      const q = query(usersRef, where("uid", "==", userId));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        throw new Error("User not found");
      }

      const userDoc = querySnapshot.docs[0]; // Get the first matching document
      await updateDoc(doc(firestore, "users", userDoc.id), {
        ...updateData,
        updatedAt: new Date(),
      });
      return { id: userDoc.id, ...updateData };

    } catch (error) {
      throw new Error(`Error updating user: ${error.message}`);
    }
  },

  // Delete a user
  deleteUser: async (userId) => {
    try {
      // Get user document reference
      const userQuery = query(
        collection(firestore, "users"),
        where("uid", "==", userId)
      );
      const userSnapshot = await getDocs(userQuery);

      if (userSnapshot.empty) {
        throw new Error("User not found");
      }

      const userDoc = userSnapshot.docs[0];
      const user_id_db = userDoc.id;

      // Batch all delete operations
      const batch = writeBatch(firestore);

      // Delete user
      batch.delete(doc(firestore, "users", user_id_db));

      // Delete chats
      const chatSnapshot = await getDocs(
        query(
          collection(firestore, "chats"),
          where("users", "array-contains", userId)
        )
      );
      chatSnapshot.docs.forEach((chat) => {
        batch.delete(doc(firestore, "chats", chat.id));
      });

      // Update likes
      const usersWithLikesSnapshot = await getDocs(
        query(
          collection(firestore, "users"),
          where("likes", "array-contains", user_id_db)
        )
      );
      usersWithLikesSnapshot.docs.forEach((doc) => {
        const user = doc.data();
        const likes = user.likes.filter((id) => id !== user_id_db);
        batch.update(doc.ref, { likes });
      });

      // Delete stories
      const storySnapshot = await getDocs(
        query(collection(firestore, "stories"), where("author", "==", userId))
      );
      storySnapshot.docs.forEach((story) => {
        batch.delete(doc(firestore, "stories", story.id));
      });

      // Commit all changes atomically
      await batch.commit();

      return { message: "User and related documents deleted successfully" };
    } catch (error) {
      console.error("Delete user error:", error);
      throw new Error(`Error deleting user: ${error.message}`);
    }
  },
};

export default userController;
