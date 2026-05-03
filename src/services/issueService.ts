import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  Timestamp,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Issue } from '../types';

const ISSUE_COLLECTION = 'issues';

export const issueService = {
  async createIssue(issueData: Omit<Issue, 'id' | 'timestamp'>) {
    try {
      const docRef = await addDoc(collection(db, ISSUE_COLLECTION), {
        ...issueData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, ISSUE_COLLECTION);
    }
  },

  async updateIssue(id: string, updates: Partial<Issue>) {
    const docRef = doc(db, ISSUE_COLLECTION, id);
    try {
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${ISSUE_COLLECTION}/${id}`);
    }
  },

  async getIssue(id: string) {
    const docRef = doc(db, ISSUE_COLLECTION, id);
    try {
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          timestamp: data.createdAt ? (data.createdAt as Timestamp).toDate().toLocaleDateString() : 'Just now'
        } as Issue;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${ISSUE_COLLECTION}/${id}`);
    }
  },

  subscribeToIssues(onUpdate: (issues: Issue[]) => void) {
    const q = query(collection(db, ISSUE_COLLECTION), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const issues = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          timestamp: data.createdAt ? (data.createdAt as Timestamp).toDate().toLocaleDateString() : 'Just now'
        } as Issue;
      });
      onUpdate(issues);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, ISSUE_COLLECTION);
    });
  },

  subscribeToUserIssues(userId: string, onUpdate: (issues: Issue[]) => void) {
    const q = query(
      collection(db, ISSUE_COLLECTION), 
      where('authorId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const issues = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          timestamp: data.createdAt ? (data.createdAt as Timestamp).toDate().toLocaleDateString() : 'Just now'
        } as Issue;
      });
      onUpdate(issues);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, ISSUE_COLLECTION);
    });
  }
};
