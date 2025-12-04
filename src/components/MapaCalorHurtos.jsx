import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, useMap, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TrendingUp, MapPin, Target, ZoomIn, ZoomOut } from 'lucide-react';

// Componente para la capa de calor
function HeatmapLayer({ points }) {
  const map = useMap();
  const heatLayerRef = useRef(null);

  useEffect(() => {
    if (!map || !points || points.length === 0) return;

    // Remover capa anterior si existe
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
    }

    // Convertir datos al formato [lat, lng, intensidad]
    const heatPoints = points.map(p => [p.lat, p.lng, p.intensidad]);

    // Crear capa de calor usando leaflet.heat
    if (window.L && window.L.heatLayer) {
      heatLayerRef.current = window.L.heatLayer(heatPoints, {
        radius: 35,
        blur: 30,
        maxZoom: 12,
        max: 1.0,
        gradient: {
          0.0: '#3b82f6',   // Azul - bajo
          0.2: '#10b981',   // Verde
          0.4: '#f59e0b',   // Amarillo
          0.6: '#f97316',   // Naranja
          0.8: '#ef4444',   // Rojo
          1.0: '#dc2626'    // Rojo oscuro - alto
        }
      }).addTo(map);
    }

    return () => {
      if (heatLayerRef.current && map) {
        map.removeLayer(heatLayerRef.current);
      }
    };
  }, [map, points]);

  return null;
}

