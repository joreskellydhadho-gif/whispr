import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getReceivedMessages, getActiveRevelations, revealSender } from '../supabase/services';

const timeLeft = (expiresAt) => {
  const diff = new Date(expiresAt) - new Date();
  if (diff <= 0) return null;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h${m > 0 ? m + 'm' : ''} restant`;
};

export default function InboxPage({ onOpenShop }) {
  const { user, profile, refreshProfile } = useAuth();
  const [groups, setGroups] = useState([]);
  const [revelations, setRevelations] = useState({});
  const [loading, setLoading] = useState(true);
  const [revealing, setRevealing] = useState(null);

  const shareLink = `${window.location.origin}/send/${user?.id}`;

  const load = useCallback(async () => {
    if (!user) return;
    const [msgs, revs] = await Promise.all([
      getReceivedMessages(user.id),
      getActiveRevelations(user.id),
    ]);
    setGroups(msgs);
    setRevelations(revs);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const handleReveal = async (senderId) => {
    if (revealing) return;
    setRevealing(senderId);
    try {
      const result = await revealSender(senderId);
      setRevelations(prev => ({
        ...prev,
        [senderId]: {
          whatsapp: result.whatsapp,
          expires_at: result.expires_at,
        },
      }));
      await refreshProfile();
    } catch (e) {
      alert(e.message);
    }
    setRevealing(null);
  };

  const copy = () => {
    navigator.clipboard.writeText(shareLink);
  };

  return (
    <div className="page">
      <div className="topbar">
        <div className="logo">whisp<span>r</span></div>
        <div className="credits-badge" onClick={onOpenShop}>
          <span className="coin">◈</span>
          <span>{profile?.credits ?? 0} crédit{profile?.credits !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Lien de partage */}
      <div style={{
        margin: '14px 16px',
        background: 'linear-gradient(135deg,rgba(255,107,53,.12),rgba(255,179,71,.07))',
        border: '1px solid rgba(255,107,53,.25)',
        borderRadius: 12, padding: '12px 14px',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <span style={{ fontSize: 18 }}>🔗</span>
        <span style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'Syne', fontWeight: 600, flex: 1, wordBreak: 'break-all' }}>
          {shareLink}
        </span>
        <button onClick={copy} style={{
          background: 'var(--accent)', border: 'none', borderRadius: 8,
          padding: '6px 12px', color: 'white', fontSize: 11,
          fontFamily: 'Syne', fontWeight: 700, cursor: 'pointer', flexShrink: 0,
        }}>
          Copier
        </button>
      </div>

      {/* Messages */}
      <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>

        {loading && (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <span className="spinner" style={{ borderTopColor: 'var(--accent)' }} />
          </div>
        )}

        {!loading && groups.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>🎭</div>
            <p style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 6 }}>Aucun message</p>
            <p style={{ fontSize: 12 }}>Partage ton lien pour recevoir des messages anonymes.</p>
          </div>
        )}

        {groups.map(group => {
          const rev = revelations[group.senderId];
          const lastMsg = group.messages[0];

          return (
            <div key={group.senderId} style={{
              background: rev
                ? 'linear-gradient(135deg,var(--surface),rgba(255,107,53,.05))'
                : 'var(--surface)',
              border: `1px solid ${rev ? 'rgba(255,107,53,.35)' : 'var(--border)'}`,
              borderRadius: 14, padding: 14,
              display: 'flex', flexDirection: 'column', gap: 10,
            }}>
              {/* En-tête */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 10,
                    background: rev
                      ? 'linear-gradient(135deg,rgba(255,107,53,.3),rgba(255,179,71,.2))'
                      : 'var(--surface2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                  }}>
                    {rev ? '👤' : '🎭'}
                  </div>
                  <div>
                    <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700 }}>
                      {rev ? 'Expéditeur révélé' : 'Anonyme'}
                    </div>
                    {rev ? (
                      <a href={rev.whatsapp} target="_blank" rel="noreferrer"
                        style={{ fontSize: 11, color: 'var(--success)', textDecoration: 'none' }}>
                        🟢 {rev.whatsapp}
                      </a>
                    ) : (
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>Identité masquée</div>
                    )}
                  </div>
                </div>
                <div style={{
                  background: 'var(--surface2)', border: '1px solid var(--border)',
                  borderRadius: 20, padding: '3px 10px',
                  fontSize: 11, fontFamily: 'Syne', fontWeight: 700, color: 'var(--muted)',
                }}>
                  {group.messages.length} msg{group.messages.length > 1 ? 's' : ''}
                </div>
              </div>

              {/* Badge cadeau */}
              {group.hasGift && (
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  background: 'rgba(255,209,102,.12)', border: '1px solid rgba(255,209,102,.25)',
                  borderRadius: 20, padding: '3px 10px',
                  fontSize: 11, color: 'var(--gold)', fontWeight: 500, alignSelf: 'flex-start',
                }}>
                  🎁 +1 crédit offert
                </div>
              )}

              {/* Aperçu */}
              <div style={{
                fontSize: 12, color: 'var(--muted)', lineHeight: 1.5,
                padding: '8px 10px', background: 'var(--surface2)',
                borderRadius: 8, borderLeft: '2px solid var(--border)',
              }}>
                "{lastMsg?.text}"
              </div>

              {/* Bouton révélation */}
              {rev ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--muted)' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 1.5s infinite' }} />
                    {timeLeft(rev.expires_at) || 'Expiré'}
                  </div>
                  <div style={{
                    background: 'rgba(6,214,160,.1)', border: '1px solid rgba(6,214,160,.3)',
                    borderRadius: 10, padding: '8px 14px',
                    fontSize: 12, color: 'var(--success)', fontFamily: 'Syne', fontWeight: 700,
                  }}>
                    ✓ Révélé
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => handleReveal(group.senderId)}
                  disabled={revealing === group.senderId}
                  style={{
                    border: 'none', borderRadius: 10, padding: '10px 14px',
                    background: 'linear-gradient(135deg,var(--accent),var(--accent2))',
                    color: 'white', fontFamily: 'Syne', fontSize: 13, fontWeight: 700,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    opacity: revealing === group.senderId ? 0.7 : 1,
                  }}
                >
                  {revealing === group.senderId ? <span className="spinner" /> : '🔓 Révéler · 1 crédit'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <nav className="bottom-nav">
        <Link to="/inbox" className="nav-item active">
          <span className="nav-icon">💬</span><span>Messages</span>
        </Link>
        <span className="nav-item" onClick={onOpenShop}>
          <span className="nav-icon">◈</span><span>Crédits</span>
        </span>
        <Link to="/profile" className="nav-item">
          <span className="nav-icon">👤</span><span>Profil</span>
        </Link>
      </nav>
    </div>
  );
}
