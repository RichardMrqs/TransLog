import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { 
  BarChart, Bar, PieChart, Pie, LineChart, Line, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, Cell 
} from 'recharts';
import { 
  Download, FileText, FileSpreadsheet, 
  TrendingUp, Truck, Users, MapPin 
} from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function Relatorios() {
  const [filters, setFilters] = useState({
    driver: '',
    truck: '',
    status: '',
    periodStart: '',
    periodEnd: ''
  });
  
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [trucks, setTrucks] = useState<any[]>([]);

  useEffect(() => {
    fetchDrivers();
    fetchTrucks();
    fetchReport();
  }, []);

  async function fetchDrivers() {
    try {
      const res = await API.get('/drivers');
      setDrivers(res.data);
    } catch (error) {
      console.error('Erro ao buscar motoristas:', error);
    }
  }

  async function fetchTrucks() {
    try {
      const res = await API.get('/trucks');
      setTrucks(res.data);
    } catch (error) {
      console.error('Erro ao buscar caminhões:', error);
    }
  }

  async function fetchReport() {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filters.driver) qs.set('driver', filters.driver);
      if (filters.truck) qs.set('truck', filters.truck);
      if (filters.status) qs.set('status', filters.status);
      if (filters.periodStart) qs.set('periodStart', filters.periodStart);
      if (filters.periodEnd) qs.set('periodEnd', filters.periodEnd);

      const res = await API.get(`/reports?${qs.toString()}`);
      setReport(res.data);
      toast.success('Relatório atualizado!');
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      toast.error('Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  }

  function exportToCSV() {
    if (!report || !report.routes) return;
    
    const rows = report.routes;
    const header = ['ID', 'Origem', 'Destino', 'KM', 'Status', 'Motorista', 'Caminhão'];
    const csv = [header.join(',')].concat(
      rows.map((r: any) => [
        r.id,
        `"${r.origin}"`,
        `"${r.destination}"`,
        r.km,
        r.status,
        `"${r.driver?.name ?? ''}"`,
        `"${r.truck?.plate ?? ''}"`
      ].join(','))
    ).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exportado com sucesso!');
  }

  function exportToExcel() {
    if (!report || !report.routes) return;

    const data = report.routes.map((r: any) => ({
      ID: r.id,
      Origem: r.origin,
      Destino: r.destination,
      KM: r.km,
      Status: r.status,
      Motorista: r.driver?.name ?? '',
      Caminhão: r.truck?.plate ?? ''
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Relatório');
    XLSX.writeFile(wb, `relatorio_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast.success('Excel exportado com sucesso!');
  }

  function exportToPDF() {
    if (!report || !report.routes) return;

    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Relatório TransLog', 14, 20);
    
    doc.setFontSize(10);
    doc.text(`Gerado em: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 14, 28);

    const tableData = report.routes.map((r: any) => [
      r.id,
      r.origin,
      r.destination,
      r.km,
      r.status,
      r.driver?.name ?? '',
      r.truck?.plate ?? ''
    ]);

    (doc as any).autoTable({
      head: [['ID', 'Origem', 'Destino', 'KM', 'Status', 'Motorista', 'Caminhão']],
      body: tableData,
      startY: 35,
      styles: { fontSize: 8 }
    });

    doc.save(`relatorio_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    toast.success('PDF exportado com sucesso!');
  }

  // Dados para gráficos
  const statusData = report?.routes ? [
    { name: 'Planejada', value: report.routes.filter((r: any) => r.status === 'planejada').length },
    { name: 'Em Andamento', value: report.routes.filter((r: any) => r.status === 'em_andamento').length },
    { name: 'Concluída', value: report.routes.filter((r: any) => r.status === 'concluida').length }
  ].filter(d => d.value > 0) : [];

  const driverKmData = report?.drivers ? report.drivers.map((d: any) => ({
    name: d.name,
    km: d.totalKm
  })).sort((a: any, b: any) => b.km - a.km).slice(0, 5) : [];

  const truckKmData = report?.trucks ? report.trucks.map((t: any) => ({
    name: t.plate,
    km: t.totalKm
  })).sort((a: any, b: any) => b.km - a.km).slice(0, 5) : [];

  const totalKm = report?.routes ? report.routes.reduce((sum: number, r: any) => sum + r.km, 0) : 0;
  const avgKm = report?.routes && report.routes.length > 0 ? Math.round(totalKm / report.routes.length) : 0;

  return (
    <div className="page-content">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">Relatórios e Analytics</h1>
          <p className="text-muted">Visualize métricas e exporte dados</p>
        </div>
        <div className="flex gap-2">
          <button className="button button-sm" onClick={exportToCSV}>
            <FileText size={16} />
            CSV
          </button>
          <button className="button button-sm" onClick={exportToExcel}>
            <FileSpreadsheet size={16} />
            Excel
          </button>
          <button className="button button-sm" onClick={exportToPDF}>
            <Download size={16} />
            PDF
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="panel mb-4">
        <h3 className="font-semibold mb-3">Filtros</h3>
        <div className="grid grid-4 gap-4">
          <div>
            <label className="form-label">Motorista</label>
            <select 
              className="input" 
              value={filters.driver} 
              onChange={e => setFilters({ ...filters, driver: e.target.value })}
            >
              <option value="">Todos</option>
              {drivers.map(d => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Caminhão</label>
            <select 
              className="input" 
              value={filters.truck} 
              onChange={e => setFilters({ ...filters, truck: e.target.value })}
            >
              <option value="">Todos</option>
              {trucks.map(t => (
                <option key={t.id} value={t.plate}>{t.plate} - {t.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Status</label>
            <select 
              className="input" 
              value={filters.status} 
              onChange={e => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">Todos</option>
              <option value="planejada">Planejada</option>
              <option value="em_andamento">Em Andamento</option>
              <option value="concluida">Concluída</option>
            </select>
          </div>

          <div>
            <button 
              className="button button-primary" 
              onClick={fetchReport}
              disabled={loading}
              style={{ marginTop: '24px', width: '100%' }}
            >
              {loading ? 'Carregando...' : 'Filtrar'}
            </button>
          </div>
        </div>
      </div>

      {/* Cards de Métricas */}
      {report && (
        <>
          <div className="grid grid-4 gap-4 mb-4">
            <div className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="stat-label">Total de Rotas</div>
                  <div className="stat-value">{report.totalRoutes || 0}</div>
                </div>
                <MapPin size={32} className="text-accent" />
              </div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="stat-label">Total KM</div>
                  <div className="stat-value">{totalKm.toLocaleString()}</div>
                </div>
                <TrendingUp size={32} className="text-success" />
              </div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="stat-label">Motoristas</div>
                  <div className="stat-value">{report.drivers?.length || 0}</div>
                </div>
                <Users size={32} className="text-warning" />
              </div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="stat-label">Caminhões</div>
                  <div className="stat-value">{report.trucks?.length || 0}</div>
                </div>
                <Truck size={32} className="text-info" />
              </div>
            </div>
          </div>

          {/* Gráficos */}
          <div className="grid grid-2 gap-4 mb-4">
            {/* Gráfico de Status */}
            <div className="panel">
              <h3 className="font-semibold mb-4">Distribuição por Status</h3>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => entry.name}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted py-8">Sem dados</div>
              )}
            </div>

            {/* Gráfico de KM por Motorista */}
            <div className="panel">
              <h3 className="font-semibold mb-4">Top 5 Motoristas (KM)</h3>
              {driverKmData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={driverKmData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="name" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip 
                      contentStyle={{ background: '#1A1F2E', border: '1px solid #333' }}
                    />
                    <Bar dataKey="km" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted py-8">Sem dados</div>
              )}
            </div>
          </div>

          {/* Gráfico de KM por Caminhão */}
          <div className="panel mb-4">
            <h3 className="font-semibold mb-4">Top 5 Caminhões (KM)</h3>
            {truckKmData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={truckKmData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="name" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip 
                    contentStyle={{ background: '#1A1F2E', border: '1px solid #333' }}
                  />
                  <Bar dataKey="km" fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-muted py-8">Sem dados</div>
            )}
          </div>

          {/* Tabela de Rotas */}
          <div className="panel">
            <h3 className="font-semibold mb-4">Detalhes das Rotas</h3>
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
                  </tr>
                </thead>
                <tbody>
                  {report.routes && report.routes.length > 0 ? (
                    report.routes.map((route: any) => (
                      <tr key={route.id}>
                        <td>{route.id}</td>
                        <td>{route.origin}</td>
                        <td>{route.destination}</td>
                        <td>{route.km} km</td>
                        <td>
                          <span className={`tag ${
                            route.status === 'concluida' ? 'tag-success' :
                            route.status === 'em_andamento' ? 'tag-warning' :
                            'tag-info'
                          }`}>
                            {route.status === 'planejada' ? 'Planejada' :
                             route.status === 'em_andamento' ? 'Em Andamento' :
                             'Concluída'}
                          </span>
                        </td>
                        <td>{route.driver?.name || '-'}</td>
                        <td>{route.truck?.plate || '-'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center text-muted">
                        Nenhuma rota encontrada
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
