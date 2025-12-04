import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Plus, Edit, Trash2, Search, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Motoristas() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({ name: '', cnh: '', monthsWorked: 0 });

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    try {
      const res = await API.get('/drivers');
      setDrivers(res.data);
    } catch (error) {
      toast.error('Erro ao carregar motoristas');
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({ name: '', cnh: '', monthsWorked: 0 });
    setOpen(true);
  }

  function openEdit(row: any) {
    setEditing(row);
    setForm({ name: row.name, cnh: row.cnh, monthsWorked: row.monthsWorked });
    setOpen(true);
  }

  async function save() {
    // Validação
    if (!form.name || !form.cnh) {
      toast.error('Nome e CNH são obrigatórios');
      return;
    }
    if (form.monthsWorked < 0) {
      toast.error('Meses trabalhados não pode ser negativo');
      return;
    }

    try {
      if (editing) {
        await API.put(`/drivers/${editing.id}`, form);
        toast.success('Motorista atualizado com sucesso!');
      } else {
        await API.post('/drivers', form);
        toast.success('Motorista criado com sucesso!');
      }
      setOpen(false);
      fetchAll();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao salvar motorista');
    }
  }

  async function remove(id: any) {
    if (!confirm('Tem certeza que deseja remover este motorista?')) return;
    
    try {
      await API.delete(`/drivers/${id}`);
      toast.success('Motorista removido com sucesso!');
      fetchAll();
    } catch (error) {
      toast.error('Erro ao remover motorista');
    }
  }

  const filteredDrivers = drivers.filter(d =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.cnh.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="page-content">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Motoristas</h1>
          <p className="text-muted">Gerencie a equipe de motoristas</p>
        </div>
        <button className="button button-primary" onClick={openCreate}>
          <Plus size={16} />
          Novo Motorista
        </button>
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
              placeholder="Nome ou CNH..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <div className="stat-card" style={{ flex: 1 }}>
              <div className="stat-label">Total de Motoristas</div>
              <div className="stat-value" style={{ fontSize: '24px' }}>{filteredDrivers.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Cards de Motoristas */}
      <div className="grid grid-3 gap-4">
        {filteredDrivers.length === 0 ? (
          <div className="panel" style={{ gridColumn: 'span 3', textAlign: 'center', padding: '40px' }}>
            <User size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
            <p className="text-muted">Nenhum motorista encontrado</p>
          </div>
        ) : (
          filteredDrivers.map(driver => (
            <div key={driver.id} className="card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold'
                  }}>
                    {driver.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold">{driver.name}</div>
                    <div className="text-xs text-muted">CNH: {driver.cnh}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-2 gap-2 mb-3">
                <div className="stat-card" style={{ padding: '8px' }}>
                  <div className="stat-label" style={{ fontSize: '10px' }}>Meses</div>
                  <div className="stat-value" style={{ fontSize: '18px' }}>{driver.monthsWorked}</div>
                </div>
                <div className="stat-card" style={{ padding: '8px' }}>
                  <div className="stat-label" style={{ fontSize: '10px' }}>Total KM</div>
                  <div className="stat-value" style={{ fontSize: '18px' }}>{driver.totalKm || 0}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="button button-sm" onClick={() => openEdit(driver)} style={{ flex: 1 }}>
                  <Edit size={14} />
                  Editar
                </button>
                <button className="button button-sm button-danger" onClick={() => remove(driver.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {open && (
        <div className="modal-overlay" onClick={() => setOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editing ? 'Editar Motorista' : 'Novo Motorista'}</h2>
              <button className="button button-sm" onClick={() => setOpen(false)}>✕</button>
            </div>

            <div>
              <div className="form-group">
                <label className="form-label">Nome Completo *</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex: João da Silva"
                />
              </div>

              <div className="form-group">
                <label className="form-label">CNH *</label>
                <input
                  className="input"
                  value={form.cnh}
                  onChange={e => setForm({ ...form, cnh: e.target.value })}
                  placeholder="Ex: 12345678901"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Meses Trabalhados *</label>
                <input
                  type="number"
                  className="input"
                  value={form.monthsWorked}
                  onChange={e => setForm({ ...form, monthsWorked: Number(e.target.value) })}
                  min="0"
                />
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
