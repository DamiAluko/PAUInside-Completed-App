import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/contexts/AuthContext';
import { mockEvents } from '@/data/mockData';
import { Event, Registration } from '@/types';

export function useEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [registrationsLoaded, setRegistrationsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load mock events
  useEffect(() => {
    setEvents(mockEvents);
    setLoading(false);
    setError(null);
  }, []);

  // Initialize registrations from AsyncStorage
  useEffect(() => {
    if (!user?.id) {
      console.log('useEvents: No user ID, skipping registrations load');
      setRegistrationsLoaded(false);
      setRegistrations([]);
      return;
    }

    const loadRegistrations = async () => {
      console.log('useEvents: Loading registrations for user', user.id);

      try {
        const savedRegistrations = await AsyncStorage.getItem(`registrations_${user.id}`);
        if (savedRegistrations) {
          const regsData: Registration[] = JSON.parse(savedRegistrations);
          setRegistrations(regsData);
          console.log('useEvents: Loaded', regsData.length, 'registrations from AsyncStorage');
        } else {
          setRegistrations([]);
        }
      } catch (err) {
        console.error('useEvents: Error loading registrations from AsyncStorage', err);
        setRegistrations([]);
      } finally {
        setRegistrationsLoaded(true);
      }
    };

    loadRegistrations();
  }, [user?.id]);

  const registerForEvent = async (eventId: string, userId: string) => {
    if (!user?.id) {
      console.error('useEvents: No user logged in');
      setError('You must be logged in to register');
      return false;
    }

    try {
      // Check if already registered
      const alreadyRegistered = registrations.some(
        r => r.eventId === eventId && r.userId === userId
      );

      if (alreadyRegistered) {
        console.log('useEvents: User already registered for this event');
        setError('You are already registered for this event');
        return false;
      }

      const event = events.find(e => e.id === eventId);
      if (!event || event.remainingSeats <= 0) {
        console.error('useEvents: Event not found or no seats available');
        setError('No seats available for this event');
        return false;
      }

      const newReg: Registration = {
        id: `reg-${eventId}-${userId}-${Date.now()}`,
        userId,
        eventId,
        registeredAt: new Date().toISOString(),
        qrCode: `QR-${eventId}-${userId}-${Date.now()}`,
        attended: false,
      };

      const updatedRegs = [...registrations, newReg];
      setRegistrations(updatedRegs);

      await AsyncStorage.setItem(`registrations_${user.id}`, JSON.stringify(updatedRegs));

      const updatedEvents = events.map(e =>
        e.id === eventId ? { ...e, remainingSeats: e.remainingSeats - 1 } : e
      );
      setEvents(updatedEvents);

      console.log('useEvents: Registration successful, ID:', newReg.id);
      setError(null);
      return true;
    } catch (err: any) {
      console.error('useEvents: Failed to register', err);
      setError('Failed to register for event');
      return false;
    }
  };

  const cancelRegistration = async (registrationId: string) => {
    console.log('useEvents: Cancelling registration', registrationId);

    try {
      const registration = registrations.find(r => r.id === registrationId);
      if (!registration) {
        console.error('useEvents: Registration not found');
        setError('Registration not found');
        return false;
      }

      const updatedRegs = registrations.filter(r => r.id !== registrationId);
      setRegistrations(updatedRegs);

      if (user?.id) {
        await AsyncStorage.setItem(`registrations_${user.id}`, JSON.stringify(updatedRegs));
      }

      const updatedEvents = events.map(e =>
        e.id === registration.eventId ? { ...e, remainingSeats: e.remainingSeats + 1 } : e
      );
      setEvents(updatedEvents);

      console.log('useEvents: Registration cancelled successfully');
      setError(null);
      return true;
    } catch (err: any) {
      console.error('useEvents: Failed to cancel registration', err);
      setError('Failed to cancel registration');
      return false;
    }
  };

  const getRegisteredEvents = (userId: string): Event[] => {
    if (!registrationsLoaded) {
      console.log('useEvents: Registrations not yet loaded, returning empty array');
      return [];
    }
    const userRegistrations = registrations.filter(r => r.userId === userId);
    console.log('useEvents: Getting registered events for user', userId, '- found', userRegistrations.length);
    return events.filter(e => userRegistrations.some(r => r.eventId === e.id));
  };

  const isRegistered = (eventId: string, userId: string): boolean => {
    if (!registrationsLoaded) return false;
    return registrations.some(r => r.eventId === eventId && r.userId === userId);
  };

  const getRegistration = (eventId: string, userId: string): Registration | undefined => {
    if (!registrationsLoaded) return undefined;
    return registrations.find(r => r.eventId === eventId && r.userId === userId);
  };

  return {
    events,
    registrations,
    loading,
    registrationsLoaded,
    error,
    registerForEvent,
    cancelRegistration,
    getRegisteredEvents,
    isRegistered,
    getRegistration,
  };
}