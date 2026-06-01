import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { createTransaction, confirmTransaction } from '../supabase/services';

const PACKS = [
  { id: '1credit',  label: '1 crédit',  credits: 1, price: 100, per: '100 F/crédit' },
  { id: '8credits', label: '8 crédits', credits: 8, price: 500, per: '62,5 F/crédit', popular: true },
];

export default function ShopModal({ onClose }) {
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState('packs');
  const [pack, setPack] = useState(null);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [txId, setTxId] = useState(null);
  const [error, setError] = useState('');

  const handleSelectPack = (p) => { setPack(p); setStep('phone'); };

  const handlePay = async () => {
    setError('');
    if (phone.replace(/\s/g, '').length < 8) return setError('Numéro invalide');
    setLoading(true);
    try {
      const id = await createTransaction(user.id, pack.id, pack.price, phone);
      setTxId(id);
      // Ici en prod : appel CinetPay API avec le numéro + montant
      // CinetPay enverra automatiquement la demande de retrait sur le téléphone
      setStep('waiting');
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  // En prod cette étape sera déclenchée par le webhook CinetPay automatiquement
  const handleConfirm = async () => {
    setLoading(true);
    try {
      await confirmTransaction(txId, user.id, pack.credits);
      await refreshProfile();
      setStep('success');
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const overlay = { position: 'fixed', inset: 0, zIndex: 100, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' };
  const backdrop = { position: 'absolute', inset: 0, background: 'rgba(0,0,0,.75)', backdropFilter: 'blur(4px)' };
  const sheet = {
    position: 'relative',
    background: 'var(--surface)',
    borderTop: '1px solid var(--border)',
    borderRadius: '20px 20px 0 0',
    padding: '20px 20px 44px',
    display: 'flex', flexDirection: 'column', gap: 18,
    maxWidth: 430, width: '100%', margin: '0 auto',
  };

  return (
    <div style={overlay}>
      <div onClick={onClose} style={backdrop} />
      <div style={sheet}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--border)', margin: '0 auto' }} />

        {/* ── Choix du pack ── */}
        {step === 'packs' && (
          <>
            <h3 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 800, textAlign: 'center' }}>
              Acheter des crédits ◈
            </h3>
            <p style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', marginTop: -10 }}>
              1 crédit = révéler une identité pendant 24h
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {PACKS.map(p => (
                <div key={p.id} onClick={() => handleSelectPack(p)} style={{
                  background: p.popular
                    ? 'linear-gradient(135deg,rgba(255,107,53,.12),rgba(255,179,71,.07))'
                    : 'var(--surface2)',
                  border: `1px solid ${p.popular ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 14, padding: '20px 14px', textAlign: 'center',
                  cursor: 'pointer', position: 'relative', transition: 'transform .15s',
                }}>
                  {p.popular && (
                    <div style={{
                      position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)',
                      background: 'var(--accent)', color: 'white', fontSize: 9,
                      fontFamily: 'Syne', fontWeight: 800, padding: '2px 10px',
                      borderRadius: 20, letterSpacing: 1, textTransform: 'uppercase', whiteSpace: 'nowrap',
                    }}>⚡ Meilleur prix</div>
                  )}
                  <div style={{ fontFamily: 'Syne', fontSize: 34, fontWeight: 800, color: 'var(--gold)' }}>
                    {p.credits}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', margin: '3px 0 10px' }}>
                    crédit{p.credits > 1 ? 's' : ''}
                  </div>
                  <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700 }}>{p.price} F</div>
                  <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 3 }}>{p.per}</div>
                </div>
              ))}
            </div>
            <button className="btn btn-outline" onClick={onClose}>Fermer</button>
          </>
        )}

        {/* ── Numéro Mobile Money ── */}
        {step === 'phone' && (
          <>
            <h3 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 800, textAlign: 'center' }}>
              Payer par Mobile Money
            </h3>
            <div style={{
              background: 'var(--surface2)', border: '1px solid var(--border)',
              borderRadius: 12, padding: 14,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ color: 'var(--muted)', fontSize: 13 }}>{pack?.label}</span>
              <span style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--gold)' }}>{pack?.price} F</span>
            </div>
            <div className="input-group">
              <label>Numéro Wave / Orange / MTN</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input-field" value="+225" readOnly style={{ width: 72, textAlign: 'center' }} />
                <input className="input-field" style={{ flex: 1 }} placeholder="07 00 00 00 00"
                  value={phone} onChange={e => setPhone(e.target.value)} type="tel" />
              </div>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                Une demande de retrait sera envoyée sur ce numéro.
              </span>
            </div>
            {error && <div className="error-msg">{error}</div>}
            <button className="btn btn-primary" onClick={handlePay} disabled={loading}>
              {loading ? <span className="spinner" /> : `Payer ${pack?.price} F →`}
            </button>
            <button className="btn btn-outline" onClick={() => setStep('packs')}>← Retour</button>
          </>
        )}

        {/* ── Attente confirmation ── */}
        {step === 'waiting' && (
          <>
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>📱</div>
              <h3 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 800, marginBottom: 10 }}>
                Confirme sur ton téléphone
              </h3>
              <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.7 }}>
                Une demande de retrait de{' '}
                <strong style={{ color: 'var(--text)' }}>{pack?.price} F</strong> a été envoyée
                au <strong style={{ color: 'var(--text)' }}>{phone}</strong>.
                <br /><br />
                Accepte la demande sur ton appli Mobile Money pour finaliser.
              </p>
            </div>
            <div style={{
              background: 'rgba(255,209,102,.08)', border: '1px solid rgba(255,209,102,.2)',
              borderRadius: 10, padding: '10px 14px', fontSize: 12, color: 'var(--muted)', textAlign: 'center',
            }}>
              ⏳ En attente de ta confirmation...
            </div>
            {/* Bouton test — retirer en production */}
            <button className="btn btn-primary" onClick={handleConfirm} disabled={loading}>
              {loading ? <span className="spinner" /> : '✓ Simuler confirmation (test)'}
            </button>
            <button className="btn btn-outline" onClick={onClose}>Annuler</button>
          </>
        )}

        {/* ── Succès ── */}
        {step === 'success' && (
          <>
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>🎉</div>
              <h3 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 800, marginBottom: 10 }}>
                Crédits ajoutés !
              </h3>
              <p style={{ fontSize: 14, color: 'var(--muted)' }}>
                <strong style={{ color: 'var(--gold)', fontSize: 20 }}>
                  +{pack?.credits} crédit{pack?.credits > 1 ? 's' : ''}
                </strong>{' '}ajoutés à ton compte.
              </p>
            </div>
            <button className="btn btn-primary" onClick={onClose}>Fermer</button>
          </>
        )}
      </div>
    </div>
  );
}
