import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  arrayUnion,
  arrayRemove,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

export const eventService = {
  // Create new event
  async createEvent(eventData, userId) {
    try {
      const eventRef = await addDoc(collection(db, 'events'), {
        ...eventData,
        createdBy: userId,
        createdAt: serverTimestamp(),
        attendees: [userId],
        attendeeCount: 1
      });

      // Update user's created events
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        createdEvents: arrayUnion(eventRef.id)
      });

      return { success: true, eventId: eventRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Subscribe to events feed (real-time)
  subscribeToEvents(callback) {
    const eventsQuery = query(
      collection(db, 'events'),
      where('date', '>=', new Date().toISOString()),
      orderBy('date', 'asc')
    );

    return onSnapshot(eventsQuery, (snapshot) => {
      const events = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(events);
    });
  },

  // Get single event
  async getEvent(eventId) {
    try {
      const eventDoc = await getDoc(doc(db, 'events', eventId));
      if (eventDoc.exists()) {
        return { 
          success: true, 
          event: { id: eventDoc.id, ...eventDoc.data() } 
        };
      }
      return { success: false, error: 'Event not found' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Attend event
  async attendEvent(eventId, userId) {
    try {
      const eventRef = doc(db, 'events', eventId);
      const userRef = doc(db, 'users', userId);

      await updateDoc(eventRef, {
        attendees: arrayUnion(userId),
        attendeeCount: (await getDoc(eventRef)).data().attendeeCount + 1
      });

      await updateDoc(userRef, {
        attendingEvents: arrayUnion(eventId)
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Unattend event
  async unattendEvent(eventId, userId) {
    try {
      const eventRef = doc(db, 'events', eventId);
      const userRef = doc(db, 'users', userId);

      await updateDoc(eventRef, {
        attendees: arrayRemove(userId),
        attendeeCount: (await getDoc(eventRef)).data().attendeeCount - 1
      });

      await updateDoc(userRef, {
        attendingEvents: arrayRemove(eventId)
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Get user's attending events
  async getUserAttendingEvents(userId) {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      const attendingIds = userDoc.data()?.attendingEvents || [];

      if (attendingIds.length === 0) {
        return { success: true, events: [] };
      }

      const eventsQuery = query(
        collection(db, 'events'),
        where('__name__', 'in', attendingIds)
      );

      const snapshot = await getDocs(eventsQuery);
      const events = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      return { success: true, events };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Delete event
  async deleteEvent(eventId, userId) {
    try {
      await deleteDoc(doc(db, 'events', eventId));

      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        createdEvents: arrayRemove(eventId)
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};