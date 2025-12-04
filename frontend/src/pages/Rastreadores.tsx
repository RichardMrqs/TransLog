import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Plus, Edit, Trash2, Search, MapPin, Navigation, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Rastreadores() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [trucks, setTrucks] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [addressSearch, setAddressSearch] = useState('');
  const [searchingAddress, setSearchingAddress] = useState(false);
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
      toast.error('Erro ao carregar rastreadores');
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

  async function searchAddress() {
    if (!addressSearch.trim()) {
      toast.error('Digite um endereço para buscar');
      return;
    }

    setSearchingAddress(true);
    try {
      // Usar API de Geocoding do OpenStreetMap (Nominatim)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(addressSearch)}&format=json&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        
        setForm({
          ...form,
          latitude: lat,
          longitude: lng
        });
        
        toast.success(`Endereço encontrado! ${data[0].display_name}`);
      } else {
        toast.error('Endereço não encontrado. Tente ser mais específico.');
      }
    } catch (error) {
      console.error('Erro ao buscar endereço:', error);
      toast.error('Erro ao buscar endereço. Tente novamente.');
    } finally {
      setSearchingAddress(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setAddressSearch('');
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
    setAddressSearch('');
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
        toast.success('Rastreador atualizado com sucesso!');
      } else {
        await API.post('/vehicles', form);
        toast.success('Rastreador criado com sucesso!');
      }
      setOpen(false);
      fetchAll();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao salvar rastreador');
    }
  }

  async function remove(id: any) {
    if (!confirm('Tem certeza que deseja remover este rastreador?')) return;
    
    try {
      await API.delete(`/vehicles/${id}`);
      toast.success('Rastreador removido com sucesso!');
      fetchAll();
    } catch (error) {
      toast.error('Erro ao remover rastreador');
    }
  }

  async function updatePosition(id: number) {
    const address = prompt('Digite o endereço (ex: Rua das Flores, Araguari-MG):');
    
    if (!address) return;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);

        await API.put(`/vehicles/${id}`, {
          latitude: lat,
          longitude: lng
        });
        
        toast.success(`Posição atualizada! ${data[0].display_name}`);
        fetchAll();
      } else {
        toast.error('Endereço não encontrado');
      }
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
          <h1 className="text-2xl font-bold">Gestão de Rastreadores</h1>
          <p className="text-muted">Gerencie posições e status dos rastreadores GPS</p>
        </div>
        <button className="button button-primary" onClick={openCreate}>
          <Plus size={16} />
          Novo Rastreador
        </button>
      </div>

      {/* Info Box */}
      <div className="panel mb-4" style={{ background: 'rgba(59, 130, 246, 0.1)', borderColor: 'var(--accent)' }}>
        <div className="flex items-start gap-3">
          <MapPin size={24} className="text-accent" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div className="font-semibold mb-1">ℹ️ O que são Rastreadores?</div>
            <div className="text-sm text-muted">
              Rastreadores são os <strong>dispositivos GPS</strong> instalados nos caminhões. Cada rastreador tem uma posição 
              e status que aparecem no mapa. Um caminhão precisa ter um rastreador associado para ser monitorado.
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
              <div className="stat-label">Total de Rastreadores</div>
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
                    Nenhum rastreador encontrado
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
                          title="Atualizar Posição por Endereço"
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
              <h2 className="modal-title">{editing ? 'Editar Rastreador' : 'Novo Rastreador'}</h2>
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

              {/* Busca por Endereço */}
              <div className="panel" style={{ background: 'rgba(16, 185, 129, 0.1)', borderColor: 'var(--success)', padding: '16px', marginBottom: '16px' }}>
                <label className="form-label">
                  <MapPin size={14} style={{ display: 'inline', marginRight: '4px' }} />
                  Buscar por Endereço
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    className="input"
                    placeholder="Ex: Rua das Flores, Araguari-MG"
                    value={addressSearch}
                    onChange={e => setAddressSearch(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && searchAddress()}
                  />
                  <button 
                    className="button button-success" 
                    onClick={searchAddress}
                    disabled={searchingAddress}
                  >
                    {searchingAddress ? <Loader size={16} className="animate-spin" /> : <Search size={16} />}
                    Buscar
                  </button>
                </div>
                <div className="text-xs text-muted mt-2">
                  💡 Digite o endereço completo (rua, cidade, estado) para melhor precisão
                </div>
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
                  <strong>💡 Exemplos de endereços em Araguari-MG:</strong>
                  <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                    <li>Praça Manoel Bonito, Araguari-MG</li>
                    <li>Avenida Minas Gerais, Araguari-MG</li>
                    <li>Rua Coronel Teodolino, Araguari-MG</li>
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
