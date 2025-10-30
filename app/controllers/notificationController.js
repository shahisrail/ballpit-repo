import { firestore } from '../config/firebase';
import { collection, doc, setDoc, getDoc, getDocs, query, where, updateDoc } from 'firebase/firestore';

const notificationController = {
    // Create a new notification
    createNotification: async (notificationData) => {
        try {
            const notificationRef = doc(collection(firestore, 'notifications')); // Create a new document reference
            await setDoc(notificationRef, {
                sender: notificationData.sender || "",
                receiver: notificationData.receiver,
                type: notificationData.type || false,
                createdAt: new Date(),
                isRead: false,
                coin: notificationData.coin
            });
            return notificationRef.id; // Return the ID of the created notification
        } catch (error) {
            throw new Error(`Error 7 notification: ${error.message}`); // Handle errors
        }
    },

    // Get all notifications for a specific user
    getNotifications: async (userId) => {
        try {
            const notificationsCollection = collection(firestore, 'notifications');
            const q = query(notificationsCollection, where('receiver', '==', userId));
            const notificationsSnapshot = await getDocs(q);
            const notifications = notificationsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Optionally, fetch user details for sender
            const notificationsWithSenderDetails = await Promise.all(notifications.map(async (notification) => {
                if (notification.type) {
                    const usersRef = collection(firestore, 'users');
                    const q = query(usersRef, where('uid', '==', notification.sender));
                    const querySnapshot = await getDocs(q);
                    const userDoc = querySnapshot.docs[0];
                    return {
                        ...notification,
                        sender: userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } : null,
                    };
                }
                else {
                    return {
                        ...notification,
                        sender: "",
                    };
                }
            }));

            return notificationsWithSenderDetails;
        } catch (error) {
            throw new Error(`Error retrieving notifications: ${error.message}`);
        }
    },

    updateNotification: async (userId, updateData) => {
        try {
            const usersRef = collection(firestore, 'notifications');
            const q = query(usersRef, where('receiver', '==', userId));
            const querySnapshot = await getDocs(q);
            if (querySnapshot.empty) {
                throw new Error('User not found');
            }

            const updatePromises = querySnapshot.docs.map(doc =>
                updateDoc(doc.ref, {
                    ...updateData,
                    updatedAt: new Date(),
                })
            );

            return updatePromises;
        } catch (error) {
            throw new Error(`Error updating Notification: ${error.message}`);
        }
    },
};

export default notificationController;