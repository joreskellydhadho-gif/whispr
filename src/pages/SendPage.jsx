import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProfile, sendMessage } from '../supabase/services';

export default function SendPage() {
  const { recipientId } = useParams();
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [recipient, setRecipient] = useState(null);
  const [text, setText] = useState('');
  const [giftCredit, setGiftCredit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (recipientId) getProfile(recipientId).then(setRecipient);
  }, [recipientId]);

  const isSelf = user?.id === recipientId;

  const handleSend = async () => {
    setError('');
    if (!text.trim()) return setError('Le message ne peut pas être vide.');
    if (!user) return navigate('/login');
    if (isSelf) return setError('Tu ne peux pas t\'envoyer un message à toi-même.');
    if (giftCredit && (profile?.credits ?? 0) < 1) {
      return setError('Crédits insuffisants pour offrir un crédit.');
    }
    setLoading(true);
    try {
      await sendMessage(recipientId, text.trim(), giftCredit);
      await refreshProfile();
      setSent(true);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  if (sent) {
    return (
      <div className="page" style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: 40, textAlign: 'center', gap: 20, minHeight: '100vh',
      }}>
        <div style={{ fontSize: 64 }}>🕊️</div>
        <h2 style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 800 }}>Message envoyé !</h2>
        <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.6 }}>
          Ton message anonyme a bien été envoyé.
          {giftCredit && <><br/>Tu as aussi offert 1 crédit 🎁</>}
        </p>
        <button className="btn btn-primary" style={{ maxWidth: 300 }}
          onClick={() => { setText(''); setSent(false); setGiftCredit(false); }}>
          Envoyer un autre message
        </button>
        {user && (
          <button className="btn btn-outline" style={{ maxWidth: 300 }}
            onClick={() => navigate('/inbox')}>
            Mes messages
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="page" style={{ padding: '0 20px 40px' }}>
      <div className="topbar">
        <div className="logo">whisp<span>r</span></div>
        {user && (
          <div className="credits-badge">
            <span className="coin">◈</span>
            <span>{profile?.credits ?? 0}</span>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 20 }}>
        {/* Destinataire */}
        <div style={{
          background: 'var(--surface2)', border: '1px solid var(--border)',
          borderRadius: 14, padding: 14,
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div style={{
            width: 46, height: 46, borderRadius: 12,
            background: 'linear-gradient(135deg,rgba(255,107,53,.35),rgba(255,179,71,.25))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
          }}>🌸</div>
          <div>
            <div style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 800 }}>
              {recipient ? 'Destinataire' : 'Chargement...'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>Message anonyme</div>
          </div>
        </div>

        {/* Notice */}
        <div style={{
          background: 'rgba(255,107,53,.08)', border: '1px solid rgba(255,107,53,.18)',
          borderRadius: 10, padding: '10px 12px', fontSize: 12, color: 'var(--muted)', lineHeight: 1.6,
        }}>
          <strong style={{ color: 'var(--accent)' }}>Tu es anonyme</strong> — ton identité
          ne sera révélée que si le destinataire utilise un crédit (24h max).
          Tu seras notifié(e) si cela arrive.
        </div>

        {/* Pas de compte */}
        {!user && (
          <div style={{
            background: 'rgba(255,107,53,.08)', border: '1px solid rgba(255,107,53,.2)',
            borderRadius: 10, padding: '12px 14px', fontSize: 13, color: 'var(--muted)', textAlign: 'center',
          }}>
            Tu dois avoir un compte pour envoyer un message.{' '}
            <span style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}
              onClick={() => navigate('/login')}>
              Se connecter →
            </span>
          </div>
        )}

        {/* Zone texte */}
        <div className="input-group">
          <label>Ton message</label>
          <textarea
            className="input-field"
            placeholder="Écris quelque chose de sincère... 💬"
            value={text}
            onChange={e => setText(e.target.value)}
            rows={5}
            style={{ resize: 'none', lineHeight: 1.6 }}
          />
          <span style={{ fontSize: 11, color: 'var(--muted)', textAlign: 'right' }}>
            {text.length} caractères
          </span>
        </div>

        {/* Toggle crédit cadeau */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 12, padding: 14,
          display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700 }}>🎁 Offrir 1 crédit</div>
            <div onClick={() => setGiftCredit(!giftCredit)} style={{
              width: 42, height: 24, borderRadius: 12,
              background: giftCredit ? 'var(--accent)' : 'var(--border)',
              position: 'relative', cursor: 'pointer', transition: 'background 0.2s',
            }}>
              <div style={{
                width: 18, height: 18, borderRadius: '50%', background: 'white',
                position: 'absolute', top: 3, left: giftCredit ? 21 : 3, transition: 'left 0.2s',
              }} />
            </div>
          </div>
          {giftCredit && (
            <div style={{
              fontSize: 12, color: 'var(--muted)', lineHeight: 1.5,
              padding: '8px 10px', background: 'rgba(255,209,102,.07)',
              borderRadius: 8, border: '1px solid rgba(255,209,102,.15)',
            }}>
              Tu offres <span style={{ color: 'var(--gold)', fontWeight: 600 }}>1 crédit</span>.
              Il te restera <strong>{Math.max(0, (profile?.credits ?? 0) - 1)}</strong> crédits.
            </div>
          )}
        </div>

        {error && <div className="error-msg">{error}</div>}
        {isSelf && <div className="error-msg">Tu ne peux pas t'envoyer un message à toi-même.</div>}

        <button
          className="btn btn-primary"
          onClick={handleSend}
          disabled={loading || !text.trim() || isSelf || !user}
        >
          {loading ? <span className="spinner" /> : 'Envoyer anonymement 🕊️'}
        </button>
      </div>
    </div>
  );
}
