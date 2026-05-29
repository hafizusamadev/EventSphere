import { supabase } from './supabaseClient';
import { bookEvent } from './bookingService';

export const eventAgent = async (preferences) => {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .gte('date', new Date().toISOString());

  if (error) return [];

  let filtered = data;
  if (preferences?.category && preferences.category !== 'All') {
    filtered = data.filter(event => event.category === preferences.category);
  }

  // Sort by nearest date
  filtered.sort((a, b) => new Date(a.date) - new Date(b.date));

  return filtered;
};

export const autoBookEvent = async (userId, event) => {
  return await bookEvent(userId, event.id);
};
