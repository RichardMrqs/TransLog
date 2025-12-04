import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Plus, Edit, Trash2, Search, MapPin, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Veiculos() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [trucks, setTrucks] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({
    truckId: '',
    latitude: -18.6497,
    longitude: -48.2016,
    status: 'parado'
  });

  useEffect(() => {
    fetchAll();
    fetchTrucks();
  }, []);

  async function fetchAll() {
    try {
      const res = await API.get('/vehicles');
      setVehicles(res.data);
    } catch (error) {
      toast.error('Erro ao carregar veículos');
    }
  }

  async function fetchTrucks() {
    try {
      const res = await API.get('/trucks');
      setTrucks(res.data);
    } catch (error) {
      console.error(error);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({
      truckId: '',
      latitude: -18.6497,
      longitude: -48.2016,
      status: 'parado'
    });
    setOpen(true);
  }

  function openEdit(row: any) {
    setEditing(row);
    setForm({
      truckId: row.truckId,
      latitude: row.latitude || -18.6497,
      longitude: row.longitude || -48.2016,
      status: row.status || 'parado'
    });
    setOpen(true);
  }

  async function save() {
    // Validação
    if (!form.truckId) {
      toast.error('Selecione um caminhão');
      return;
    }
    if (!form.latitude || !form.longitude) {
      toast.error('Latitude e longitude são obrigatórias');
      return;
    }

    try {
      if (editing) {
        await API.put(`/vehicles/${editing.id}`, form);
        toast.success('Veículo atualizado com sucesso!');
      } else {
        await API.post('/vehicles', form);
        toast.success('Veículo criado com sucesso!');
      }
      setOpen(false);
      fetchAll();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao salvar veículo');
    }
  }

  async function remove(id: any) {
    if (!confirm('Tem certeza que deseja remover este veículo?')) return;
    
    try {
      await API.delete(`/vehicles/${id}`);
      toast.success('Veículo removido com sucesso!');
      fetchAll();
    } catch (error) {
      toast.error('Erro ao remover veículo');
    }
  }

  async function updatePosition(id: number) {
    const lat = prompt('Digite a nova latitude:', '-18.6497');
    const lng = prompt('Digite a nova longitude:', '-48.2016');
    
    if (!lat || !lng) return;

    try {
      await API.put(`/vehicles/${id}`, {
        latitude: parseFloat(lat),
        longitude: parseFloat(lng)
      });
      toast.success('Posição atualizada!');
      fetchAll();
    } catch (error) {
      toast.error('Erro ao atualizar posição');
    }
  }

  const filteredVehicles = vehicles.filter(v => {
    const truckInfo = v.truck ? `${v.truck.name} ${v.truck.plate}` : '';
    return truckInfo.toLowerCase().includes(searchTerm.toLowerCase()) ||
           v.status?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="page-content">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Veículos</h1>
          <p className="text-muted">Gerencie posições e status dos veículos no mapa</p>
        </div>
        <button className="button button-primary" onClick={openCreate}>
          <Plus size={16} />
          Novo Veículo
        </button>
      </div>

      {/* Info Box */}
      <div className="panel mb-4" style={{ background: 'rgba(59, 130, 246, 0.1)', borderColor: 'var(--accent)' }}>
        <div className="flex items-start gap-3">
          <MapPin size={24} className="text-accent" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div className="font-semibold mb-1">ℹ️ O que são Veículos?</div>
            <div className="text-sm text-muted">
              Veículos são os <strong>dados de rastreamento</strong> dos caminhões. Cada veículo tem uma posição (latitude/longitude) 
              e status que aparecem no mapa. Um caminhão precisa ter um veículo associado para ser rastreado.
            </div>
          </div>
        </div>
      </div>

      {/* Filtros e Stats */}
      <div className="panel mb-4">
        <div className="grid grid-3 gap-4">
          <div style={{ gridColumn: 'span 2' }}>
            <label className="form-label">
              <Search size={14} style={{ display: 'inline', marginRight: '4px' }} />
              Buscar
            </label>
            <input
              className="input"
              placeholder="Caminhão, placa ou status..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <div className="stat-card" style={{ flex: 1 }}>
              <div className="stat-label">Total de Veículos</div>
              <div className="stat-value" style={{ fontSize: '24px' }}>{filteredVehicles.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="panel">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Caminhão</th>
                <th>Placa</th>
                <th>Latitude</th>
                <th>Longitude</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-muted">
                    Nenhum veículo encontrado
                  </td>
                </tr>
              ) : (
                filteredVehicles.map(vehicle => (
                  <tr key={vehicle.id}>
                    <td>{vehicle.id}</td>
                    <td>{vehicle.truck?.name || '-'}</td>
                    <td>
                      {vehicle.truck?.plate ? (
                        <span className="tag tag-info">{vehicle.truck.plate}</span>
                      ) : '-'}
                    </td>
                    <td>{vehicle.latitude?.toFixed(4) || '-'}</td>
                    <td>{vehicle.longitude?.toFixed(4) || '-'}</td>
                    <td>
                      <span className={`tag ${
                        vehicle.status === 'em_movimento' ? 'tag-success' :
                        vehicle.status === 'parado' ? 'tag-warning' :
                        'tag-info'
                      }`}>
                        {vehicle.status || 'Desconhecido'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="button button-sm" 
                          onClick={() => updatePosition(vehicle.id)}
                          title="Atualizar Posição"
                        >
                          <Navigation size={14} />
                        </button>
                        <button className="button button-sm" onClick={() => openEdit(vehicle)}>
                          <Edit size={14} />
                        </button>
                        <button className="button button-sm button-danger" onClick={() => remove(vehicle.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {open && (
        <div className="modal-overlay" onClick={() => setOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editing ? 'Editar Veículo' : 'Novo Veículo'}</h2>
              <button className="button button-sm" onClick={() => setOpen(false)}>✕</button>
            </div>

            <div>
              <div className="form-group">
                <label className="form-label">Caminhão *</label>
                <select
                  className="input"
                  value={form.truckId}
                  onChange={e => setForm({ ...form, truckId: e.target.value })}
                  disabled={!!editing}
                >
                  <option value="">Selecione...</option>
                  {trucks.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.plate} - {t.name}
                    </option>
                  ))}
                </select>
                {editing && (
                  <div className="text-xs text-muted mt-1">
                    ⚠️ Não é possível alterar o caminhão após criação
                  </div>
                )}
              </div>

              <div className="grid grid-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Latitude *</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="input"
                    value={form.latitude}
                    onChange={e => setForm({ ...form, latitude: parseFloat(e.target.value) })}
                    placeholder="-18.6497"
                  />
                  <div className="text-xs text-muted mt-1">
                    Araguari-MG: -18.6497
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Longitude *</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="input"
                    value={form.longitude}
                    onChange={e => setForm({ ...form, longitude: parseFloat(e.target.value) })}
                    placeholder="-48.2016"
                  />
                  <div className="text-xs text-muted mt-1">
                    Araguari-MG: -48.2016
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Status *</label>
                <select
                  className="input"
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                >
                  <option value="parado">Parado</option>
                  <option value="em_movimento">Em Movimento</option>
                  <option value="manutencao">Manutenção</option>
                </select>
              </div>

              <div className="panel" style={{ background: 'rgba(245, 158, 11, 0.1)', borderColor: 'var(--warning)', padding: '12px', marginTop: '16px' }}>
                <div className="text-sm">
                  <strong>💡 Dica:</strong> Use coordenadas próximas a Araguari-MG para os veículos aparecerem no mapa:
                  <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                    <li>Latitude: entre -18.60 e -18.70</li>
                    <li>Longitude: entre -48.15 e -48.25</li>
                  </ul>
                </div>
              </div>

              <div className="form-actions">
                <button className="button button-primary" onClick={save}>
                  Salvar
                </button>
                <button className="button" onClick={() => setOpen(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
