import { doc, getDoc, collection, getDocs, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { firestore } from '../config/firebase';

const giftController = {
    // Get a gift by ID
    getGift: async (giftId) => {
        try {
            const giftDocRef = doc(firestore, 'gifts', giftId); // Reference to the specific gift document
            const giftDoc = await getDoc(giftDocRef);
            if (giftDoc.exists()) {
                return { id: giftDoc.id, ...giftDoc.data() }; // Return the gift data
            } else {
                throw new Error('Gift not found'); // Throw an error if the gift does not exist
            }
        } catch (error) {
            throw new Error(`Error retrieving gift: ${error.message}`); // Handle errors
        }
    },

    // Get all gifts
    getAllGifts: async () => {
        try {
            const giftsCollection = collection(firestore, 'gifts'); // Reference to the gifts collection
            const giftsSnapshot = await getDocs(giftsCollection); // Get all documents in the collection
            return giftsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })); // Return an array of gifts
        } catch (error) {
            throw new Error(`Error retrieving gifts: ${error.message}`); // Handle errors
        }
    },

    // Create a new gift
    createGift: async (giftData) => {
        try {
            const giftDocRef = doc(collection(firestore, 'gifts')); // Create a new document reference
            await setDoc(giftDocRef, {
                name: giftData.name,
                avatar: giftData.avatar,
                cost: giftData.cost || 0,
                createdAt: new Date(),
                updatedAt: new Date(),
            }); // Set the document with the provided data
            return { id: giftDocRef.id, ...giftData }; // Return the created gift data
        } catch (error) {
            throw new Error(`Error creating gift: ${error.message}`); // Handle errors
        }
    },

    // Update an existing gift
    updateGift: async (giftId, updateData) => {
        try {
            const giftDocRef = doc(firestore, 'gifts', giftId); // Reference to the specific gift document
            await updateDoc(giftDocRef, {
                ...updateData,
                updatedAt: new Date(), 
            }); 
            
            return { id: giftId, ...updateData }; // Return the updated gift data
        } catch (error) {
            throw new Error(`Error updating gift: ${error.message}`); // Handle errors
        }
    }, 

    // Delete a gift
    deleteGift: async (giftId) => {
        try {
            const giftDocRef = doc(firestore, 'gifts', giftId); // Reference to the specific gift document
            await deleteDoc(giftDocRef); // Delete the document
            return { message: 'Gift deleted successfully' }; // Return a success message
        } catch (error) {
            throw new Error(`Error deleting gift: ${error.message}`); // Handle errors
        }
    },
};

export default giftController;