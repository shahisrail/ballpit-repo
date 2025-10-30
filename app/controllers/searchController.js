import { firestore } from '../config/firebase';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';

const searchController = {

    // Get transactions for a specific user
    search: async (userId) => {
        try {
            const searchsCollection = collection(firestore, 'users'); // Reference to the transactions collection
            const searchSnapshot = await getDocs(searchsCollection); 
            const search = searchSnapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() }))
                .filter(doc => doc.name && doc.name.toLowerCase().includes(userId.toLowerCase())); 
            return search;
        } catch (error) {
            throw new Error(`Error retrieving transactions: ${error.message}`); // Handle errors
        }
    },

};

export default searchController;