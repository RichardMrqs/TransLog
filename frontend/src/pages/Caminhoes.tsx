import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Plus, Edit, Trash2, Search, Truck as TruckIcon } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Caminhoes() {
  const [trucks, setTrucks] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({ name: '', plate: '' });

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    try {
      const res = await API.get('/trucks');
      setTrucks(res.data);
    } catch (error) {
      toast.error('Erro ao carregar caminhões');
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({ name: '', plate: '' });
    setOpen(true);
  }

  function openEdit(row: any) {
    setEditing(row);
    setForm({ name: row.name, plate: row.plate });
    setOpen(true);
  }

  async function save() {
    // Validação
    if (!form.name || !form.plate) {
      toast.error('Nome e placa são obrigatórios');
      return;
    }

    try {
      if (editing) {
        await API.put(`/trucks/${editing.id}`, form);
        toast.success('Caminhão atualizado com sucesso!');
      } else {
        await API.post('/trucks', form);
        toast.success('Caminhão criado com sucesso!');
      }
      setOpen(false);
      fetchAll();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao salvar caminhão');
    }
  }

  async function remove(id: any) {
    if (!confirm('Tem certeza que deseja remover este caminhão?')) return;
    
    try {
      await API.delete(`/trucks/${id}`);
      toast.success('Caminhão removido com sucesso!');
      fetchAll();
    } catch (error) {
      toast.error('Erro ao remover caminhão');
    }
  }

  const filteredTrucks = trucks.filter(t =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.plate.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="page-content">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Caminhões</h1>
          <p className="text-muted">Gerencie a frota de veículos</p>
        </div>
        <button className="button button-primary" onClick={openCreate}>
          <Plus size={16} />
          Novo Caminhão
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
              placeholder="Nome ou placa..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <div className="stat-card" style={{ flex: 1 }}>
              <div className="stat-label">Total de Caminhões</div>
              <div className="stat-value" style={{ fontSize: '24px' }}>{filteredTrucks.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Cards de Caminhões */}
      <div className="grid grid-4 gap-4">
        {filteredTrucks.length === 0 ? (
          <div className="panel" style={{ gridColumn: 'span 4', textAlign: 'center', padding: '40px' }}>
            <TruckIcon size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
            <p className="text-muted">Nenhum caminhão encontrado</p>
          </div>
        ) : (
          filteredTrucks.map(truck => (
            <div key={truck.id} className="card">
              <div className="flex items-center justify-between mb-3">
                <TruckIcon size={32} className="text-accent" />
                <div className="tag tag-info">{truck.plate}</div>
              </div>

              <div className="font-semibold mb-2">{truck.name}</div>

              <div className="stat-card mb-3" style={{ padding: '8px' }}>
                <div className="stat-label" style={{ fontSize: '10px' }}>Total KM Rodados</div>
                <div className="stat-value" style={{ fontSize: '20px' }}>{truck.totalKm || 0}</div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="button button-sm" onClick={() => openEdit(truck)} style={{ flex: 1 }}>
                  <Edit size={14} />
                  Editar
                </button>
                <button className="button button-sm button-danger" onClick={() => remove(truck.id)}>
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
              <h2 className="modal-title">{editing ? 'Editar Caminhão' : 'Novo Caminhão'}</h2>
              <button className="button button-sm" onClick={() => setOpen(false)}>✕</button>
            </div>

            <div>
              <div className="form-group">
                <label className="form-label">Nome/Modelo *</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex: Volvo FH 540"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Placa *</label>
                <input
                  className="input"
                  value={form.plate}
                  onChange={e => setForm({ ...form, plate: e.target.value.toUpperCase() })}
                  placeholder="Ex: ABC-1234"
                  maxLength={8}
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
