import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateWhatsapp, signOut } from '../supabase/services';

export default function ProfilePage({ onOpenShop }) {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSave = async () => {
    if (!whatsapp.startsWith('https://wa.me/')) {
      return setMsg('❌ Le lien doit commencer par https://wa.me/');
    }
    setSaving(true);
    await updateWhatsapp(user.id, whatsapp);
    await refreshProfile();
    setEditing(false);
    setMsg('✓ Lien mis à jour');
    setSaving(false);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const shareLink = `${window.location.origin}/send/${user?.id}`;

  return (
    <div className="page">
      <div className="topbar">
        <div className="logo">whisp<span>r</span></div>
        <div className="credits-badge" onClick={onOpenShop}>
          <span className="coin">◈</span>
          <span>{profile?.credits ?? 0} crédit{profile?.credits !== 1 ? 's' : ''}</span>
        </div>
      </div>

      <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Avatar */}
        <div style={{ textAlign: 'center', padding: '10px 0 6px' }}>
          <div style={{
            width: 72, height: 72, borderRadius: 18, margin: '0 auto 12px',
            background: 'linear-gradient(135deg,rgba(255,107,53,.4),rgba(255,179,71,.3))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32,
          }}>👤</div>
          <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 800 }}>Mon profil</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{profile?.phone}</div>
        </div>

        {/* Crédits */}
        <div onClick={onOpenShop} style={{
          background: 'linear-gradient(135deg,rgba(255,107,53,.12),rgba(255,179,71,.07))',
          border: '1px solid rgba(255,107,53,.25)',
          borderRadius: 14, padding: 16,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer',
        }}>
          <div>
            <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700 }}>Mes crédits</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
              1 crédit = révéler une identité 24h
            </div>
          </div>
          <div style={{ fontFamily: 'Syne', fontSize: 30, fontWeight: 800, color: 'var(--gold)' }}>
            {profile?.credits ?? 0}
          </div>
        </div>

        {/* WhatsApp */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 14, padding: 16,
          display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700 }}>Ton lien WhatsApp</div>
          {editing ? (
            <>
              <input
                className="input-field"
                value={whatsapp}
                onChange={e => setWhatsapp(e.target.value)}
                placeholder="https://wa.me/2250700000000"
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? <span className="spinner" /> : 'Sauvegarder'}
                </button>
                <button className="btn btn-outline" onClick={() => setEditing(false)}>Annuler</button>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 12, color: 'var(--success)', wordBreak: 'break-all' }}>
                {profile?.whatsapp || 'Non renseigné'}
              </div>
              <button className="btn btn-outline" onClick={() => { setEditing(true); setMsg(''); }}>
                ✏️ Modifier
              </button>
            </>
          )}
          {msg && <div className={msg.startsWith('❌') ? 'error-msg' : 'success-msg'}>{msg}</div>}
        </div>

        {/* Lien de partage */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 14, padding: 16,
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700 }}>Mon lien de partage</div>
          <div style={{ fontSize: 11, color: 'var(--accent)', wordBreak: 'break-all' }}>{shareLink}</div>
          <button className="btn btn-outline"
            onClick={() => navigator.clipboard.writeText(shareLink)}>
            📋 Copier le lien
          </button>
        </div>

        {/* Déconnexion */}
        <button className="btn btn-outline" onClick={handleLogout}
          style={{ color: '#ff6b6b', borderColor: 'rgba(255,107,107,.3)', marginTop: 6 }}>
          Se déconnecter
        </button>
      </div>

      <nav className="bottom-nav">
        <Link to="/inbox" className="nav-item">
          <span className="nav-icon">💬</span><span>Messages</span>
        </Link>
        <span className="nav-item" onClick={onOpenShop}>
          <span className="nav-icon">◈</span><span>Crédits</span>
        </span>
        <Link to="/profile" className="nav-item active">
          <span className="nav-icon">👤</span><span>Profil</span>
        </Link>
      </nav>
    </div>
  );
}
