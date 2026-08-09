import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import axios from 'axios';
import { Lightbulb, Info, Activity } from 'lucide-react';

export default function AQIDashboard({ city }) {
  const [forecast, setForecast] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [insights, setInsights] = useState([]);
  const [importance, setImportance] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!city) return;
    setLoading(true);
    setError(null);
    
    axios.get(`http://localhost:5000/api/forecast/${city}`)
      .then(res => {
        setForecast(res.data?.forecast || []);
        setInsights(res.data?.insights || []);
        setImportance(res.data?.importance || {});
      })
      .catch(err => {
        console.error(err);
        setError("Failed to fetch forecast data.");
      })
      .finally(() => setLoading(false));
      
    axios.get(`http://localhost:5000/api/metrics`)
      .then(res => setMetrics(res.data))
      .catch(err => console.error("Metrics error:", err));

  }, [city]);

  const importanceData = importance ? Object.entries(importance).map(([name, value]) => ({ name, value })) : [];

  const getAqiColor = (aqi) => {
    if (aqi <= 50) return '#10b981';
    if (aqi <= 100) return '#eab308';
    if (aqi <= 200) return '#f97316';
    if (aqi <= 300) return '#ef4444';
    if (aqi <= 400) return '#a855f7';
    return '#9f1239';
  };

  const currentAqi = forecast.length > 0 ? forecast[0].aqi : null;

  return (
    <div className="space-y-6">
      {/* Main Forecast Panel */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl relative overflow-hidden transition-all duration-500">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 relative z-10">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">{city || 'Select City'} <span className="font-light text-slate-400">Forecast</span></h2>
            <p className="text-sm text-slate-400 mt-1">Next 24 hours predicted using LightGBM</p>
          </div>
          
          {currentAqi && (
            <div className="mt-4 sm:mt-0 text-right">
              <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-1">Current AQI</p>
              <div className="flex items-center justify-end gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: getAqiColor(currentAqi) }}></span>
                  <span className="relative inline-flex rounded-full h-3 w-3" style={{ backgroundColor: getAqiColor(currentAqi) }}></span>
                </span>
                <p className="text-5xl font-black tracking-tighter" style={{ color: getAqiColor(currentAqi) }}>
                  {Math.round(currentAqi)}
                </p>
              </div>
            </div>
          )}
        </div>

        {loading && <div className="h-72 flex items-center justify-center"><p className="text-blue-400 animate-pulse font-medium text-lg">Analyzing sensors...</p></div>}
        {error && <div className="h-72 flex items-center justify-center"><p className="text-rose-500 bg-rose-500/10 px-6 py-3 rounded-xl border border-rose-500/20">{error}</p></div>}
        
        {!loading && !error && forecast.length > 0 && (
          <div className="h-72 w-full mt-4 relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="colorAqi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="hour" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(val) => `+${val}h`} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
                  itemStyle={{ color: '#e2e8f0', fontWeight: 'bold' }}
                  formatter={(value) => [`${value} AQI`, 'Forecast']}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Area type="monotone" dataKey="aqi" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorAqi)" activeDot={{ r: 6, stroke: '#60a5fa', strokeWidth: 2, fill: '#1e293b' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Middle Row: Explainability & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feature Importance */}
        <div className="glass-panel p-6 rounded-2xl border-indigo-500/20">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-indigo-400" />
            AI Explainability
          </h3>
          <div className="h-56 w-full">
            {importanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={importanceData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#334155" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
                  <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20}>
                    {importanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#6366f1', '#8b5cf6', '#3b82f6'][index % 3]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm italic">Loading feature impact data...</div>
            )}
          </div>
        </div>

        {/* Dynamic AI Insights */}
        <div className="glass-panel p-6 rounded-2xl border-amber-500/20">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-400" />
            AI Insights
          </h3>
          <div className="space-y-4">
            {insights.length > 0 ? (
              insights.map((insight, idx) => (
                <div key={idx} className="flex gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                  <div className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]"></div>
                  <p className="text-sm text-slate-300 leading-relaxed">{insight}</p>
                </div>
              ))
            ) : (
              <div className="p-4 text-slate-500 text-sm italic text-center border border-dashed border-slate-700 rounded-xl">
                Collecting atmospheric insights...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Metrics & Legend */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl md:col-span-1 border-blue-500/20">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            Model Performance
          </h3>
          {metrics ? (
            <div className="space-y-4">
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-sm text-slate-400">RMSE</span>
                <span className="text-xl font-bold text-blue-400">{metrics.lightgbm?.rmse}</span>
              </div>
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-sm text-slate-400">MAE</span>
                <span className="text-xl font-bold text-white">{metrics.lightgbm?.mae}</span>
              </div>
              <div className="flex justify-between items-end pb-2">
                <span className="text-sm text-slate-400">MAPE</span>
                <span className="text-xl font-bold text-white">{metrics.lightgbm?.mape}%</span>
              </div>
              <p className="text-xs text-slate-500 mt-2 italic">*Outperforms SARIMA baseline</p>
            </div>
          ) : (
            <div className="animate-pulse space-y-4">
              {[1,2,3].map(i => <div key={i} className="h-8 bg-white/5 rounded"></div>)}
            </div>
          )}
        </div>

        <div className="glass-panel p-6 rounded-2xl md:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-4">AQI Health Scale</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-2 text-sm">
            <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-emerald-500"></div><span className="text-slate-300">0-50 Good</span></div>
            <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-yellow-500"></div><span className="text-slate-300">51-100 Satisfactory</span></div>
            <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-orange-500"></div><span className="text-slate-300">101-200 Moderate</span></div>
            <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-red-500"></div><span className="text-slate-300">201-300 Poor</span></div>
            <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-purple-500"></div><span className="text-slate-300">301-400 Very Poor</span></div>
            <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-rose-900"></div><span className="text-slate-300">401+ Severe</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
