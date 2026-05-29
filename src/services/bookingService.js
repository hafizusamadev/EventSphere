import { supabase } from './supabaseClient';

export const bookEvent = async (userId, eventId) => {
  const { data, error } = await supabase.rpc("book_event", {
    p_user_id: userId,
    p_event_id: eventId,
  });

  return { data, error };
};

export const cancelBooking = async (booking) => {
  const { error: updateError } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", booking.id);

  if (updateError) return { error: updateError };

  const { error: rpcError } = await supabase.rpc("increase_seat", {
    event_id: booking.event_id,
  });

  return { error: rpcError };
};

export const deleteBooking = async (booking) => {
  if (booking.status === 'confirmed') {
    await supabase.rpc("increase_seat", { event_id: booking.event_id });
  }
  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", booking.id);
  
  return { error };
};

export const getUserBookings = async (userId) => {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, events(*)')
    .eq('user_id', userId);

  return { data, error };
};

export const getEventBookings = async (eventId) => {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, users(name, email)')
    .eq('event_id', eventId);

  return { data, error };
};

export const getAllBookings = async () => {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      id,
      status,
      created_at,
      user_id,
      event_id,
      users(email),
      events(title)
    `);

  return { data, error };
};

export const updateBookingStatus = async (bookingId, status) => {
  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", bookingId);
  return { data, error };
};
