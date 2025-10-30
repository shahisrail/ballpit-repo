// app/controllers/demoUserController.js

import {
  collection,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  updateDoc
} from "firebase/firestore";
import { firestore } from "../config/firebase";

/**
 * This controller manages “demoUsers” (in their own Firestore collection).
 * 
 * Each demo user document lives under “demoUsers/{uid}” and has only the
 * minimal fields needed for Avatar.jsx, persona lookups, etc.
 */
const demoUserController = {
  /**
   * createDemoUser: Called by POST /api/demo/users
   *   - Expects JSON body: { uid?: string, name: string, avatar?: string, personaSetting?: {...} }
   *   - If uid is provided, uses that; otherwise auto‐generates one via Firestore doc().id
   *   - Writes into “demoUsers/{uid}”
   *   - Returns the final uid
   */
  createDemoUser: async (userData, providedId) => {
    try {
      // If a specific demo‐ID is provided, use that; otherwise let Firestore auto‐generate.
      let userRef;
      let finalUid;

      if (providedId) {
        // Use providedId, but create a doc with that ID
        finalUid = providedId;
        userRef = doc(firestore, "demoUsers", finalUid);
      } else {
        // Auto‐generate a new Firestore ID
        userRef = doc(collection(firestore, "demoUsers"));
        finalUid = userRef.id;
      }

      // Build the payload. Only store minimal fields for demo users.
      // You can expand this as needed (e.g. adding personaSetting, createdAt, etc.)
      const payload = {
        uid: finalUid,
        name: userData.name || `Demo User ${finalUid}`,
        creatorId: userData.creatorId,    // ← store who created it
        avatar:
          userData.avatar ||
          "https://example.com/default-avatar.png", // replace with your default demo avatar
        personaSetting: userData.personaSetting || {},  // ← important!
        createdAt: new Date(),
      };

      console.log("payload: ", payload);

      await setDoc(userRef, payload);
      return finalUid;
    } catch (error) {
      throw new Error(`Error creating demo user: ${error.message}`);
    }
  },

  /**
   * getDemoUser: Called by GET /api/demo/users?id=<uid>
   *   - Looks under “demoUsers/{uid}” and returns its data, or null if not found
   */
  getDemoUser: async (userId) => {
    try {
      const userRef = doc(firestore, "demoUsers", userId);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        throw new Error("Demo user not found");
      }
      return snap.data();
    } catch (error) {
      throw new Error(`Error retrieving demo user: ${error.message}`);
    }
  },

  /**
   * getAllDemoUsers: Called by GET /api/demo/users?id=all
   *   - Returns an array of all documents under “demoUsers/”
   */
  getAllDemoUsers: async () => {
    try {
      const usersCol = collection(firestore, "demoUsers");
      const snapshot = await getDocs(usersCol);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      throw new Error(`Error retrieving all demo users: ${error.message}`);
    }
  },

  /**
   * updateDemoUser: Called by PUT /api/demo/users?id=<uid>
   *   - Applies any fields in updateData to “demoUsers/{uid}”
   */
  updateDemoUser: async (userId, updateData) => {
    try {
      const userRef = doc(firestore, "demoUsers", userId);
      await updateDoc(userRef, {
        ...updateData,
        updatedAt: new Date(),
      });
      return { uid: userId, ...updateData };
    } catch (error) {
      throw new Error(`Error updating demo user: ${error.message}`);
    }
  },

  /**
   * deleteDemoUser: Called by DELETE /api/demo/users?id=<uid>
   *   - Deletes the “demoUsers/{uid}” document
   */
  deleteDemoUser: async (userId) => {
    try {
      const userRef = doc(firestore, "demoUsers", userId);
      await deleteDoc(userRef);
      return { message: "Demo user deleted successfully" };
    } catch (error) {
      throw new Error(`Error deleting demo user: ${error.message}`);
    }
  },
};

export default demoUserController;
