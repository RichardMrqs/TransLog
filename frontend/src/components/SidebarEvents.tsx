import React from 'react';

export default function SidebarEvents({ events }: { events: any[] }) {
  return (
    <div className="panel" style={{ flex: 1, overflowY: 'auto' }}>
      <h3 className="h1">Eventos</h3>
      <div className="small-muted">Últimos eventos dos veículos</div>
      <div style={{ marginTop: 8 }}>
        {events.length === 0 && <div className="small-muted">Sem eventos</div>}
        {events.map((ev: any) => (
          <div className="event-item" key={ev.id || `${ev.vehicleId}-${ev.data}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ color: '#3BA0FF', fontWeight: 700 }}>{(ev.tipo || ev.message || 'EVENT').toUpperCase()}</div>
              <div className="small-muted">{new Date(ev.data || ev.timestamp).toLocaleString()}</div>
            </div>
            <div style={{ marginTop: 6 }}>{ev.descricao || ev.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
