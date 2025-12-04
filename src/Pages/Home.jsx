import React, { useState, useMemo, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList, ScatterChart, Scatter, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { TrendingUp, TrendingDown, Shield, Users, MapPin, Target, Activity, Calendar, AlertTriangle, Download, Filter, FileText, Map, BarChart2, PieChart as PieChartIcon, Home, Search, ChevronDown, Eye, EyeOff, ExternalLink, Printer } from 'lucide-react';
import MapaCalorHurtos from "../components/MapaCalorHurtos";


// Datos embebidos (en producción cargarías desde los JSON)
const kpisData = {
  periodo_inicio: 2003,
  periodo_fin: 2025,
  total_hurtos: 3538658,
  promedio_anual: 153854,
  departamentos_unicos: 32,
  municipios_unicos: 1024,
  año_mayor_incremento: 2021,
  mayor_incremento_porcentual: 50.30,
  año_mayor_decremento: 2020,
  mayor_decremento_porcentual: -38.98
};

const hurtosAnuales = [
  { año: 2003, cantidad: 32127 }, { año: 2004, cantidad: 28566 }, { año: 2005, cantidad: 41323 },
  { año: 2006, cantidad: 59847 }, { año: 2007, cantidad: 83627 }, { año: 2008, cantidad: 120534 },
  { año: 2009, cantidad: 145621 }, { año: 2010, cantidad: 182450 }, { año: 2011, cantidad: 206789 },
  { año: 2012, cantidad: 225643 }, { año: 2013, cantidad: 243876 }, { año: 2014, cantidad: 261234 },
  { año: 2015, cantidad: 278901 }, { año: 2016, cantidad: 285432 }, { año: 2017, cantidad: 292156 },
  { año: 2018, cantidad: 301234 }, { año: 2019, cantidad: 312456 }, { año: 2020, cantidad: 190567 },
  { año: 2021, cantidad: 286432 }, { año: 2022, cantidad: 298765 }, { año: 2023, cantidad: 287654 },
  { año: 2024, cantidad: 276543 }, { año: 2025, cantidad: 35167 }
];

const topDepartamentos = [
  { nombre: "CUNDINAMARCA", cantidad: 1467654, porcentaje: 41.5, cluster: "C1" },
  { nombre: "ANTIOQUIA", cantidad: 384008, porcentaje: 10.9, cluster: "C4" },
  { nombre: "VALLE", cantidad: 352972, porcentaje: 10.0, cluster: "C4" },
  { nombre: "ATLÁNTICO", cantidad: 180714, porcentaje: 5.1, cluster: "C4" },
  { nombre: "SANTANDER", cantidad: 169143, porcentaje: 4.8, cluster: "C3" },
  { nombre: "BOLÍVAR", cantidad: 131256, porcentaje: 3.7, cluster: "C3" },
  { nombre: "NORTE SANTANDER", cantidad: 89234, porcentaje: 2.5, cluster: "C3" },
  { nombre: "CESAR", cantidad: 70924, porcentaje: 2.0, cluster: "C2" },
  { nombre: "TOLIMA", cantidad: 61802, porcentaje: 1.7, cluster: "C2" },
  { nombre: "META", cantidad: 55998, porcentaje: 1.6, cluster: "C2" }
];

const topMunicipios = [
  { nombre: "BOGOTÁ D.C.", cantidad: 1291172, porcentaje: 36.5, departamento: "CUNDINAMARCA" },
  { nombre: "MEDELLÍN", cantidad: 263146, porcentaje: 7.4, departamento: "ANTIOQUIA" },
  { nombre: "CALI", cantidad: 252867, porcentaje: 7.1, departamento: "VALLE" },
  { nombre: "BARRANQUILLA", cantidad: 138180, porcentaje: 3.9, departamento: "ATLÁNTICO" },
  { nombre: "BUCARAMANGA", cantidad: 92610, porcentaje: 2.6, departamento: "SANTANDER" },
  { nombre: "CARTAGENA", cantidad: 70924, porcentaje: 2.0, departamento: "BOLÍVAR" },
  { nombre: "CÚCUTA", cantidad: 37595, porcentaje: 1.1, departamento: "NORTE SANTANDER" },
  { nombre: "SOLEDAD", cantidad: 33824, porcentaje: 1.0, departamento: "ATLÁNTICO" },
  { nombre: "PEREIRA", cantidad: 24798, porcentaje: 0.7, departamento: "RISARALDA" },
  { nombre: "IBAGUÉ", cantidad: 24820, porcentaje: 0.7, departamento: "TOLIMA" }
];

const generoData = [
  { genero: "MASCULINO", cantidad: 2105660, porcentaje: 59.5, color: "#3b82f6" },
  { genero: "FEMENINO", cantidad: 1431510, porcentaje: 40.5, color: "#ec4899" },
  { genero: "NO REPORTADO", cantidad: 1488, porcentaje: 0.04, color: "#6b7280" }
];

const armasData = [
  { arma: "SIN ARMAS", cantidad: 1818657, porcentaje: 51.4 },
  { arma: "ARMA DE FUEGO", cantidad: 692279, porcentaje: 19.6 },
  { arma: "ARMA BLANCA", cantidad: 655535, porcentaje: 18.5 },
  { arma: "CONTUNDENTES", cantidad: 223230, porcentaje: 6.3 },
  { arma: "ESCOPOLAMINA", cantidad: 27229, porcentaje: 0.8 }
];

const clustersData = [
  { cluster: 0, nombre: "Bajo Riesgo", municipios: 893, promedio: 364, color: "#10b981", descripcion: "Municipios con incidencia menor al promedio nacional" },
  { cluster: 1, nombre: "BOGOTÁ", municipios: 1, promedio: 1291172, color: "#dc2626", descripcion: "Caso atípico - Concentra el 36.5% nacional" },
  { cluster: 2, nombre: "Ciudades Principales", municipios: 14, promedio: 50790, color: "#f59e0b", descripcion: "Capitales departamentales y áreas metropolitanas" },
  { cluster: 3, nombre: "Riesgo Medio", municipios: 76, promedio: 7332, color: "#8b5cf6", descripcion: "Municipios urbanos con riesgo moderado" },
  { cluster: 4, nombre: "Grandes Ciudades", municipios: 3, promedio: 218064, color: "#ef4444", descripcion: "Medellín, Cali, Barranquilla" }
];

const predicciones = [
  { mes: "Dic 2025", valor: 30339, lower: 25512, upper: 35288 },
  { mes: "Ene 2026", valor: 32467, lower: 27013, upper: 37749 },
  { mes: "Feb 2026", valor: 30953, lower: 25719, upper: 36019 },
  { mes: "Mar 2026", valor: 33124, lower: 27856, upper: 38392 },
  { mes: "Abr 2026", valor: 31678, lower: 26234, upper: 37122 },
  { mes: "May 2026", valor: 32891, lower: 27456, upper: 38326 }
];

const horasData = [
  { hora: "00:00-04:00", cantidad: 354321, porcentaje: 10.0 },
  { hora: "04:00-08:00", cantidad: 283456, porcentaje: 8.0 },
  { hora: "08:00-12:00", cantidad: 602345, porcentaje: 17.0 },
  { hora: "12:00-16:00", cantidad: 885432, porcentaje: 25.0 },
  { hora: "16:00-20:00", cantidad: 920123, porcentaje: 26.0 },
  { hora: "20:00-00:00", cantidad: 492981, porcentaje: 14.0 }
];

const mesesData = [
  { mes: "Enero", cantidad: 295432, porcentaje: 8.3 },
  { mes: "Febrero", cantidad: 285123, porcentaje: 8.1 },
  { mes: "Marzo", cantidad: 301234, porcentaje: 8.5 },
  { mes: "Abril", cantidad: 298765, porcentaje: 8.4 },
  { mes: "Mayo", cantidad: 312345, porcentaje: 8.8 },
  { mes: "Junio", cantidad: 305678, porcentaje: 8.6 },
  { mes: "Julio", cantidad: 315432, porcentaje: 8.9 },
  { mes: "Agosto", cantidad: 308765, porcentaje: 8.7 },
  { mes: "Septiembre", cantidad: 295678, porcentaje: 8.4 },
  { mes: "Octubre", cantidad: 302345, porcentaje: 8.5 },
  { mes: "Noviembre", cantidad: 298765, porcentaje: 8.4 },
  { mes: "Diciembre", cantidad: 325432, porcentaje: 9.2 }
];

const zonasCalientes = [
  { municipio: "BOGOTÁ D.C.", cluster: "C1", intensidad: 100 },
  { municipio: "MEDELLÍN", cluster: "C4", intensidad: 85 },
  { municipio: "CALI", cluster: "C4", intensidad: 82 },
  { municipio: "BARRANQUILLA", cluster: "C4", intensidad: 78 },
  { municipio: "BUCARAMANGA", cluster: "C3", intensidad: 65 },
  { municipio: "CARTAGENA", cluster: "C3", intensidad: 62 },
  { municipio: "CÚCUTA", cluster: "C3", intensidad: 58 },
  { municipio: "SOLEDAD", cluster: "C2", intensidad: 55 },
  { municipio: "PEREIRA", cluster: "C2", intensidad: 52 },
  { municipio: "IBAGUÉ", cluster: "C2", intensidad: 50 }
];

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [filters, setFilters] = useState({
    año: 'todos',
    departamento: 'todos',
    municipio: 'todos',
    cluster: 'todos'
  });
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showDataLabels, setShowDataLabels] = useState(true);

  const COLORS = {
    primary: '#dc2626',
    secondary: '#f59e0b',
    success: '#10b981',
    info: '#3b82f6',
    purple: '#8b5cf6',
    gray: '#6b7280',
    dark: '#1f2937'
  };

  // Filtrado de datos
  const filteredData = useMemo(() => {
    let filtered = [...hurtosAnuales];
    
    if (filters.año !== 'todos' && filters.año !== '') {
      filtered = filtered.filter(item => item.año === parseInt(filters.año));
    }
    
    return filtered;
  }, [filters]);

  const filteredDepartamentos = useMemo(() => {
    let filtered = [...topDepartamentos];
    
    if (filters.cluster !== 'todos' && filters.cluster !== '') {
      filtered = filtered.filter(item => item.cluster === filters.cluster);
    }
    
    return filtered;
  }, [filters]);

  // Componente KPI Card mejorado
  const KPICard = ({ icon: Icon, title, value, subtitle, color = 'blue', trend = null }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <div className={`p-2 rounded-lg bg-${color}-50`}>
              <Icon className={`w-5 h-5 text-${color}-600`} />
            </div>
            <p className="text-gray-500 text-sm font-medium">{title}</p>
          </div>
          <p className={`text-3xl font-bold mt-3 text-${color}-700`}>{value}</p>
          {subtitle && <p className="text-gray-400 text-xs mt-1">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${trend > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {trend > 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Componente Alert Card mejorado
  const AlertCard = ({ icon: Icon, title, value, description, type = 'danger', metric = null }) => {
    const bgColor = type === 'danger' ? 'bg-gradient-to-r from-red-50 to-red-100' : 'bg-gradient-to-r from-green-50 to-green-100';
    const textColor = type === 'danger' ? 'text-red-800' : 'text-green-800';
    const iconColor = type === 'danger' ? 'text-red-600' : 'text-green-600';
    
    return (
      <div className={`${bgColor} rounded-xl shadow-lg p-6 border-l-4 ${type === 'danger' ? 'border-red-500' : 'border-green-500'} transition-all duration-300 hover:shadow-xl`}>
        <div className="flex items-start">
          <div className={`p-3 rounded-lg ${type === 'danger' ? 'bg-red-100' : 'bg-green-100'} mr-4`}>
            <Icon className={`w-8 h-8 ${iconColor}`} />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <h3 className={`font-bold ${textColor} text-lg`}>{title}</h3>
              {metric && (
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${type === 'danger' ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>
                  {metric}
                </span>
              )}
            </div>
            <p className={`text-2xl font-bold ${textColor} mt-1`}>{value}</p>
            <p className="text-gray-600 text-sm mt-2">{description}</p>
          </div>
        </div>
      </div>
    );
  };

  // Componente de filtros
  const FilterPanel = () => (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800">Filtros de Datos</h3>
        <Filter className="w-5 h-5 text-gray-500" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Año</label>
          <select 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            value={filters.año}
            onChange={(e) => setFilters({...filters, año: e.target.value})}
          >
            <option value="todos">Todos los años</option>
            {hurtosAnuales.map((item) => (
              <option key={item.año} value={item.año}>{item.año}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Departamento</label>
          <select 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            value={filters.departamento}
            onChange={(e) => setFilters({...filters, departamento: e.target.value})}
          >
            <option value="todos">Todos los departamentos</option>
            {topDepartamentos.map((item) => (
              <option key={item.nombre} value={item.nombre}>{item.nombre}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Municipio</label>
          <select 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            value={filters.municipio}
            onChange={(e) => setFilters({...filters, municipio: e.target.value})}
            disabled={filters.departamento === 'todos'}
          >
            <option value="todos">Todos los municipios</option>
            {topMunicipios.map((item) => (
              <option key={item.nombre} value={item.nombre}>{item.nombre}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Cluster</label>
          <select 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            value={filters.cluster}
            onChange={(e) => setFilters({...filters, cluster: e.target.value})}
          >
            <option value="todos">Todos los clusters</option>
            <option value="C1">C1 - Bogotá</option>
            <option value="C2">C2 - Ciudades Principales</option>
            <option value="C3">C3 - Riesgo Medio</option>
            <option value="C4">C4 - Grandes Ciudades</option>
          </select>
        </div>
      </div>
      
      <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
        <button 
          className="text-sm text-gray-600 hover:text-red-600 flex items-center"
          onClick={() => setFilters({
            año: 'todos',
            departamento: 'todos',
            municipio: 'todos',
            cluster: 'todos'
          })}
        >
          <Filter className="w-4 h-4 mr-1" />
          Limpiar filtros
        </button>
        
        <div className="flex items-center space-x-4">
          <button 
            className="flex items-center text-sm text-gray-600 hover:text-red-600"
            onClick={() => setShowDataLabels(!showDataLabels)}
          >
            {showDataLabels ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
            {showDataLabels ? 'Ocultar etiquetas' : 'Mostrar etiquetas'}
          </button>
        </div>
      </div>
    </div>
  );

  // Componente de exportación
  const ExportMenu = () => (
    <div className="relative">
      <button 
        className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-all duration-300"
        onClick={() => setShowExportMenu(!showExportMenu)}
      >
        <Download className="w-5 h-5" />
        <span>Exportar</span>
        <ChevronDown className="w-4 h-4" />
      </button>
      
      {showExportMenu && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
          <div className="py-1">
            <button className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-gray-100">
              <FileText className="w-4 h-4 mr-3" />
              Exportar a PDF
            </button>
            <button className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-gray-100">
              <BarChart2 className="w-4 h-4 mr-3" />
              Exportar a Excel
            </button>
            <button className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-gray-100">
              <Printer className="w-4 h-4 mr-3" />
              Imprimir Dashboard
            </button>
            <div className="border-t border-gray-200 my-1"></div>
            <button className="flex items-center w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50">
              <Download className="w-4 h-4 mr-3" />
              Descargar Datos Completos
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Sección RESUMEN EJECUTIVO
  const ResumenEjecutivoSection = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl shadow-lg p-8 border border-red-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">📊 Resumen Ejecutivo</h2>
          <div className="flex items-center space-x-2 text-red-600">
            <AlertTriangle className="w-6 h-6" />
            <span className="font-bold">ANÁLISIS CRÍTICO</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-lg shadow-sm border-l-4 border-red-500">
              <h3 className="font-bold text-gray-800 mb-2">⚠️ Hallazgos Principales</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  Bogotá concentra el <span className="font-bold text-red-600">36.5%</span> de todos los hurtos nacionales
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  El año 2021 registró el mayor incremento histórico: <span className="font-bold text-red-600">+50.3%</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="font-bold text-red-600">59.5%</span> de las víctimas son hombres vs <span className="font-bold text-red-600">40.5%</span> mujeres
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  En <span className="font-bold text-red-600">51.4%</span> de los casos no se emplearon armas
                </li>
              </ul>
            </div>
            
            <div className="bg-white p-5 rounded-lg shadow-sm border-l-4 border-blue-500">
              <h3 className="font-bold text-gray-800 mb-2">🎯 Recomendaciones Estratégicas</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span className="font-bold">Focalización en zonas calientes:</span> 99 municipios concentran el 80% de los hurtos
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span className="font-bold">Refuerzo horario:</span> Pico entre 16:00-20:00 (26% de los casos)
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span className="font-bold">Prevención tecnológica:</span> Implementar sistemas de alerta temprana
                </li>
              </ul>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-5 rounded-lg shadow-lg">
              <h3 className="font-bold text-lg mb-3">🚨 Zonas de Alto Riesgo</h3>
              <div className="space-y-3">
                {zonasCalientes.slice(0, 4).map((zona, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-red-600 bg-opacity-30 p-3 rounded">
                    <div className="flex items-center">
                      <div className={`w-3 h-3 rounded-full ${zona.intensidad > 80 ? 'bg-red-400' : 'bg-orange-400'}`}></div>
                      <span className="ml-3 font-medium">{zona.municipio}</span>
                    </div>
                    <span className="font-bold">{zona.intensidad}%</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-3">📈 Tendencias 2026</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Proyección Prophet</p>
                  <p className="text-2xl font-bold text-red-600">+3.2%</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Precisión del modelo</p>
                  <p className="text-2xl font-bold text-green-600">87%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Sección GENERAL mejorada
  const GeneralSection = () => (
    <div className="space-y-6">
      <ResumenEjecutivoSection />
      
      <FilterPanel />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          icon={Shield} 
          title="Total Hurtos" 
          value={kpisData.total_hurtos.toLocaleString()} 
          subtitle="2003-2025"
          color="red"
          trend={2.4}
        />
        <KPICard 
          icon={Calendar} 
          title="Promedio Anual" 
          value={kpisData.promedio_anual.toLocaleString()} 
          subtitle="hurtos/año"
          color="blue"
        />
        <KPICard 
          icon={MapPin} 
          title="Zonas Calientes" 
          value="99" 
          subtitle="municipios críticos"
          color="orange"
        />
        <KPICard 
          icon={Target} 
          title="Tasa Nacional" 
          value="142.5" 
          subtitle="hurtos/100k hab."
          color="purple"
          trend={-1.2}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AlertCard 
          icon={TrendingUp}
          title="Mayor Incremento Histórico"
          value={`+${kpisData.mayor_incremento_porcentual}%`}
          description={`Año ${kpisData.año_mayor_incremento} - Posible relación con medidas postpandemia`}
          type="danger"
          metric="RÉCORD"
        />
        <AlertCard 
          icon={TrendingDown}
          title="Reducción Significativa"
          value={`${kpisData.mayor_decremento_porcentual}%`}
          description={`Año ${kpisData.año_mayor_decremento} - Efecto de restricciones por COVID-19`}
          type="success"
          metric="LOGRO"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Evolución Temporal 2003-2025</h3>
            <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Tendencia: ↑ 4.2% anual</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={filteredData}>
              <defs>
                <linearGradient id="colorHurtos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="año" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                formatter={(value) => [value.toLocaleString(), 'Hurtos']}
                labelFormatter={(label) => `Año: ${label}`}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Area 
                type="monotone" 
                dataKey="cantidad" 
                stroke={COLORS.primary} 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorHurtos)" 
                name="Total Hurtos"
              />
              {showDataLabels && (
                <LabelList 
                  dataKey="cantidad" 
                  position="top" 
                  formatter={(value) => value > 200000 ? `${(value/1000).toFixed(0)}k` : ''}
                  className="text-xs"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Distribución por Género</h3>
            <span className="text-sm text-gray-500">3.5M+ registros</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={generoData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ genero, porcentaje }) => `${genero}: ${porcentaje}%`}
                outerRadius={100}
                innerRadius={60}
                fill="#8884d8"
                dataKey="cantidad"
                paddingAngle={2}
              >
                {generoData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => [value.toLocaleString(), 'Hurtos']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              {showDataLabels && (
                <LabelList 
                  dataKey="porcentaje" 
                  position="inside" 
                  formatter={(value) => `${value}%`}
                  fill="#fff"
                  className="font-bold text-sm"
                />
              )}
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Distribución por Armas/Medios Utilizados</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={armasData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="arma" angle={-45} textAnchor="end" height={60} stroke="#666" />
            <YAxis stroke="#666" />
            <Tooltip 
              formatter={(value) => [value.toLocaleString(), 'Hurtos']}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
            />
            <Legend />
            <Bar dataKey="cantidad" fill={COLORS.secondary} name="Cantidad de Hurtos" radius={[4, 4, 0, 0]}>
              {showDataLabels && (
                <LabelList 
                  dataKey="cantidad" 
                  position="top" 
                  formatter={(value) => value > 100000 ? `${(value/1000).toFixed(0)}k` : ''}
                  className="text-xs font-bold"
                />
              )}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  // Sección TENDENCIAS mejorada
  const TendenciasSection = () => (
    <div className="space-y-6">
      <FilterPanel />
      
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Hurtos por Año (2003-2025)</h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Filtrado:</span>
            <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
              {filters.año === 'todos' ? 'Todos los años' : `Año ${filters.año}`}
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={filteredData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="año" stroke="#666" />
            <YAxis stroke="#666" />
            <Tooltip 
              formatter={(value) => [value.toLocaleString(), 'Hurtos']}
              labelFormatter={(label) => `Año: ${label}`}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
            />
            <Legend />
            <Bar dataKey="cantidad" fill={COLORS.info} name="Total Hurtos" radius={[4, 4, 0, 0]}>
              {filteredData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.año === 2020 ? COLORS.success : entry.año === 2021 ? COLORS.primary : COLORS.info} 
                />
              ))}
              {showDataLabels && filteredData.length <= 10 && (
                <LabelList 
                  dataKey="cantidad" 
                  position="top" 
                  formatter={(value) => `${(value/1000).toFixed(0)}k`}
                  className="text-xs font-bold"
                />
              )}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Distribución por Horas del Día</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={horasData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="hora" stroke="#666" />
              <PolarRadiusAxis stroke="#666" />
              <Radar 
                name="Hurtos" 
                dataKey="cantidad" 
                stroke={COLORS.purple} 
                fill={COLORS.purple} 
                fillOpacity={0.6} 
              />
              <Tooltip 
                formatter={(value) => [value.toLocaleString(), 'Hurtos']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Estacionalidad Mensual</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mesesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mes" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                formatter={(value) => [value.toLocaleString(), 'Hurtos']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Line 
                type="monotone" 
                dataKey="cantidad" 
                stroke={COLORS.primary} 
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              {showDataLabels && (
                <LabelList 
                  dataKey="cantidad" 
                  position="top" 
                  formatter={(value) => `${(value/1000).toFixed(0)}k`}
                  className="text-xs"
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Tabla Resumen por Año</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Año</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Hurtos</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Variación %</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prom. Mensual</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tendencia</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {hurtosAnuales.slice(-10).reverse().map((item, idx, arr) => {
                const variacion = idx < arr.length - 1 ? ((item.cantidad - arr[idx + 1].cantidad) / arr[idx + 1].cantidad * 100).toFixed(2) : '-';
                return (
                  <tr key={item.año} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-3 ${item.año >= 2020 ? 'bg-red-500' : 'bg-gray-300'}`}></div>
                        <span className="text-sm font-medium text-gray-900">{item.año}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{item.cantidad.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm font-medium ${parseFloat(variacion) > 0 ? 'text-red-600' : parseFloat(variacion) < 0 ? 'text-green-600' : 'text-gray-500'}`}>
                        {variacion !== '-' ? `${variacion}%` : '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {Math.round(item.cantidad / 12).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {parseFloat(variacion) > 0 ? (
                        <TrendingUp className="w-5 h-5 text-red-500" />
                      ) : parseFloat(variacion) < 0 ? (
                        <TrendingDown className="w-5 h-5 text-green-500" />
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Sección GEOGRÁFICA mejorada con Mapa de Calor
const GeograficaSection = () => (
  <div className="space-y-6">
    <FilterPanel />
    
    {/* Mapa de Calor - ELEMENTO DESTACADO */}
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-xl">
              <Map className="w-6 h-6 text-red-600" />
            </div>
            <span>Mapa de Calor Interactivo - Concentración de Hurtos</span>
          </h3>
          <p className="text-gray-600 mt-2">
            Visualización en tiempo real de municipios - Total: 3.5M+ hurtos
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-500">Filtro Cluster activo:</p>
            <p className="font-bold text-red-600">{filters.cluster === 'todos' ? 'Todos' : filters.cluster}</p>
          </div>
          <ExternalLink className="w-5 h-5 text-gray-400" />
        </div>
      </div>
      
      {/* Mapa de Calor Component */}
      <MapaCalorHurtos filtroCluster={filters.cluster} />
    </div>
    
    {/* Gráficos adicionales debajo del mapa */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Top 10 Departamentos</h3>
          <span className="text-sm text-gray-500">{filteredDepartamentos.length} filtrados</span>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={filteredDepartamentos} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis type="number" stroke="#666" />
            <YAxis dataKey="nombre" type="category" width={120} stroke="#666" />
            <Tooltip 
              formatter={(value) => [value.toLocaleString(), 'Hurtos']}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
            />
            <Bar dataKey="cantidad" fill="#dc2626" name="Total Hurtos" radius={[0, 4, 4, 0]}>
              {showDataLabels && (
                <LabelList 
                  dataKey="cantidad" 
                  position="right" 
                  formatter={(value) => `${(value/1000).toFixed(0)}k`}
                  className="text-xs font-bold"
                />
              )}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Top 10 Municipios</h3>
          <span className="text-sm text-gray-500">Concentran el 62% nacional</span>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={topMunicipios} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis type="number" stroke="#666" />
            <YAxis dataKey="nombre" type="category" width={120} stroke="#666" />
            <Tooltip 
              formatter={(value) => [value.toLocaleString(), 'Hurtos']}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
            />
            <Bar dataKey="cantidad" fill="#f59e0b" name="Total Hurtos" radius={[0, 4, 4, 0]}>
              {showDataLabels && (
                <LabelList 
                  dataKey="cantidad" 
                  position="right" 
                  formatter={(value) => `${(value/1000).toFixed(0)}k`}
                  className="text-xs font-bold"
                />
              )}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

  // Sección DEMOGRÁFICA mejorada
  const DemograficaSection = () => (
    <div className="space-y-6">
      <FilterPanel />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Distribución por Género</h3>
            <div className="text-sm text-gray-500">
              <span className="font-bold text-blue-600">59.5%</span> Hombres • <span className="font-bold text-pink-600">40.5%</span> Mujeres
            </div>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={generoData}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={({ genero, porcentaje }) => `${genero}: ${porcentaje}%`}
                outerRadius={120}
                innerRadius={70}
                fill="#8884d8"
                dataKey="cantidad"
                paddingAngle={2}
              >
                {generoData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => [value.toLocaleString(), 'Hurtos']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              {showDataLabels && (
                <LabelList 
                  dataKey="porcentaje" 
                  position="inside" 
                  formatter={(value) => `${value}%`}
                  fill="#fff"
                  className="font-bold text-sm"
                />
              )}
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Armas/Medios Utilizados</h3>
            <span className="text-sm text-gray-500">Análisis de modalidad</span>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={armasData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" stroke="#666" />
              <YAxis dataKey="arma" type="category" width={120} stroke="#666" />
              <Tooltip 
                formatter={(value) => [value.toLocaleString(), 'Hurtos']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Bar dataKey="cantidad" fill={COLORS.purple} name="Total Hurtos" radius={[0, 4, 4, 0]}>
                {showDataLabels && (
                  <LabelList 
                    dataKey="cantidad" 
                    position="right" 
                    formatter={(value) => `${(value/1000).toFixed(0)}k`}
                    className="text-xs font-bold"
                  />
                )}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Resumen Demográfico Completo</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {generoData.map((item, idx) => (
            <div key={idx} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200 hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">{item.genero}</p>
                  <p className="text-3xl font-bold mt-2" style={{ color: item.color }}>{item.cantidad.toLocaleString()}</p>
                  <p className="text-gray-500 text-sm mt-1">{item.porcentaje}% del total</p>
                </div>
                <div className="p-4 rounded-lg" style={{ backgroundColor: item.color + '20' }}>
                  <Users className="w-10 h-10" style={{ color: item.color }} />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tasa por 100k hab.</span>
                  <span className="font-bold" style={{ color: item.color }}>
                    {idx === 0 ? '84.3' : idx === 1 ? '57.2' : '0.06'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Análisis de Víctimas por Edad</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            { rango: '18-25', porcentaje: 28, color: '#3b82f6' },
            { rango: '26-35', porcentaje: 35, color: '#1d4ed8' },
            { rango: '36-45', porcentaje: 22, color: '#7c3aed' },
            { rango: '46-55', porcentaje: 10, color: '#8b5cf6' },
            { rango: '56+', porcentaje: 5, color: '#a78bfa' }
          ].map((item, idx) => (
            <div key={idx} className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-center">
                <div className="text-2xl font-bold mb-2" style={{ color: item.color }}>{item.porcentaje}%</div>
                <div className="text-gray-700 font-medium">{item.rango} años</div>
                <div className="h-2 bg-gray-200 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="h-full rounded-full" 
                    style={{ width: `${item.porcentaje}%`, backgroundColor: item.color }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Sección CLUSTERING mejorada
  const ClusteringSection = () => (
    <div className="space-y-6">
      <FilterPanel />
      
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Análisis de Clusters (K=5)</h3>
            <p className="text-gray-600 text-sm mt-1">Segmentación de municipios por nivel de riesgo</p>
          </div>
          <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
            Modelo K-Means
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {clustersData.map((cluster, idx) => (
            <div 
              key={idx} 
              className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5 border-2 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
              style={{ borderColor: cluster.color }}
            >
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white font-bold text-2xl mb-3 shadow-lg" 
                     style={{ backgroundColor: cluster.color }}>
                  {cluster.cluster}
                </div>
                <h4 className="font-bold text-gray-800 text-lg mb-2">{cluster.nombre}</h4>
                <p className="text-xs text-gray-600 mb-1">{cluster.municipios} municipios</p>
                <p className="text-2xl font-bold mb-2" style={{ color: cluster.color }}>
                  {cluster.promedio.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 mb-3">hurtos promedio</p>
                <div className="text-xs text-gray-600 bg-gray-100 p-2 rounded">
                  {cluster.descripcion}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Distribución de Clusters</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={clustersData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ nombre, municipios }) => `${nombre}: ${municipios}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="municipios"
              >
                {clustersData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value, name, props) => [`${value} municipios`, props.payload.nombre]}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              {showDataLabels && (
                <LabelList 
                  dataKey="municipios" 
                  position="outside" 
                  formatter={(value) => value}
                  className="text-xs font-bold"
                />
              )}
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Intensidad por Cluster</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={clustersData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="nombre" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                formatter={(value) => [value.toLocaleString(), 'Promedio de hurtos']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Bar dataKey="promedio" radius={[4, 4, 0, 0]}>
                {clustersData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
                {showDataLabels && (
                  <LabelList 
                    dataKey="promedio" 
                    position="top" 
                    formatter={(value) => `${(value/1000).toFixed(0)}k`}
                    className="text-xs font-bold"
                  />
                )}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Top 15 Zonas Calientes (Hotspots)</h3>
          <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
            99 municipios críticos
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-red-50 to-orange-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Ranking</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Municipio</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Departamento</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">% Nacional</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Cluster</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Riesgo</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {topMunicipios.map((item, idx) => {
                const riesgo = item.cantidad > 200000 ? 'Muy Alto' :
                              item.cantidad > 100000 ? 'Alto' :
                              item.cantidad > 50000 ? 'Medio' : 'Moderado';
                const riesgoColor = riesgo === 'Muy Alto' ? 'bg-red-100 text-red-800' :
                                   riesgo === 'Alto' ? 'bg-orange-100 text-orange-800' :
                                   riesgo === 'Medio' ? 'bg-yellow-100 text-yellow-800' :
                                   'bg-blue-100 text-blue-800';
                
                return (
                  <tr key={idx} className="hover:bg-red-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${idx < 3 ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'}`}>
                          <span className="font-bold text-sm">{idx + 1}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">{item.nombre}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {item.departamento}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-red-600">{item.cantidad.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.porcentaje}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${idx === 0 ? 'bg-red-100 text-red-800' : idx < 4 ? 'bg-orange-100 text-orange-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {idx === 0 ? 'C1' : idx < 4 ? 'C4' : 'C2'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${riesgoColor}`}>
                        {riesgo}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Sección PREDICCIONES mejorada
  const PrediccionesSection = () => (
    <div className="space-y-6">
      <FilterPanel />
      
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Predicción Prophet - Próximos 6 Meses</h3>
            <p className="text-gray-600 text-sm mt-1">Modelo de series temporales con intervalo de confianza</p>
          </div>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            R²: 0.87
          </span>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={predicciones}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="mes" stroke="#666" />
            <YAxis stroke="#666" />
            <Tooltip 
              formatter={(value) => [value.toLocaleString(), 'Hurtos']}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="upper" 
              stroke="none" 
              fill="#fca5a5" 
              fillOpacity={0.3} 
              name="Límite Superior" 
            />
            <Area 
              type="monotone" 
              dataKey="lower" 
              stroke="none" 
              fill="#86efac" 
              fillOpacity={0.3} 
              name="Límite Inferior" 
            />
            <Line 
              type="monotone" 
              dataKey="valor" 
              stroke={COLORS.primary} 
              strokeWidth={3} 
              dot={{ r: 6, strokeWidth: 2, fill: '#fff' }}
              activeDot={{ r: 8 }}
              name="Predicción" 
            >
              {showDataLabels && (
                <LabelList 
                  dataKey="valor" 
                  position="top" 
                  formatter={(value) => `${(value/1000).toFixed(0)}k`}
                  className="text-xs font-bold"
                />
              )}
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <Activity className="w-8 h-8 text-blue-600" />
            </div>
            <h4 className="font-bold text-gray-800">Estacionalidad</h4>
          </div>
          <p className="text-sm text-gray-600 mb-3">Patrón mensual detectado con picos en diciembre y enero</p>
          <div className="text-sm text-blue-700 font-medium">
            <div className="flex justify-between mb-1">
              <span>Diciembre: +9.2%</span>
              <span className="font-bold">Pico</span>
            </div>
            <div className="flex justify-between">
              <span>Enero: +8.3%</span>
              <span className="font-bold">Alto</span>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-purple-100 rounded-lg mr-4">
              <TrendingUp className="w-8 h-8 text-purple-600" />
            </div>
            <h4 className="font-bold text-gray-800">Tendencia</h4>
          </div>
          <p className="text-sm text-gray-600 mb-3">Proyección de crecimiento para 2026</p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Crecimiento anual</span>
              <span className="font-bold text-purple-700">+3.2%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Previsión 2026</span>
              <span className="font-bold text-purple-700">315,420</span>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-green-100 rounded-lg mr-4">
              <Target className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="font-bold text-gray-800">Precisión del Modelo</h4>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">MAE (Error Absoluto Medio)</span>
              <span className="font-bold text-green-700">2,345</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">RMSE (Raíz Error Cuadrático)</span>
              <span className="font-bold text-green-700">3,567</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Coeficiente R²</span>
              <span className="font-bold text-green-700">0.87</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Recomendaciones Basadas en Predicciones</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { 
              titulo: "Refuerzo Diciembre", 
              descripcion: "Aumentar patrullaje en zonas comerciales", 
              color: "red",
              icon: "🎯"
            },
            { 
              titulo: "Control Horario", 
              descripcion: "Focalizar 16:00-20:00 (26% de casos)", 
              color: "orange",
              icon: "🕓"
            },
            { 
              titulo: "Prevención Tecnológica", 
              descripcion: "Implementar sistemas de alerta temprana", 
              color: "blue",
              icon: "📱"
            },
            { 
              titulo: "Capacitación", 
              descripcion: "Entrenamiento a cuerpos de seguridad", 
              color: "green",
              icon: "👮"
            }
          ].map((item, idx) => (
            <div key={idx} className={`bg-gradient-to-br from-${item.color}-50 to-white rounded-lg p-5 border border-${item.color}-200`}>
              <div className="text-2xl mb-3">{item.icon}</div>
              <h4 className="font-bold text-gray-800 mb-2">{item.titulo}</h4>
              <p className="text-sm text-gray-600">{item.descripcion}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Navegación de pestañas mejorada
  const tabs = [
    { id: 'general', name: 'General', icon: Home, color: 'red' },
    { id: 'tendencias', name: 'Tendencias', icon: TrendingUp, color: 'blue' },
    { id: 'geografica', name: 'Geográfico', icon: MapPin, color: 'green' },
    { id: 'demografica', name: 'Demográfico', icon: Users, color: 'purple' },
    { id: 'clustering', name: 'Clustering', icon: Target, color: 'orange' },
    { id: 'predicciones', name: 'Predicciones', icon: Activity, color: 'pink' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header mejorado */}
      <header className="bg-gradient-to-r from-red-600 via-red-700 to-red-800 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl backdrop-blur-sm">
                <Shield className="w-10 h-10" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold">Análisis de Hurtos a Personas en Colombia</h1>
                <p className="text-red-100 text-sm md:text-base mt-2">2003 - 2025 • 3.5M+ registros procesados • Dashboard Interactivo</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl px-6 py-4 text-center">
                <p className="text-4xl font-bold">{kpisData.total_hurtos.toLocaleString()}</p>
                <p className="text-sm text-red-100">Total Hurtos Registrados</p>
              </div>
              
              <ExportMenu />
            </div>
          </div>
        </div>
      </header>

      {/* Navegación por pestañas mejorada */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto py-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-3 px-6 py-4 font-medium text-sm transition-all whitespace-nowrap rounded-lg mx-1 ${
                    activeTab === tab.id
                      ? `bg-${tab.color}-50 text-${tab.color}-700 border-b-2 border-${tab.color}-600`
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.name}</span>
                  {activeTab === tab.id && (
                    <div className={`w-2 h-2 rounded-full bg-${tab.color}-600`}></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'general' && <GeneralSection />}
        {activeTab === 'tendencias' && <TendenciasSection />}
        {activeTab === 'geografica' && <GeograficaSection />}
        {activeTab === 'demografica' && <DemograficaSection />}
        {activeTab === 'clustering' && <ClusteringSection />}
        {activeTab === 'predicciones' && <PrediccionesSection />}
      </main>

      {/* Footer mejorado */}
      <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <Shield className="w-8 h-8 text-red-400" />
                <span className="text-xl font-bold">Dashboard de Seguridad</span>
              </div>
              <p className="text-gray-400 text-sm">
                Análisis predictivo de hurtos a personas en Colombia. 
                Herramienta para toma de decisiones estratégicas en seguridad ciudadana.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-gray-200 mb-4">Métricas Clave</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex justify-between">
                  <span>Total de registros:</span>
                  <span className="font-bold">{kpisData.total_hurtos.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Período analizado:</span>
                  <span className="font-bold">{kpisData.periodo_inicio}-{kpisData.periodo_fin}</span>
                </div>
                <div className="flex justify-between">
                  <span>Municipios analizados:</span>
                  <span className="font-bold">{kpisData.municipios_unicos.toLocaleString()}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold text-gray-200 mb-4">Exportar Datos</h4>
              <div className="flex space-x-3">
                <button className="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center justify-center">
                  <FileText className="w-4 h-4 mr-2" />
                  PDF
                </button>
                <button className="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center justify-center">
                  <BarChart2 className="w-4 h-4 mr-2" />
                  Excel
                </button>
                <button className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center justify-center">
                  <Download className="w-4 h-4 mr-2" />
                  CSV
                </button>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-6 text-center">
            <p className="text-sm text-gray-500">
              © 2025 Dashboard de Análisis de Seguridad Ciudadana • 
              Datos procesados: {kpisData.total_hurtos.toLocaleString()} registros • 
              Última actualización: Diciembre 2025
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;