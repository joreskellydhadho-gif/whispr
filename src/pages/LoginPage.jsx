import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sendMagicLink, createProfile, getProfile } from '../supabase/services';
import { supabase } from '../supabase/client';

const CLAUSE = `En créant un compte Whispr, tu acceptes que le lien WhatsApp que tu renseignes
puisse être temporairement révélé à un destinataire de tes messages si celui-ci utilise un
crédit de révélation. Cette révélation est valable 24 heures maximum. Tu seras notifié(e)
à chaque révélation. Whispr n'est pas responsable des échanges survenant après révélation.
Tu certifies être majeur(e) et que l'adresse email renseignée t'appartient.`;

export default function LoginPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('email'); // email | sent | profile
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [clause, setClause] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Étape 1 : envoyer le lien magique
  const handleSendLink = async () => {
    setError('');
    if (!email.includes('@')) return setError('Email invalide');
    setLoading(true);
    try {
      await sendMagicLink(email);
      setStep('sent');
    } catch (e) {
      setError('Erreur : ' + e.message);
    }
    setLoading(false);
  };

  // Étape 2 : après retour du lien magique, compléter le profil
  const handleCreateProfile = async () => {
    setError('');
    if (!whatsapp.startsWith('https://wa.me/')) {
      return setError('Le lien doit commencer par https://wa.me/');
    }
    if (!clause) return setError('Tu dois accepter les conditions');
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const existing = await getProfile(user.id);
      if (existing) {
        navigate('/inbox');
        return;
      }
      await createProfile(user.id, user.email, whatsapp);
      navigate('/inbox');
    } catch (e) {
      setError('Erreur : ' + e.message);
    }
    setLoading(false);
  };

  // Vérifier si on revient du lien magique (session active sans profil)
  React.useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const existing = await getProfile(user.id);
        if (existing) {
          navigate('/inbox');
        } else {
          setStep('profile');
        }
      }
    };
    check();
  }, [navigate]);

  return (
    <div className="page" style={{ padding: '0 20px 40px' }}>
      <div style={{ textAlign: 'center', padding: '50px 0 36px' }}>
        <div className="logo" style={{ fontSize: 38, display: 'block' }}>
          whisp<span>r</span>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 8 }}>
          L'anonymat maîtrisé.
        </p>
      </div>

      {/* Indicateur étapes */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 32 }}>
        {['email', 'sent', 'profile'].map((s, i) => (
          <div key={s} style={{
            width: step === s ? 24 : 8, height: 8, borderRadius: 4,
            background: ['email','sent','profile'].indexOf(step) >= i
              ? 'var(--accent)' : 'var(--border)',
            transition: 'all 0.3s',
          }} />
        ))}
      </div>

      {/* ── ÉTAPE 1 : Email ── */}
      {step === 'email' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <h2 style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 800 }}>
              Ton adresse email
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 6, lineHeight: 1.6 }}>
              Tu recevras un lien magique pour te connecter. Pas de mot de passe.
            </p>
          </div>
          <div className="input-group">
            <label>Adresse email</label>
            <input
              className="input-field"
              placeholder="ton@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              type="email"
            />
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-primary" onClick={handleSendLink} disabled={loading}>
            {loading ? <span className="spinner" /> : 'Recevoir le lien magique ✨'}
          </button>
        </div>
      )}

      {/* ── ÉTAPE 2 : Email envoyé ── */}
      {step === 'sent' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 60 }}>📬</div>
          <h2 style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800 }}>
            Vérifie ta boîte mail !
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.7 }}>
            Un lien magique a été envoyé à<br />
            <strong style={{ color: 'var(--text)' }}>{email}</strong>
            <br /><br />
            Clique sur le lien dans l'email pour continuer. Tu n'as pas besoin de mot de passe.
          </p>
          <div style={{
            background: 'rgba(255,209,102,0.08)', border: '1px solid rgba(255,209,102,0.2)',
            borderRadius: 10, padding: '12px 14px', fontSize: 12, color: 'var(--muted)',
          }}>
            💡 Vérifie aussi tes spams si tu ne vois pas l'email.
          </div>
          <button className="btn btn-outline" onClick={() => setStep('email')}>
            ← Changer d'email
          </button>
        </div>
      )}

      {/* ── ÉTAPE 3 : Profil (après clic sur le lien) ── */}
      {step === 'profile' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <h2 style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 800 }}>
              Ton lien WhatsApp
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 6, lineHeight: 1.6 }}>
              C'est ce qui sera révélé si quelqu'un utilise un crédit sur toi.
            </p>
          </div>
          <div className="input-group">
            <label>Lien WhatsApp</label>
            <input
              className="input-field"
              placeholder="https://wa.me/22997000000"
              value={whatsapp}
              onChange={e => setWhatsapp(e.target.value)}
              type="url"
            />
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>
              Format : https://wa.me/ + ton numéro avec indicatif (ex: 22997... pour Bénin)
            </span>
          </div>
          <div className="input-group">
            <label>Conditions d'utilisation</label>
            <div style={{
              background: 'var(--surface2)', border: '1px solid var(--border)',
              borderRadius: 10, padding: 12, fontSize: 12, color: 'var(--muted)',
              lineHeight: 1.7, maxHeight: 100, overflowY: 'auto',
            }}>
              {CLAUSE}
            </div>
          </div>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
            onClick={() => setClause(!clause)}
          >
            <div style={{
              width: 22, height: 22,
              border: `2px solid ${clause ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 6, background: clause ? 'var(--accent)' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, transition: 'all 0.2s',
            }}>
              {clause && <span style={{ color: 'white', fontSize: 13, fontWeight: 700 }}>✓</span>}
            </div>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              J'ai lu et j'accepte les conditions
            </span>
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button
            className="btn btn-primary"
            onClick={handleCreateProfile}
            disabled={loading || !clause}
          >
            {loading ? <span className="spinner" /> : 'Créer mon compte →'}
          </button>
        </div>
      )}
    </div>
  );
}