// Componente para marcadores
function MarcadoresMunicipios({ puntos, mostrar, filtroCluster }) {
  const map = useMap();
  
  if (!mostrar || !puntos || puntos.length === 0) return null;

  const puntosFiltrados = filtroCluster === 'todos' 
    ? puntos.slice(0, 20)
    : puntos.filter(p => p.cluster === filtroCluster).slice(0, 15);

  return (
    <>
      {puntosFiltrados.map((punto, idx) => {
        const color = punto.cluster === 'C1' ? '#dc2626' :
                     punto.cluster === 'C2' ? '#f59e0b' :
                     punto.cluster === 'C3' ? '#8b5cf6' :
                     punto.cluster === 'C4' ? '#ef4444' : '#10b981';
        
        return (
          <CircleMarker
            key={idx}
            center={[punto.lat, punto.lng]}
            radius={Math.min(10, Math.max(4, Math.log(punto.total_hurtos) / 2))}
            fillColor={color}
            color="#ffffff"
            weight={2}
            fillOpacity={0.8}
            eventHandlers={{
              mouseover: (e) => {
                e.target.openPopup();
              },
              mouseout: (e) => {
                e.target.closePopup();
              }
            }}
          >
            <Popup>
              <div className="p-2 min-w-[250px]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg text-gray-800">{punto.municipio}</h3>
                  <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                    punto.cluster === 'C1' ? 'bg-red-100 text-red-800' :
                    punto.cluster === 'C2' ? 'bg-yellow-100 text-yellow-800' :
                    punto.cluster === 'C3' ? 'bg-purple-100 text-purple-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {punto.cluster}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Hurtos:</span>
                    <span className="font-bold text-red-600">
                      {punto.total_hurtos.toLocaleString('es-CO')}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Porcentaje Nacional:</span>
                    <span className="font-bold text-blue-600">
                      {((punto.total_hurtos / 3538658) * 100).toFixed(2)}%
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Intensidad:</span>
                    <span className="font-bold" style={{ color }}>
                      {(punto.intensidad * 100).toFixed(0)}%
                    </span>
                  </div>
                  
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-xs text-gray-500">
                      <MapPin className="inline w-3 h-3 mr-1" />
                      {punto.lat.toFixed(4)}, {punto.lng.toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </>
  );
}

// Componente para controles de zoom
function ZoomControls() {
  const map = useMap();

  return (
    <div className="leaflet-control leaflet-bar !bg-white !rounded-lg !shadow-lg !border-0 overflow-hidden">
      <button
        className="!border-0 !bg-white hover:!bg-gray-100 p-2"
        onClick={() => map.zoomIn()}
        title="Acercar"
      >
        <ZoomIn className="w-4 h-4 text-gray-700" />
      </button>
      <div className="border-t border-gray-200"></div>
      <button
        className="!border-0 !bg-white hover:!bg-gray-100 p-2"
        onClick={() => map.zoomOut()}
        title="Alejar"
      >
        <ZoomOut className="w-4 h-4 text-gray-700" />
      </button>
    </div>
  );
}

// Componente principal del mapa
export default function MapaCalorHurtos({ filtroCluster = 'todos' }) {
  const [puntos, setPuntos] = useState([]);
  const [mostrarMarcadores, setMostrarMarcadores] = useState(true);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mapaListo, setMapaListo] = useState(false);

  // Datos de ejemplo si el JSON no está disponible
  const datosEjemplo = [
    {
      municipio: "BOGOTÁ D.C.",
      lat: 4.7110,
      lng: -74.0721,
      total_hurtos: 1291172,
      intensidad: 1.0,
      cluster: "C1"
    },
    {
      municipio: "MEDELLÍN",
      lat: 6.2442,
      lng: -75.5812,
      total_hurtos: 263146,
      intensidad: 0.85,
      cluster: "C4"
    },
    {
      municipio: "CALI",
      lat: 3.4516,
      lng: -76.5320,
      total_hurtos: 252867,
      intensidad: 0.82,
      cluster: "C4"
    },
    {
      municipio: "BARRANQUILLA",
      lat: 10.9639,
      lng: -74.7964,
      total_hurtos: 138180,
      intensidad: 0.78,
      cluster: "C4"
    },
    {
      municipio: "BUCARAMANGA",
      lat: 7.1139,
      lng: -73.1198,
      total_hurtos: 92610,
      intensidad: 0.65,
      cluster: "C3"
    },
    {
      municipio: "CARTAGENA",
      lat: 10.3910,
      lng: -75.4794,
      total_hurtos: 70924,
      intensidad: 0.62,
      cluster: "C3"
    },
    {
      municipio: "CÚCUTA",
      lat: 7.8939,
      lng: -72.5078,
      total_hurtos: 37595,
      intensidad: 0.58,
      cluster: "C3"
    },
    {
      municipio: "SOLEDAD",
      lat: 10.9172,
      lng: -74.7667,
      total_hurtos: 33824,
      intensidad: 0.55,
      cluster: "C2"
    },
    {
      municipio: "PEREIRA",
      lat: 4.8133,
      lng: -75.6961,
      total_hurtos: 24798,
      intensidad: 0.52,
      cluster: "C2"
    },
    {
      municipio: "IBAGUÉ",
      lat: 4.4372,
      lng: -75.2005,
      total_hurtos: 24820,
      intensidad: 0.50,
      cluster: "C2"
    }
  ];

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        
        // Intentar cargar desde archivo JSON
        const response = await fetch('/data/coordenadas_municipios_mapa_calor.json');
        
        if (response.ok) {
          const datos = await response.json();
          setPuntos(datos);
        } else {
          // Si falla, usar datos de ejemplo
          console.warn('No se encontró el archivo JSON, usando datos de ejemplo');
          setPuntos(datosEjemplo);
        }
      } catch (err) {
        console.error('Error cargando datos del mapa:', err);
        setError('No se pudieron cargar los datos del mapa');
        setPuntos(datosEjemplo); // Usar datos de ejemplo como fallback
      } finally {
        setTimeout(() => setCargando(false), 500); // Pequeño delay para mejor UX
      }
    };

    cargarDatos();
  }, []);

  const handleMapReady = () => {
    setMapaListo(true);
  };

  if (cargando) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-center h-[600px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-600 mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">Cargando mapa de calor...</p>
            <p className="text-gray-500 text-sm mt-2">Preparando visualización de {puntos.length} municipios</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      {/* Header del mapa */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <MapPin className="w-6 h-6 text-red-600" />
            </div>
            Mapa de Calor Interactivo
          </h3>
          <p className="text-gray-600 mt-2">
            Visualización de concentración de hurtos en {puntos.length} municipios de Colombia
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          {/* Toggle para marcadores */}
          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={mostrarMarcadores}
                onChange={(e) => setMostrarMarcadores(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
            <span className="text-sm font-medium text-gray-700">
              {mostrarMarcadores ? 'Marcadores: ON' : 'Marcadores: OFF'}
            </span>
          </div>

          {/* Botón de recargar */}
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Target className="w-4 h-4" />
            Recargar Mapa
          </button>
        </div>
      </div>

      {/* Panel de información */}
      <div className="mb-6 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-4 border border-red-100">
        <div className="flex items-center gap-3 mb-3">
          <TrendingUp className="w-5 h-5 text-red-600" />
          <h4 className="font-bold text-gray-800">🎯 Instrucciones de Uso</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-sm text-gray-700">
            <span className="font-bold text-red-700">• Zoom:</span> Usa la rueda del mouse o botones +/-
          </div>
          <div className="text-sm text-gray-700">
            <span className="font-bold text-red-700">• Arrastrar:</span> Mantén clic y mueve para navegar
          </div>
          <div className="text-sm text-gray-700">
            <span className="font-bold text-red-700">• Puntos:</span> Pasa el mouse sobre los círculos para detalles
          </div>
        </div>
      </div>

      {/* Mapa Container */}
      <div className="relative rounded-xl overflow-hidden border-2 border-gray-300 shadow-lg" style={{ height: '650px' }}>
        <MapContainer
          center={[4.5709, -74.2973]}
          zoom={6}
          minZoom={5}
          maxZoom={12}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
          scrollWheelZoom={true}
          whenReady={handleMapReady}
        >
          {/* Capa base del mapa */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Capa de calor */}
          {mapaListo && <HeatmapLayer points={puntos} />}

          {/* Marcadores de municipios */}
          {mapaListo && (
            <MarcadoresMunicipios 
              puntos={puntos} 
              mostrar={mostrarMarcadores}
              filtroCluster={filtroCluster}
            />
          )}

          {/* Controles personalizados */}
          <ZoomControls />
        </MapContainer>

        {/* Overlay de carga */}
        {!mapaListo && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="text-center text-white">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
              <p>Cargando mapa...</p>
            </div>
          </div>
        )}
      </div>

      {/* Leyenda y estadísticas */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leyenda de colores */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span>🎨</span>
            Escala de Intensidad (Hurtos/km²)
          </h4>
          
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-blue-500"></div>
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-700">Baja Intensidad</span>
                <p className="text-xs text-gray-500">&lt; 1,000 hurtos</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-green-500"></div>
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-700">Media-Baja</span>
                <p className="text-xs text-gray-500">1,000 - 10,000 hurtos</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-yellow-500"></div>
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-700">Media</span>
                <p className="text-xs text-gray-500">10,000 - 50,000 hurtos</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-orange-500"></div>
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-700">Media-Alta</span>
                <p className="text-xs text-gray-500">50,000 - 200,000 hurtos</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-red-500"></div>
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-700">Alta Intensidad</span>
                <p className="text-xs text-gray-500">&gt; 200,000 hurtos</p>
              </div>
            </div>
          </div>
        </div>

        {/* Estadísticas rápidas */}
        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4 border border-red-200">
          <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span>📊</span>
            Estadísticas del Mapa
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">
                {puntos.length}
              </p>
              <p className="text-sm text-gray-600">Municipios mapeados</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">
                {puntos.reduce((acc, p) => acc + p.total_hurtos, 0).toLocaleString('es-CO')}
              </p>
              <p className="text-sm text-gray-600">Total hurtos visualizados</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">
                {((puntos[0]?.total_hurtos / 3538658) * 100).toFixed(1)}%
              </p>
              <p className="text-sm text-gray-600">Bogotá del total nacional</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">
                {puntos.filter(p => p.intensidad > 0.7).length}
              </p>
              <p className="text-sm text-gray-600">Zonas de alto riesgo</p>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-red-200">
            <p className="text-xs text-gray-600">
              💡 <strong>Insight:</strong> El 20% de los municipios concentra el 80% de los hurtos
            </p>
          </div>
        </div>
      </div>

      {/* Nota de filtros activos */}
      {filtroCluster !== 'todos' && (
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-600" />
            <p className="text-sm text-blue-700">
              <strong>Filtro activo:</strong> Mostrando solo municipios del cluster {filtroCluster}
            </p>
          </div>
        </div>
      )}

      {/* Manejo de errores */}
      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <MapPin className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-red-800 font-medium">⚠️ {error}</p>
              <p className="text-red-600 text-sm mt-1">
                Se están usando datos de ejemplo. Para cargar datos completos, 
                asegúrate de que el archivo 'coordenadas_municipios_mapa_calor.json' 
                esté en la carpeta 'public/data/'
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}