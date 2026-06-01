import { supabase } from './client';

// ── AUTH ──────────────────────────────────────────────────────

// Envoyer le lien magique par email
export const sendMagicLink = async (email) => {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: window.location.origin + '/inbox',
    }
  });
  if (error) throw error;
};

export const signOut = async () => {
  await supabase.auth.signOut();
};

export const getSession = async () => {
  const { data } = await supabase.auth.getSession();
  return data.session;
};

// ── PROFILS ───────────────────────────────────────────────────

export const createProfile = async (uid, email, whatsapp) => {
  const { error } = await supabase.from('profiles').insert({
    id: uid,
    phone: email, // on réutilise le champ phone pour stocker l'email
    whatsapp,
    credits: 0,
  });
  if (error) throw error;
};

export const getProfile = async (uid) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', uid)
    .single();
  if (error) return null;
  return data;
};

export const updateWhatsapp = async (uid, whatsapp) => {
  const { error } = await supabase
    .from('profiles')
    .update({ whatsapp })
    .eq('id', uid);
  if (error) throw error;
};

// ── MESSAGES ─────────────────────────────────────────────────

export const sendMessage = async (recipientId, text, giftCredit = false) => {
  const { data, error } = await supabase.rpc('send_message', {
    p_recipient_id: recipientId,
    p_text: text,
    p_gift_credit: giftCredit,
  });
  if (error) throw error;
  return data;
};

export const getReceivedMessages = async (recipientId) => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('recipient_id', recipientId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const grouped = {};
  data.forEach(msg => {
    if (!grouped[msg.sender_id]) {
      grouped[msg.sender_id] = {
        senderId: msg.sender_id,
        messages: [],
        hasGift: false,
      };
    }
    grouped[msg.sender_id].messages.push(msg);
    if (msg.gift_credit) grouped[msg.sender_id].hasGift = true;
  });

  return Object.values(grouped);
};

// ── RÉVÉLATIONS ───────────────────────────────────────────────

export const revealSender = async (senderId) => {
  const { data, error } = await supabase.rpc('reveal_sender', {
    p_sender_id: senderId,
  });
  if (error) throw error;
  return data;
};

export const getActiveRevelations = async (requesterId) => {
  const { data, error } = await supabase
    .from('revelations')
    .select('*')
    .eq('requester_id', requesterId)
    .gt('expires_at', new Date().toISOString());

  if (error) throw error;

  const map = {};
  data.forEach(r => { map[r.sender_id] = r; });
  return map;
};

// ── NOTIFICATIONS ─────────────────────────────────────────────

export const getNotifications = async (uid) => {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('to_id', uid)
    .eq('read', false)
    .order('created_at', { ascending: false });

  if (error) return [];
  return data;
};

// ── TRANSACTIONS ──────────────────────────────────────────────

export const createTransaction = async (uid, pack, amount, phone) => {
  const { data, error } = await supabase
    .from('transactions')
    .insert({ user_id: uid, pack, amount, phone, status: 'pending' })
    .select()
    .single();
  if (error) throw error;
  return data.id;
};

export const confirmTransaction = async (txId, uid, credits) => {
  const { error } = await supabase.rpc('add_credits', {
    p_user_id: uid,
    p_amount: credits,
    p_tx_id: txId,
  });
  if (error) throw error;
};
