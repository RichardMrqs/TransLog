import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Plus, Edit, Trash2, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Rotas() {
  const [rotas, setRotas] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [trucks, setTrucks] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({
    origin: '',
    destination: '',
    km: 0,
    status: 'planejada',
    driverId: '',
    truckId: ''
  });

  useEffect(() => {
    fetchAll();
    fetchDrivers();
    fetchTrucks();
  }, []);

  async function fetchAll() {
    try {
      const res = await API.get('/routes');
      setRotas(res.data);
    } catch (error) {
      toast.error('Erro ao carregar rotas');
    }
  }

  async function fetchDrivers() {
    try {
      const res = await API.get('/drivers');
      setDrivers(res.data);
    } catch (error) {
      console.error(error);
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
      origin: '',
      destination: '',
      km: 0,
      status: 'planejada',
      driverId: '',
      truckId: ''
    });
    setOpen(true);
  }

  function openEdit(row: any) {
    setEditing(row);
    setForm({
      origin: row.origin,
      destination: row.destination,
      km: row.km,
      status: row.status,
      driverId: row.driverId,
      truckId: row.truckId
    });
    setOpen(true);
  }

  async function save() {
    // Validação
    if (!form.origin || !form.destination) {
      toast.error('Origem e destino são obrigatórios');
      return;
    }
    if (!form.driverId || !form.truckId) {
      toast.error('Selecione motorista e caminhão');
      return;
    }
    if (form.km <= 0) {
      toast.error('KM deve ser maior que zero');
      return;
    }

    try {
      if (editing) {
        await API.put(`/routes/${editing.id}`, form);
        toast.success('Rota atualizada com sucesso!');
      } else {
        await API.post('/routes', form);
        toast.success('Rota criada com sucesso!');
      }
      setOpen(false);
      fetchAll();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao salvar rota');
    }
  }

  async function remove(id: any) {
    if (!confirm('Tem certeza que deseja remover esta rota?')) return;
    
    try {
      await API.delete(`/routes/${id}`);
      toast.success('Rota removida com sucesso!');
      fetchAll();
    } catch (error) {
      toast.error('Erro ao remover rota');
    }
  }

  // Filtrar rotas
  const filteredRotas = rotas.filter(r => {
    const matchesSearch = 
      r.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.driver?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.truck?.plate.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || r.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page-content">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Rotas</h1>
          <p className="text-muted">Gerencie rotas e entregas</p>
        </div>
        <button className="button button-primary" onClick={openCreate}>
          <Plus size={16} />
          Nova Rota
        </button>
      </div>

      {/* Filtros */}
      <div className="panel mb-4">
        <div className="grid grid-3 gap-4">
          <div>
            <label className="form-label">
              <Search size={14} style={{ display: 'inline', marginRight: '4px' }} />
              Buscar
            </label>
            <input
              className="input"
              placeholder="Origem, destino, motorista ou placa..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">
              <Filter size={14} style={{ display: 'inline', marginRight: '4px' }} />
              Filtrar por Status
            </label>
            <select
              className="input"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="planejada">Planejada</option>
              <option value="em_andamento">Em Andamento</option>
              <option value="concluida">Concluída</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <div className="stat-card" style={{ flex: 1 }}>
              <div className="stat-label">Total de Rotas</div>
              <div className="stat-value" style={{ fontSize: '24px' }}>{filteredRotas.length}</div>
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
                <th>Origem</th>
                <th>Destino</th>
                <th>KM</th>
                <th>Status</th>
                <th>Motorista</th>
                <th>Caminhão</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredRotas.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center text-muted">
                    Nenhuma rota encontrada
                  </td>
                </tr>
              ) : (
                filteredRotas.map(row => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.origin}</td>
                    <td>{row.destination}</td>
                    <td>{row.km} km</td>
                    <td>
                      <span className={`tag ${
                        row.status === 'concluida' ? 'tag-success' :
                        row.status === 'em_andamento' ? 'tag-warning' :
                        'tag-info'
                      }`}>
                        {row.status === 'planejada' ? 'Planejada' :
                         row.status === 'em_andamento' ? 'Em Andamento' :
                         'Concluída'}
                      </span>
                    </td>
                    <td>{row.driver?.name || '-'}</td>
                    <td>{row.truck?.plate || '-'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="button button-sm" onClick={() => openEdit(row)}>
                          <Edit size={14} />
                        </button>
                        <button className="button button-sm button-danger" onClick={() => remove(row.id)}>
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
              <h2 className="modal-title">{editing ? 'Editar Rota' : 'Nova Rota'}</h2>
              <button className="button button-sm" onClick={() => setOpen(false)}>✕</button>
            </div>

            <div>
              <div className="form-group">
                <label className="form-label">Origem *</label>
                <input
                  className="input"
                  value={form.origin}
                  onChange={e => setForm({ ...form, origin: e.target.value })}
                  placeholder="Ex: São Paulo - SP"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Destino *</label>
                <input
                  className="input"
                  value={form.destination}
                  onChange={e => setForm({ ...form, destination: e.target.value })}
                  placeholder="Ex: Rio de Janeiro - RJ"
                />
              </div>

              <div className="grid grid-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Distância (KM) *</label>
                  <input
                    type="number"
                    className="input"
                    value={form.km}
                    onChange={e => setForm({ ...form, km: Number(e.target.value) })}
                    min="1"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Status *</label>
                  <select
                    className="input"
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="planejada">Planejada</option>
                    <option value="em_andamento">Em Andamento</option>
                    <option value="concluida">Concluída</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Motorista *</label>
                  <select
                    className="input"
                    value={form.driverId}
                    onChange={e => setForm({ ...form, driverId: Number(e.target.value) })}
                  >
                    <option value="">Selecione...</option>
                    {drivers.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Caminhão *</label>
                  <select
                    className="input"
                    value={form.truckId}
                    onChange={e => setForm({ ...form, truckId: Number(e.target.value) })}
                  >
                    <option value="">Selecione...</option>
                    {trucks.map(t => (
                      <option key={t.id} value={t.id}>{t.plate} - {t.name}</option>
                    ))}
                  </select>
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
