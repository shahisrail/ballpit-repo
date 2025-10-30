import { firestore } from '../config/firebase';
import { doc, getDoc, collection, getDocs, setDoc, updateDoc, deleteDoc } from "firebase/firestore";

const interestController = {
    // Create a new interest
    createInterest: async (interestData) => {
        try {
            const interestRef = doc(collection(firestore, 'interests')); // Create a new document reference
            await setDoc(interestRef, {
                emoji: interestData.emoji,
                name: interestData.name,
                createdAt: new Date(),
            });
            return interestRef.id; // Return the ID of the created interest
        } catch (error) {
            throw new Error(`Error creating interest: ${error.message}`); // Handle errors
        }
    },

    getInterests: async (Id) => {
        try {
            const giftDocRef = doc(firestore, 'interests', Id); // Reference to the specific gift document
            const giftDoc = await getDoc(giftDocRef);
            if (giftDoc.exists()) {
                return { id: giftDoc.id, ...giftDoc.data() }; // Return the gift data
            } else {
                throw new Error('Interests not found'); // Throw an error if the gift does not exist
            }
        } catch (error) {
            throw new Error(`Error retrieving interests: ${error.message}`); // Handle errors
        }
    },

    // Get all gifts
    getAllInterests: async () => {
        try {
            const interestsCollection = collection(firestore, 'interests'); // Reference to the gifts collection
            const interestsSnapshot = await getDocs(interestsCollection); // Get all documents in the collection
            
            return interestsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })); // Return an array of gifts
        } catch (error) {
            throw new Error(`Error retrieving interests: ${error.message}`); // Handle errors
        }
    },

    updateInterest: async (interestId, updateData) => {
        try {
            const interestDocRef = doc(firestore, 'interests', interestId); // Reference to the specific interest document
            await updateDoc(interestDocRef, {
                ...updateData,
                updatedAt: new Date(),
            });
            return { id: interestId, ...updateData };
        } catch (error) {
            throw new Error(`Error updating interest: ${error.message}`); // Handle errors
        }
    },

    // Delete a interest
    deleteInterest: async (interestId) => {
        try {
            const interestDocRef = doc(firestore, 'interests', interestId); // Reference to the specific interest document
            await deleteDoc(interestDocRef); // Delete the document
            return { message: 'interest deleted successfully' }; // Return a success message
        } catch (error) {
            throw new Error(`Error deleting interest: ${error.message}`); // Handle errors
        }
    },
};

export default interestController;