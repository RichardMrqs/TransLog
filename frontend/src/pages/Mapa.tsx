import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import API from '../services/api';
import { useSocket } from '../hooks/useSocket';
import { MapPin, Navigation, Truck, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

type Vehicle = {
  id: number;
  latitude?: number;
  longitude?: number;
  status?: string;
  truck?: {
    id: number;
    name: string;
    plate: string;
  };
};

type Route = {
  id: number;
  origin: string;
  destination: string;
  status: string;
  truck: {
    id: number;
    name: string;
    plate: string;
  };
  driver: {
    id: number;
    name: string;
  };
};

export default function Mapa() {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<number, L.Marker>>({});
  const socketRef = useSocket();
  
  const [events, setEvents] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    stopped: 0
  });

  useEffect(() => {
    // Inicializar mapa
    const map = L.map('map', { zoomControl: true }).setView([-18.6497, -48.2016], 11);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    return () => {
      map.remove();
    };
  }, []);

  useEffect(() => {
    fetchVehicles();
    fetchRoutes();
    const interval = setInterval(() => {
      fetchVehicles();
      fetchRoutes();
    }, 30000); // Atualizar a cada 30 segundos

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    socket.on('positions:changed', (data: any) => {
      const id = Number(data.vehicleId || data.id);
      const v = {
        id,
        latitude: data.lat || data.latitude,
        longitude: data.lng || data.longitude,
        status: data.status
      };
      addOrUpdateMarker(v);
      toast.success(`Veículo ${id} atualizou posição`);
    });

    socket.on('events:changed', (ev: any) => {
      setEvents(prev => [ev, ...prev].slice(0, 50));
      toast(`Novo evento: ${ev.message}`);
    });

    return () => {
      socket.off('positions:changed');
      socket.off('events:changed');
    };
  }, [socketRef]);

  async function fetchVehicles() {
    try {
      const res = await API.get('/vehicles');
      setVehicles(res.data);
      
      // Atualizar estatísticas
      const total = res.data.length;
      const active = res.data.filter((v: Vehicle) => v.status === 'em_movimento').length;
      const stopped = res.data.filter((v: Vehicle) => v.status === 'parado').length;
      setStats({ total, active, stopped });

      res.data.forEach(addOrUpdateMarker);
    } catch (error) {
      console.error('Erro ao buscar veículos:', error);
    }
  }

  async function fetchRoutes() {
    try {
      const res = await API.get('/routes');
      setRoutes(res.data);
    } catch (error) {
      console.error('Erro ao buscar rotas:', error);
    }
  }

  function addOrUpdateMarker(v: Vehicle) {
    if (!v || !v.latitude || !v.longitude || !mapRef.current) return;

    const existing = markersRef.current[v.id];
    
    // Definir cor baseado no status
    const color = 
      v.status === 'em_movimento' ? '#10B981' :
      v.status === 'parado' ? '#F59E0B' :
      '#3B82F6';

    const icon = L.divIcon({
      html: `
        <div style="
          background: ${color};
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg width="16" height="16" fill="white" viewBox="0 0 24 24">
            <path d="M18 18.5a1.5 1.5 0 0 1-1 1.5H7a1.5 1.5 0 0 1-1-1.5V8a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v10.5zM7 5h10a1 1 0 0 1 1 1v1H6V6a1 1 0 0 1 1-1z"/>
          </svg>
        </div>
      `,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    if (existing) {
      existing.setLatLng([v.latitude, v.longitude]);
      existing.setIcon(icon);
    } else {
      const marker = L.marker([v.latitude, v.longitude], { icon }).addTo(mapRef.current!);
      
      const popupContent = `
        <div style="color: #1A1F2E; min-width: 200px;">
          <div style="font-weight: 700; color: ${color}; margin-bottom: 8px;">
            ${v.truck?.plate || `Veículo ${v.id}`}
          </div>
          <div style="font-size: 12px; margin-bottom: 4px;">
            <strong>Nome:</strong> ${v.truck?.name || '-'}
          </div>
          <div style="font-size: 12px; margin-bottom: 4px;">
            <strong>Status:</strong> 
            <span style="
              padding: 2px 8px;
              border-radius: 12px;
              background: ${color}20;
              color: ${color};
              font-weight: 600;
            ">
              ${v.status || 'Desconhecido'}
            </span>
          </div>
          <div style="font-size: 11px; color: #666; margin-top: 8px;">
            Lat: ${v.latitude.toFixed(4)}, Lng: ${v.longitude.toFixed(4)}
          </div>
        </div>
      `;
      
      marker.bindPopup(popupContent);
      
      marker.on('click', () => {
        setSelectedVehicle(v);
      });
      
      markersRef.current[v.id] = marker;
    }
  }

  function centerMap() {
    if (mapRef.current) {
      mapRef.current.setView([-18.6497, -48.2016], 11);
    }
  }

  function focusVehicle(vehicleId: number) {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (vehicle && vehicle.latitude && vehicle.longitude && mapRef.current) {
      mapRef.current.setView([vehicle.latitude, vehicle.longitude], 15);
      markersRef.current[vehicleId]?.openPopup();
      setSelectedVehicle(vehicle);
    }
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 64px)' }}>
      {/* Sidebar */}
      <div style={{ 
        width: '340px', 
        background: 'var(--panel)', 
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)' }}>
          <h2 className="text-xl font-bold mb-2">Rastreamento em Tempo Real</h2>
          <p className="text-muted text-sm">Araguari-MG</p>
        </div>

        {/* Stats */}
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
          <div className="grid grid-3 gap-2">
            <div className="stat-card" style={{ padding: '12px' }}>
              <div className="stat-label" style={{ fontSize: '10px' }}>Total</div>
              <div className="stat-value" style={{ fontSize: '20px' }}>{stats.total}</div>
            </div>
            <div className="stat-card" style={{ padding: '12px' }}>
              <div className="stat-label" style={{ fontSize: '10px' }}>Ativos</div>
              <div className="stat-value" style={{ fontSize: '20px', color: 'var(--success)' }}>
                {stats.active}
              </div>
            </div>
            <div className="stat-card" style={{ padding: '12px' }}>
              <div className="stat-label" style={{ fontSize: '10px' }}>Parados</div>
              <div className="stat-value" style={{ fontSize: '20px', color: 'var(--warning)' }}>
                {stats.stopped}
              </div>
            </div>
          </div>
        </div>

        {/* Controles */}
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
          <button className="button button-primary" onClick={centerMap} style={{ width: '100%', marginBottom: '8px' }}>
            <Navigation size={16} />
            Centralizar Mapa
          </button>
        </div>

        {/* Lista de Veículos */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
          <h3 className="font-semibold mb-3">Veículos</h3>
          {vehicles.length === 0 ? (
            <div className="text-center text-muted py-4">
              <AlertCircle size={32} style={{ margin: '0 auto 8px' }} />
              <div>Nenhum veículo encontrado</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {vehicles.map(v => (
                <div 
                  key={v.id}
                  className="card"
                  style={{ 
                    padding: '12px', 
                    cursor: 'pointer',
                    borderLeft: `3px solid ${
                      v.status === 'em_movimento' ? 'var(--success)' :
                      v.status === 'parado' ? 'var(--warning)' :
                      'var(--info)'
                    }`
                  }}
                  onClick={() => focusVehicle(v.id)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Truck size={16} />
                    <div className="font-semibold">{v.truck?.plate || `Veículo ${v.id}`}</div>
                  </div>
                  <div className="text-sm text-muted">{v.truck?.name || '-'}</div>
                  <div className="mt-2">
                    <span className={`tag tag-sm ${
                      v.status === 'em_movimento' ? 'tag-success' :
                      v.status === 'parado' ? 'tag-warning' :
                      'tag-info'
                    }`}>
                      {v.status || 'Desconhecido'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Eventos */}
        <div style={{ 
          borderTop: '1px solid var(--border)', 
          padding: '16px',
          maxHeight: '200px',
          overflowY: 'auto'
        }}>
          <h3 className="font-semibold mb-2">Eventos Recentes</h3>
          {events.length === 0 ? (
            <div className="text-muted text-sm">Sem eventos</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {events.slice(0, 5).map((ev, idx) => (
                <div key={idx} style={{ 
                  padding: '8px', 
                  background: 'var(--bg-secondary)', 
                  borderRadius: '6px',
                  fontSize: '12px'
                }}>
                  <div className="font-semibold text-accent">{ev.message || ev.tipo}</div>
                  <div className="text-muted">{new Date(ev.timestamp || ev.data).toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mapa */}
      <div style={{ flex: 1, position: 'relative' }}>
        <div id="map" style={{ height: '100%' }}></div>
        
        {/* Info do Veículo Selecionado */}
        {selectedVehicle && (
          <div style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            background: 'var(--panel)',
            borderRadius: '12px',
            padding: '16px',
            border: '1px solid var(--border)',
            minWidth: '250px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
          }}>
            <div className="flex items-center justify-between mb-3">
              <div className="font-bold text-lg">{selectedVehicle.truck?.plate || `Veículo ${selectedVehicle.id}`}</div>
              <button 
                className="button button-sm" 
                onClick={() => setSelectedVehicle(null)}
                style={{ padding: '4px 8px' }}
              >
                ✕
              </button>
            </div>
            <div className="text-sm mb-2">
              <strong>Nome:</strong> {selectedVehicle.truck?.name || '-'}
            </div>
            <div className="text-sm mb-2">
              <strong>Status:</strong>{' '}
              <span className={`tag ${
                selectedVehicle.status === 'em_movimento' ? 'tag-success' :
                selectedVehicle.status === 'parado' ? 'tag-warning' :
                'tag-info'
              }`}>
                {selectedVehicle.status || 'Desconhecido'}
              </span>
            </div>
            {selectedVehicle.latitude && selectedVehicle.longitude && (
              <div className="text-xs text-muted mt-2">
                {selectedVehicle.latitude.toFixed(4)}, {selectedVehicle.longitude.toFixed(4)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
