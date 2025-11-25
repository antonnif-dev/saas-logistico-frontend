import React, { useState, useEffect, useMemo, useContext, createContext } from 'react';
import {
  Truck, Package, Users, BarChart3, Settings, LogOut,
  MapPin, Calendar, DollarSign, AlertTriangle, CheckCircle,
  Search, Plus, Filter, ShoppingCart, Box, Activity,
  FileText, TrendingUp, Layers, ChevronRight, Menu, X,
  ClipboardList, Smartphone, QrCode, MoreVertical
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

/**
 * 🎨 DESIGN SYSTEM & MIXINS
 * Tokens de estilo centralizados.
 *
 * Nota: card agora inclui min-w-0 para evitar problemas de shrink dentro de flex containers.
 */
const MIXINS = {
  // Inputs e Formuários
  input: "w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 md:p-2.5 transition-colors disabled:opacity-50 disabled:bg-slate-100",
  label: "block mb-1.5 text-sm font-medium text-slate-700",
  select: "bg-white border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-3 md:p-2.5 appearance-none",
  textarea: "block p-3 md:p-2.5 w-full text-sm text-slate-900 bg-white rounded-lg border border-slate-300 focus:ring-blue-500 focus:border-blue-500",

  // Containers e Cards
  // adicionado min-w-0 para que não shinkem dentro de flex parents
  card: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden w-full min-w-0",
  cardHeader: "px-4 py-3 md:px-6 md:py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-2",
  cardBody: "p-4 md:p-6",

  // Botões
  btnBase: "flex items-center justify-center gap-2 font-medium rounded-lg text-sm px-4 py-3 md:py-2 md:px-5 focus:outline-none transition-all active:scale-95",
  btnPrimary: "text-white bg-[var(--color-primary)] hover:bg-blue-700 focus:ring-4 focus:ring-blue-300",
  btnSecondary: "text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 focus:ring-4 focus:ring-slate-100",
  btnGhost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  btnDanger: "text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300",

  // Tipografia
  heading1: "text-2xl md:text-3xl font-bold text-slate-900 tracking-tight",
  heading2: "text-xl font-bold text-slate-800",
  subtext: "text-sm text-slate-500",
};

/**
 * CONFIGURAÇÃO E DADOS MOCKADOS
 */
const TENANT_CONFIGS = {
  'logistica-pura': { id: 't1', name: 'TransRapid', type: 'LOGISTICS_ONLY', theme: 'blue', modules: ['fleet', 'routing', 'delivery_flow'] },
  'ecommerce-vendas': { id: 't2', name: 'ShopStyle', type: 'SALES_ONLY', theme: 'emerald', modules: ['inventory', 'integrations'] },
  'full-saas': { id: 't3', name: 'OmniGlobal', type: 'HYBRID', theme: 'indigo', modules: ['fleet', 'inventory', 'routing', 'integrations'] }
};

const MOCK_DATA = {
  fleet: [
    { id: 'V01', plate: 'ABC-1234', driver: 'Carlos Silva', status: 'active', type: 'Van' },
    { id: 'V02', plate: 'XYZ-9876', driver: 'Mariana Costa', status: 'maintenance', type: 'Caminhão' },
    { id: 'V03', plate: 'DEF-5555', driver: 'Pedro Santos', status: 'active', type: 'Moto' },
    { id: 'V04', plate: 'GHI-1010', driver: 'Roberto Dias', status: 'active', type: 'Van' },
    { id: 'V05', plate: 'JKL-2020', driver: 'Ana Souza', status: 'active', type: 'Vuc' },
  ],
  inventory: [
    { id: 'P01', name: 'Tênis Runner', sku: 'NK-001', stock: 120, price: 299.90, status: 'ok' },
    { id: 'P02', name: 'Meia Esportiva', sku: 'NK-002', stock: 15, price: 19.90, status: 'low' },
    { id: 'P03', name: 'Boné Pro', sku: 'AD-101', stock: 0, price: 59.90, status: 'critical' },
    { id: 'P04', name: 'Camiseta Dry', sku: 'AD-102', stock: 500, price: 89.90, status: 'ok' },
  ]
};

/**
 * CONTEXTO GLOBAL
 */
const AppContext = createContext();
const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const login = (key) => {
    setTenant(TENANT_CONFIGS[key]);
    setUser({ name: 'Admin', role: 'Gestor' });
    setCurrentView('dashboard');
  };

  return (
    <AppContext.Provider value={{ user, tenant, currentView, setCurrentView, login, isSidebarOpen, setSidebarOpen }}>
      {children}
    </AppContext.Provider>
  );
};

