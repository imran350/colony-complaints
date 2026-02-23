// Sync Service - Handles offline/online data synchronization
// Uses Firebase Firestore for cloud storage

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getFirestore, collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';

class SyncService {
    constructor() {
        this.db = null;
        this.isOnline = navigator.onLine;
        this.isSyncing = false;
        this.lastSyncTime = localStorage.getItem('lastSyncTime') || null;
        this.pendingChanges = JSON.parse(localStorage.getItem('pendingChanges') || '[]');
    }

    // Initialize Firebase
    async initialize(config) {
        try {
            const app = initializeApp(config);
            this.db = getFirestore(app);
            console.log('Firebase initialized successfully');
            return true;
        } catch (error) {
            console.error('Firebase initialization error:', error);
            return false;
        }
    }

    // Check if online
    updateOnlineStatus() {
        this.isOnline = navigator.onLine;
        return this.isOnline;
    }

    // Add change to pending queue (for offline mode)
    addPendingChange(type, collection, data) {
        const change = {
            id: Date.now() + Math.random(),
            type, // 'create', 'update', 'delete'
            collection,
            data,
            timestamp: new Date().toISOString()
        };
        this.pendingChanges.push(change);
        localStorage.setItem('pendingChanges', JSON.stringify(this.pendingChanges));
        console.log('Added to pending changes:', change);
    }

    // Sync complaints to cloud
    async syncComplaintsToCloud(complaints) {
        if (!this.db || !this.isOnline) {
            console.log('Cannot sync: offline or Firebase not initialized');
            return { success: false, error: 'Offline or not initialized' };
        }

        try {
            const complaintsRef = collection(this.db, 'complaints');
            let synced = 0;
            let errors = 0;

            for (const complaint of complaints) {
                try {
                    // Check if complaint exists in cloud
                    const q = query(complaintsRef, where('localId', '==', complaint.id));
                    const snapshot = await getDocs(q);

                    if (snapshot.empty) {
                        // Create new document
                        await addDoc(complaintsRef, {
                            ...complaint,
                            localId: complaint.id,
                            syncedAt: serverTimestamp()
                        });
                        synced++;
                    } else {
                        // Update existing document
                        const docRef = snapshot.docs[0].ref;
                        await updateDoc(docRef, {
                            ...complaint,
                            syncedAt: serverTimestamp()
                        });
                        synced++;
                    }
                } catch (err) {
                    console.error('Error syncing complaint:', complaint.id, err);
                    errors++;
                }
            }

            return { success: true, synced, errors };
        } catch (error) {
            console.error('Sync to cloud error:', error);
            return { success: false, error: error.message };
        }
    }

    // Sync users to cloud
    async syncUsersToCloud(users) {
        if (!this.db || !this.isOnline) {
            return { success: false, error: 'Offline or not initialized' };
        }

        try {
            const usersRef = collection(this.db, 'users');
            let synced = 0;

            for (const user of users) {
                try {
                    const q = query(usersRef, where('localId', '==', user.id));
                    const snapshot = await getDocs(q);

                    if (snapshot.empty) {
                        await addDoc(usersRef, {
                            ...user,
                            localId: user.id,
                            syncedAt: serverTimestamp()
                        });
                        synced++;
                    } else {
                        const docRef = snapshot.docs[0].ref;
                        await updateDoc(docRef, {
                            ...user,
                            syncedAt: serverTimestamp()
                        });
                        synced++;
                    }
                } catch (err) {
                    console.error('Error syncing user:', user.id, err);
                }
            }

            return { success: true, synced };
        } catch (error) {
            console.error('Sync users error:', error);
            return { success: false, error: error.message };
        }
    }

    // Pull data from cloud to local
    async pullFromCloud() {
        if (!this.db || !this.isOnline) {
            return { success: false, error: 'Offline or not initialized' };
        }

        try {
            const complaints = [];
            const users = [];

            // Get complaints
            const complaintsSnapshot = await getDocs(collection(this.db, 'complaints'));
            complaintsSnapshot.forEach(doc => {
                complaints.push({ firebaseId: doc.id, ...doc.data() });
            });

            // Get users
            const usersSnapshot = await getDocs(collection(this.db, 'users'));
            usersSnapshot.forEach(doc => {
                users.push({ firebaseId: doc.id, ...doc.data() });
            });

            return { success: true, complaints, users };
        } catch (error) {
            console.error('Pull from cloud error:', error);
            return { success: false, error: error.message };
        }
    }

    // Process pending changes
    async processPendingChanges() {
        if (!this.isOnline || this.pendingChanges.length === 0) {
            return { success: true, processed: 0 };
        }

        let processed = 0;
        const remaining = [];

        for (const change of this.pendingChanges) {
            try {
                // Process each pending change
                // This is a simplified version - you can expand based on needs
                console.log('Processing pending change:', change);
                processed++;
            } catch (error) {
                console.error('Error processing change:', error);
                remaining.push(change);
            }
        }

        this.pendingChanges = remaining;
        localStorage.setItem('pendingChanges', JSON.stringify(remaining));

        return { success: true, processed, remaining: remaining.length };
    }

    // Full sync - both directions
    async fullSync() {
        if (this.isSyncing) {
            return { success: false, error: 'Sync already in progress' };
        }

        this.isSyncing = true;
        const results = {
            complaintsToCloud: null,
            usersToCloud: null,
            fromCloud: null,
            pendingChanges: null,
            timestamp: new Date().toISOString()
        };

        try {
            // Get local data
            const complaintsResponse = await fetch('/api/complaints');
            const complaints = await complaintsResponse.json();

            const usersResponse = await fetch('/api/users');
            const users = await usersResponse.json();

            // Sync to cloud
            results.complaintsToCloud = await this.syncComplaintsToCloud(complaints);
            results.usersToCloud = await this.syncUsersToCloud(users);

            // Pull from cloud (for merging)
            results.fromCloud = await this.pullFromCloud();

            // Process pending changes
            results.pendingChanges = await this.processPendingChanges();

            // Update last sync time
            this.lastSyncTime = new Date().toISOString();
            localStorage.setItem('lastSyncTime', this.lastSyncTime);

            return { success: true, results };
        } catch (error) {
            console.error('Full sync error:', error);
            return { success: false, error: error.message };
        } finally {
            this.isSyncing = false;
        }
    }

    // Get sync status
    getStatus() {
        return {
            isOnline: this.isOnline,
            isSyncing: this.isSyncing,
            lastSyncTime: this.lastSyncTime,
            pendingChanges: this.pendingChanges.length
        };
    }
}

// Export singleton instance
const syncService = new SyncService();
window.syncService = syncService;

export default syncService;
