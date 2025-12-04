import React from 'react';

export default function Modal({ title, children, onClose }: { title?: string; children?: any; onClose: () => void }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.5)', zIndex: 60
    }}>
      <div style={{ width: 720, maxWidth: '95%', background: 'var(--panel)', borderRadius: 8, padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="h1">{title}</h3>
          <button className="button" onClick={onClose}>Fechar</button>
        </div>
        <div style={{ marginTop: 12 }}>{children}</div>
      </div>
    </div>
  );
}
