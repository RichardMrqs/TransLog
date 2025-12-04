import React, { useState } from 'react';
import API from '../services/api';

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await API.post('/auth/login', { email, password });
      const { token } = response.data;
      
      // Armazenar token no localStorage
      localStorage.setItem('token', token);
      
      // Notificar componente pai que login foi bem-sucedido
      onLogin();
    } catch (err: any) {
      console.error('Erro no login:', err);
      setError(err.response?.data?.error || 'Erro ao fazer login. Verifique suas credenciais.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)'
    }}>
      <div className="panel" style={{ width: 400, maxWidth: '90%' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 className="h1" style={{ fontSize: 32, marginBottom: 8 }}>TRANSLOG</h1>
          <div className="small-muted">Sistema de Gerenciamento de Frota</div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, color: 'var(--text)' }}>
                Email
              </label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@admin.com"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 6, color: 'var(--text)' }}>
                Senha
              </label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                required
                disabled={loading}
              />
            </div>

            {error && (
              <div style={{
                padding: 12,
                background: 'rgba(255, 107, 107, 0.1)',
                border: '1px solid rgba(255, 107, 107, 0.3)',
                borderRadius: 6,
                color: 'var(--danger)',
                fontSize: 14
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="button"
              disabled={loading}
              style={{
                width: '100%',
                padding: 12,
                background: loading ? 'rgba(59, 160, 255, 0.3)' : 'rgba(59, 160, 255, 0.12)',
                border: '1px solid var(--accent)',
                color: 'var(--accent)',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </div>
        </form>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <div className="small-muted" style={{ fontSize: 12 }}>
            Credenciais padrão:
          </div>
          <div className="small-muted" style={{ fontSize: 12 }}>
            Email: <strong>admin@admin.com</strong> | Senha: <strong>123456</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