/**
 * COMPONENTES DE UI
 */
const Button = ({ children, variant = 'primary', className = '', icon: Icon, onClick }) => {
  const variantClass = {
    primary: MIXINS.btnPrimary,
    secondary: MIXINS.btnSecondary,
    ghost: MIXINS.btnGhost,
    danger: MIXINS.btnDanger
  }[variant] || MIXINS.btnPrimary;

  return (
    <button onClick={onClick} className={`${MIXINS.btnBase} ${variantClass} ${className}`}>
      {Icon && <Icon size={18} className="shrink-0" />}
      <span>{children}</span>
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div className="mb-4 w-full">
    {label && <label className={MIXINS.label}>{label}</label>}
    <input className={MIXINS.input} {...props} />
  </div>
);

const Badge = ({ status, children }) => {
  const colors = {
    active: 'bg-green-100 text-green-700 border-green-200',
    ok: 'bg-green-100 text-green-700 border-green-200',
    maintenance: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    low: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    critical: 'bg-red-100 text-red-700 border-red-200'
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colors[status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      {children}
    </span>
  );
};

/**
 * DataGrid (refatorado para garantir full width)
 * - wrapper com min-w-0
 * - overflow-x-auto fora do card para evitar sensação de "caixa limitada"
 * - tabela com min-w-full
 */
const ResponsiveDataGrid = ({ data, columns, renderMobileCard }) => {
  return (
    <div className="w-full min-w-0">
      {/* MOBILE VIEW */}
      <div className="grid grid-cols-1 gap-4 md:hidden w-full">
        {data.map((item, idx) => (
          <div key={idx} className={`${MIXINS.card} p-4`}>
            {renderMobileCard(item)}
          </div>
        ))}
      </div>

      {/* DESKTOP VIEW (Full Width Table) */}
      <div className="hidden md:block w-full min-w-0">
        <div className="overflow-x-auto w-full min-w-0">
          <table className="w-full min-w-full text-sm text-left text-slate-500">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b">
              <tr>
                {columns.map((col, i) => <th key={i} className="px-6 py-4 whitespace-nowrap">{col}</th>)}
              </tr>
            </thead>
            <tbody className="w-full">
              {data.map((item, idx) => (
                <tr key={idx} className="bg-white border-b hover:bg-slate-50">
                  {Object.values(item).map((val, vIdx) => (
                    <td key={vIdx} className="px-6 py-4 whitespace-nowrap">
                      {['active', 'maintenance', 'ok', 'low', 'critical'].includes(val) ?
                        <Badge status={val}>{val}</Badge> : val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/**
 * TELAS
 */
const LoginScreen = () => {
  const { login } = useContext(AppContext);
  const [type, setType] = useState('logistica-pura');

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 w-screen">
      {/* Mantive um max width para o formulário (boa UX). Se quiser realmente 100% no mobile, substitua max-w pelo comportamento desejado */}
      <div className={`${MIXINS.card} w-full max-w-md md:max-w-xl p-6 md:p-8`}>
        <div className="text-center mb-8">
          <div className="bg-slate-900 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 text-white">
            <Layers size={24} />
          </div>
          <h1 className={MIXINS.heading1}>SaaS Logístico</h1>
          <p className={MIXINS.subtext}>Acesse sua conta corporativa</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); login(type); }}>
          <Input label="E-mail" placeholder="usuario@empresa.com" type="email" />
          <Input label="Senha" placeholder="••••••••" type="password" />

          <div className="mb-6 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <label className="text-xs font-bold text-blue-800 uppercase mb-2 block">Simular Empresa</label>
            <select
              className={MIXINS.select}
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="logistica-pura">Logística Pura</option>
              <option value="ecommerce-vendas">E-commerce</option>
              <option value="full-saas">Híbrida</option>
            </select>
          </div>

          <Button className="w-full justify-center">Entrar</Button>
        </form>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { tenant } = useContext(AppContext);
  const data = [
    { name: 'Seg', val: 400 }, { name: 'Ter', val: 300 },
    { name: 'Qua', val: 550 }, { name: 'Qui', val: 480 },
    { name: 'Sex', val: 600 }, { name: 'Sab', val: 200 }, { name: 'Dom', val: 100 }
  ];

  return (
    <div className="space-y-6 w-full min-w-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className={MIXINS.heading1}>Dashboard</h1>
          <p className={MIXINS.subtext}>Visão geral de {tenant.name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={Calendar} className="hidden md:flex">Filtrar</Button>
          <Button icon={FileText}>Relatório</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full min-w-0">
        {[
          { label: 'Entregas Hoje', val: '124', icon: Package, color: 'text-blue-600', bg: 'bg-blue-100' },
          { label: 'Faturamento', val: 'R$ 12k', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-100' },
          { label: 'Ocorrências', val: '3', icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100' },
          { label: 'Frota Ativa', val: '98%', icon: Truck, color: 'text-indigo-600', bg: 'bg-indigo-100' },
        ].map((kpi, i) => (
          <div key={i} className={`${MIXINS.card} p-4 flex items-center justify-between min-w-0`}>
            <div className="min-w-0">
              <p className="text-sm text-slate-500 font-medium mb-1">{kpi.label}</p>
              <h3 className="text-2xl font-bold text-slate-800 truncate">{kpi.val}</h3>
            </div>
            <div className={`p-3 rounded-xl ${kpi.bg} ${kpi.color} shrink-0`}>
              <kpi.icon size={24} />
            </div>
          </div>
        ))}
      </div>

      <div className={`${MIXINS.card} min-w-0`}>
        <div className={MIXINS.cardHeader}>
          <h3 className={MIXINS.heading2}>Performance Semanal</h3>
        </div>
        <div className="p-4 h-64 md:h-96 w-full min-w-0">
          {/* Recharts precisa do pai com min-w-0 e width 100% para renderizar corretamente */}
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} />
              <Bar dataKey="val" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const FleetView = () => {
  return (
    <div className="space-y-6 w-full min-w-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
        <h1 className={MIXINS.heading1}>Gestão de Frota</h1>
        <Button icon={Plus}>Novo Veículo</Button>
      </div>

      <div className="flex gap-2 mb-4 w-full">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-3 text-slate-400" size={18} />
          <input className={`${MIXINS.input} pl-10`} placeholder="Buscar placa..." />
        </div>
        <Button variant="secondary" icon={Filter} className="px-3" />
      </div>

      <div className="w-full min-w-0">
        <ResponsiveDataGrid
          data={MOCK_DATA.fleet}
          columns={['ID', 'Placa', 'Motorista', 'Status', 'Tipo']}
          renderMobileCard={(item) => (
            <div className="flex justify-between items-start">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold text-slate-900 text-lg">{item.plate}</span>
                  <Badge status={item.status}>{item.status}</Badge>
                </div>
                <p className="text-sm text-slate-600 flex items-center gap-1"><Users size={14} /> {item.driver}</p>
                <p className="text-sm text-slate-500 mt-1">{item.type}</p>
              </div>
              <button className="text-slate-400 p-2 hover:bg-slate-100 rounded-full">
                <MoreVertical size={20} />
              </button>
            </div>
          )}
        />
      </div>
    </div>
  );
};

const InventoryView = () => {
  return (
    <div className="space-y-6 w-full min-w-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full min-w-0">
        <h1 className={MIXINS.heading1}>Estoque</h1>
        <div className="flex gap-2">
          <Button variant="secondary" icon={QrCode}>Ler Código</Button>
          <Button icon={Plus}>Entrada</Button>
        </div>
      </div>

      <div className="w-full min-w-0">
        <ResponsiveDataGrid
          data={MOCK_DATA.inventory}
          columns={['ID', 'Produto', 'SKU', 'Qtd', 'Preço', 'Status']}
          renderMobileCard={(item) => (
            <div className="flex gap-4">
              <div className="w-16 h-16 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                <Box className="text-slate-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-slate-800 line-clamp-1">{item.name}</h4>
                  <Badge status={item.status}>{item.stock} un</Badge>
                </div>
                <p className="text-xs text-slate-500 mb-2">SKU: {item.sku}</p>
                <p className="font-medium text-emerald-600">R$ {item.price.toFixed(2)}</p>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
};

/**
 * LAYOUT PRINCIPAL (SHELL) - 100% WIDE
 *
 * Mudanças importantes:
 * - root usa w-screen para evitar limites do body
 * - aside usa flex-none (não shrink)
 * - main é flex-1 min-w-0 (essencial)
 * - inner wrappers têm min-w-0 e w-full
 */
const Layout = () => {
  const { user, tenant, currentView, setCurrentView, isSidebarOpen, setSidebarOpen } = useContext(AppContext);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3, roles: ['all'] },
    { id: 'fleet', label: 'Frota', icon: Truck, roles: ['LOGISTICS_ONLY', 'HYBRID'] },
    { id: 'routing', label: 'Rotas', icon: MapPin, roles: ['LOGISTICS_ONLY', 'HYBRID'] },
    { id: 'inventory', label: 'Estoque', icon: Box, roles: ['SALES_ONLY', 'HYBRID'] },
    { id: 'integrations', label: 'Integrações', icon: ShoppingCart, roles: ['SALES_ONLY', 'HYBRID'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes('all') || item.roles.includes(tenant.type));

  return (
    <div className="h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900 overflow-hidden w-screen">

      {/* overlay mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed md:static inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 shadow-xl md:shadow-none flex-none
        transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white mr-3 bg-${tenant.theme}-600`}>
            <Layers size={18} />
          </div>
          <span className="font-bold text-lg text-slate-800 tracking-tight">SaaS Logístico</span>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto md:hidden text-slate-400">
            <X size={24} />
          </button>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-64px)]">
          {filteredMenu.map(item => (
            <button
              key={item.id}
              onClick={() => { setCurrentView(item.id); setSidebarOpen(false); }}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${currentView === item.id
                  ? `bg-${tenant.theme}-50 text-${tenant.theme}-700`
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
              `}
            >
              <item.icon size={20} className={currentView === item.id ? `text-${tenant.theme}-600` : 'text-slate-400'} />
              {item.label}
            </button>
          ))}

          <div className="mt-8 pt-6 border-t border-slate-100">
            <button
              onClick={() => window.location.reload()}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
            >
              <LogOut size={18} /> Sair
            </button>
          </div>
        </nav>
      </aside>

      {/* MAIN: flex-1 min-w-0 para garantir full-width do conteúdo */}
      <main className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden relative w-full">
        {/* Header Mobile */}
        <header className="md:hidden h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 w-full">
          <button onClick={() => setSidebarOpen(true)} className="text-slate-600 p-1 -ml-1">
            <Menu size={24} />
          </button>
          <span className="font-semibold text-slate-800">{currentView.charAt(0).toUpperCase() + currentView.slice(1)}</span>
          <div className="w-8 h-8" />
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth w-full min-w-0">
          <div className="w-full min-w-0">
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'fleet' && <FleetView />}
            {currentView === 'inventory' && <InventoryView />}

            {!['dashboard', 'fleet', 'inventory'].includes(currentView) && (
              <div className="flex flex-col items-center justify-center h-96 text-center w-full">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                  <Settings size={32} />
                </div>
                <h2 className={MIXINS.heading2}>Módulo em Construção</h2>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}

const MainRouter = () => {
  const { user } = useContext(AppContext);
  return user ? <Layout /> : <LoginScreen />;
};
