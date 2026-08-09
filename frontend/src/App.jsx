import { useState, useEffect } from 'react';
import AQIDashboard from './components/AQIDashboard';
import { Wind, Activity, Database } from 'lucide-react';
import axios from 'axios';

const CITIES = ['Delhi', 'Bengaluru', 'Mumbai', 'Chennai', 'Hyderabad'];

function App() {
  const [selectedCity, setSelectedCity] = useState(CITIES[0]);
  const [history, setHistory] = useState([]);

  const fetchHistory = () => {
    axios.get('http://localhost:5000/api/history')
      .then(res => setHistory(res.data))
      .catch(err => console.error("Error fetching history:", err));
  };

  // Fetch history initially and whenever selectedCity changes
  useEffect(() => {
    // Slight delay to allow the current request to be saved
    const timer = setTimeout(() => {
      fetchHistory();
    }, 1000);
    return () => clearTimeout(timer);
  }, [selectedCity]);

  return (
    <div className="min-h-screen relative selection:bg-blue-500/30">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Header */}
      <header className="glass-panel sticky top-0 z-50 border-b-0 border-white/5 bg-slate-950/50 backdrop-blur-2xl">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Wind className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                AirSight
              </h1>
              <p className="text-xs text-blue-400 font-medium tracking-wider uppercase">Hyperlocal Forecaster</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-slate-400">
              <Activity size={16} className="text-emerald-400 animate-pulse" />
              Live Models Active
            </div>
            <div className="h-6 w-px bg-white/10 hidden sm:block"></div>
            <div className="relative">
              <select 
                value={selectedCity} 
                onChange={(e) => setSelectedCity(e.target.value)}
                className="appearance-none bg-white/5 border border-white/10 hover:border-white/20 text-white text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent block pl-4 pr-10 py-2.5 outline-none font-semibold transition-all cursor-pointer shadow-inner backdrop-blur-md"
              >
                {CITIES.map(city => (
                  <option key={city} value={city} className="bg-slate-900 text-white">{city}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-12 relative z-10">
        <div className="mb-10 text-center sm:text-left">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
            Predictive Air Quality Analytics
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
            Harnessing the power of LightGBM and real-time sensor data to forecast hyper-local PM2.5 and AQI levels with unprecedented accuracy.
          </p>
        </div>

        <AQIDashboard city={selectedCity} />
        
        {/* MongoDB Recent Activity Section */}
        <div className="mt-8 glass-panel p-6 rounded-2xl border-emerald-500/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-400" />
              Recent MongoDB Activity Log
            </h3>
            <button onClick={fetchHistory} className="text-xs text-blue-400 hover:text-blue-300">Refresh Logs</button>
          </div>
          
          {history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-400 uppercase bg-white/5">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Timestamp</th>
                    <th className="px-4 py-3">City Queried</th>
                    <th className="px-4 py-3 rounded-tr-lg">Saved AQI</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((log) => (
                    <tr key={log._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 font-mono text-slate-300">{new Date(log.timestamp).toLocaleTimeString()}</td>
                      <td className="px-4 py-3 font-medium text-white">{log.city}</td>
                      <td className="px-4 py-3 text-emerald-400 font-bold">{log.currentAqi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">No forecast logs found in the database yet. Select a city above to generate logs!</p>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
