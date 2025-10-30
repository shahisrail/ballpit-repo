import { firestore } from '../config/firebase';
import { collection, doc, setDoc, getDoc, getDocs, query, where } from 'firebase/firestore';

const transactionController = {
    // Create a new transaction
    createTransaction: async (transactionData) => {
        try {
            const transactionRef = doc(collection(firestore, 'transactions')); // Create a new document reference
            await setDoc(transactionRef, {
                sender: transactionData.sender,
                receiver: transactionData.receiver,
                amount: transactionData.amount,
                type: transactionData.type,
                gift: transactionData.gift,
                cost: transactionData.cost || 0,
                email: transactionData.email,
                createdAt: new Date(),
            });
            return transactionRef.id; // Return the ID of the created transaction
        } catch (error) {
            throw new Error(`Error creating transaction: ${error.message}`); // Handle errors
        }
    },

    // Get transactions for a specific user
    getTransactions: async (userId) => {
        try {
            const transactionsCollection = collection(firestore, 'transactions'); // Reference to the transactions collection
            const q = query(transactionsCollection, where('receiver', '==', userId)); // Query for transactions by sender
            const transactionsSnapshot = await getDocs(q); // Get the documents
            const transactions = transactionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            const transactionsWithSenderDetails = await Promise.all(transactions.map(async (transaction) => {
                if (transaction.sender) {
                    const usersRef = collection(firestore, 'users');
                    const q = query(usersRef, where('uid', '==', transaction.sender));
                    const querySnapshot = await getDocs(q);
                    if (querySnapshot.empty) {
                        throw new Error('User not found');
                    }

                    const senderUser = querySnapshot.docs[0];
                    const giftDocRef = doc(firestore, 'gifts', transaction.gift); // Reference to the specific gift document
                    const giftDoc = await getDoc(giftDocRef);
                    return {
                        ...transaction,
                        sender: senderUser.exists() ? { id: senderUser.id, ...senderUser.data() } : null,
                        gift: giftDoc.exists() ? { id: giftDoc.id, ...giftDoc.data() } : null
                    };
                }
                else {
                    return {
                        ...transaction,
                        sender: null,
                    };
                }
            }
            ));
            return transactionsWithSenderDetails; // Return an array of transactions
        } catch (error) {
            throw new Error(`Error retrieving transactions: ${error.message}`); // Handle errors
        }
    },

    getAllTransactions: async () => {
        try {
            const transactionsCollection = collection(firestore, 'transactions');
            const transactionsSnapshot = await getDocs(transactionsCollection); // Get all documents in the collection
            const transactions = transactionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            const transactionsWithSenderDetails = await Promise.all(transactions.map(async (transaction) => {
                const senderUser = await getDoc(doc(firestore, 'users', transaction.sender));
                return {
                    ...transaction,
                    sender: senderUser.exists() ? { id: senderUser.id, ...senderUser.data() } : null,
                };
            }));
            return transactionsWithSenderDetails;
        } catch (error) {
            throw new Error(`Error retrieving transactions: ${error.message}`); // Handle errors
        }
    },
};

export default transactionController;