// Firebase Data Read Functions
// Add these to app.js or use in browser console

// Read all complaints from Firebase
async function readComplaintsFromFirebase() {
    if (!firestoreDb) {
        console.error('Firebase not initialized');
        return;
    }

    try {
        const { collection, getDocs } = window.firebaseModules;
        const complaintsRef = collection(firestoreDb, 'complaints');
        const snapshot = await getDocs(complaintsRef);

        const complaints = [];
        snapshot.forEach(doc => {
            complaints.push({
                firebaseId: doc.id,
                ...doc.data()
            });
        });

        console.log('Total complaints:', complaints.length);
        console.table(complaints);
        return complaints;
    } catch (error) {
        console.error('Error reading complaints:', error);
    }
}

// Read all users from Firebase
async function readUsersFromFirebase() {
    if (!firestoreDb) {
        console.error('Firebase not initialized');
        return;
    }

    try {
        const { collection, getDocs } = window.firebaseModules;
        const usersRef = collection(firestoreDb, 'users');
        const snapshot = await getDocs(usersRef);

        const users = [];
        snapshot.forEach(doc => {
            users.push({
                firebaseId: doc.id,
                ...doc.data()
            });
        });

        console.log('Total users:', users.length);
        console.table(users);
        return users;
    } catch (error) {
        console.error('Error reading users:', error);
    }
}

// Read complaints by status
async function readComplaintsByStatus(status) {
    if (!firestoreDb) {
        console.error('Firebase not initialized');
        return;
    }

    try {
        const { collection, query, where, getDocs } = window.firebaseModules;
        const complaintsRef = collection(firestoreDb, 'complaints');
        const q = query(complaintsRef, where('status', '==', status));
        const snapshot = await getDocs(q);

        const complaints = [];
        snapshot.forEach(doc => {
            complaints.push({
                firebaseId: doc.id,
                ...doc.data()
            });
        });

        console.log(`Complaints with status "${status}":`, complaints.length);
        console.table(complaints);
        return complaints;
    } catch (error) {
        console.error('Error reading complaints:', error);
    }
}

// Read complaints by trade
async function readComplaintsByTrade(trade) {
    if (!firestoreDb) {
        console.error('Firebase not initialized');
        return;
    }

    try {
        const { collection, query, where, getDocs } = window.firebaseModules;
        const complaintsRef = collection(firestoreDb, 'complaints');
        const q = query(complaintsRef, where('trade_type', '==', trade));
        const snapshot = await getDocs(q);

        const complaints = [];
        snapshot.forEach(doc => {
            complaints.push({
                firebaseId: doc.id,
                ...doc.data()
            });
        });

        console.log(`Complaints for trade "${trade}":`, complaints.length);
        console.table(complaints);
        return complaints;
    } catch (error) {
        console.error('Error reading complaints:', error);
    }
}

// Usage Examples:
// readComplaintsFromFirebase()
// readUsersFromFirebase()
// readComplaintsByStatus('Pending')
// readComplaintsByTrade('Plumber')
