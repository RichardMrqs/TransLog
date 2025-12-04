import React from 'react';

export default function Navbar({ onTab }: { onTab?: (tab: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <button className="button" onClick={() => onTab && onTab('map')}>Mapa</button>
      <button className="button" onClick={() => onTab && onTab('routes')}>Rotas</button>
      <button className="button" onClick={() => onTab && onTab('drivers')}>Motoristas</button>
      <button className="button" onClick={() => onTab && onTab('trucks')}>Caminhões</button>
      <button className="button" onClick={() => onTab && onTab('reports')}>Relatórios</button>
    </div>
  );
}
