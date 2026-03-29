import React, { useState } from 'react';
import { Loader2, Search, Map, FileText, CheckCircle, ArrowRight } from 'lucide-react';

type AgentState = {
  city: string;
  scout_data?: any[];
  zoning_data?: any[];
  closer_data?: any;
};

export default function App() {
  const [city, setCity] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<{ agent: string; message: string }[]>([]);
  const [goldenLeads, setGoldenLeads] = useState<any>(null);

  const runSwarm = async () => {
    if (!city.trim()) return;
    setLogs([{ agent: 'System', message: `Starting LangGraph Swarm for ${city}...` }]);
    setGoldenLeads(null);
    setIsRunning(true);

    try {
      // Call Python backend which runs the LangGraph
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city, logs: [] }),
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setLogs((prev) => [...prev, ...(data.logs || [])]);
      setGoldenLeads(data.golden_leads);
      setLogs((prev) => [...prev, { agent: 'System', message: 'Swarm execution completed successfully.' }]);
    } catch (error: any) {
      setLogs((prev) => [...prev, { agent: 'System', message: `Error: ${error.message}` }]);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans flex flex-col md:flex-row">
      {/* Left Sidebar: Controls & Logs */}
      <div className="w-full md:w-1/3 border-r border-neutral-200 bg-white p-8 flex flex-col h-screen overflow-y-auto">
        <header className="space-y-2 mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
            Real Estate Swarm
          </h1>
          <p className="text-sm text-neutral-500">
            Powered by LangGraph & Gemini
          </p>
        </header>

        <div className="space-y-4 mb-8">
          <label className="block text-sm font-medium text-neutral-700">Target City</label>
          <input
            type="text"
            placeholder="e.g., Austin, TX"
            className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={isRunning}
          />
          <button
            onClick={runSwarm}
            disabled={isRunning || !city.trim()}
            className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
          >
            {isRunning ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Run LangGraph Swarm'}
          </button>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          <h3 className="text-sm font-semibold text-neutral-700 uppercase tracking-wider mb-3">
            Execution Logs
          </h3>
          <div className="flex-1 bg-neutral-900 text-neutral-300 p-4 rounded-xl font-mono text-xs shadow-inner overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-neutral-600 italic">Waiting to start...</p>
            ) : (
              <div className="space-y-3">
                {logs.map((log, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="text-indigo-400 w-16 shrink-0">[{log.agent}]</span>
                    <span>{log.message}</span>
                  </div>
                ))}
                {isRunning && (
                  <div className="flex gap-3 animate-pulse">
                    <span className="text-indigo-400 w-16 shrink-0">[System]</span>
                    <span>Processing...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Content: Dashboard */}
      <div className="w-full md:w-2/3 p-8 bg-neutral-50 h-screen overflow-y-auto">
        {!goldenLeads ? (
          <div className="h-full flex flex-col items-center justify-center text-neutral-400 space-y-4">
            <Map className="w-16 h-16 opacity-20" />
            <p className="text-lg">Run the swarm to generate Golden Leads</p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
                Golden Leads
              </h2>
              <span className="px-4 py-1.5 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold">
                {goldenLeads.city}
              </span>
            </div>

            {/* Top Neighborhood Highlight */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
              <div className="p-6 border-b border-neutral-100 bg-indigo-50/50">
                <h3 className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">Top Recommendation</h3>
                <p className="text-4xl font-bold text-neutral-900 mt-2">
                  {goldenLeads.closer_data?.top_neighborhood || 'Unknown'}
                </p>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    ROI Report
                  </h4>
                  <div className="prose prose-neutral max-w-none text-neutral-700 whitespace-pre-wrap leading-relaxed">
                    {goldenLeads.closer_data?.roi_report || 'No report generated.'}
                  </div>
                </div>

                <div className="pt-6 border-t border-neutral-100">
                  <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">
                    Draft Letter of Intent (LOI)
                  </h4>
                  <div className="bg-neutral-50 p-6 rounded-xl font-mono text-sm text-neutral-800 whitespace-pre-wrap border border-neutral-200">
                    {goldenLeads.closer_data?.draft_loi || 'No LOI generated.'}
                  </div>
                </div>
              </div>
            </div>

            {/* Agent Data Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Scout Data */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200">
                <h4 className="font-semibold text-neutral-800 mb-4 flex items-center gap-2">
                  <Search className="w-5 h-5 text-indigo-500" />
                  Scout Analysis
                </h4>
                <ul className="space-y-4">
                  {goldenLeads.scout_data?.map((item: any, i: number) => (
                    <li key={i} className="text-sm border-l-2 border-indigo-200 pl-4">
                      <span className="font-semibold text-neutral-900 block mb-1">{item.neighborhood}</span>
                      <span className="text-neutral-600">{item.trend_reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Zoning Data */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200">
                <h4 className="font-semibold text-neutral-800 mb-4 flex items-center gap-2">
                  <Map className="w-5 h-5 text-emerald-500" />
                  Zoning Intelligence
                </h4>
                <ul className="space-y-4">
                  {goldenLeads.zoning_data?.map((item: any, i: number) => (
                    <li key={i} className="text-sm border-l-2 border-emerald-200 pl-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-neutral-900">{item.neighborhood}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          item.zoning_potential === 'High' ? 'bg-emerald-100 text-emerald-700' :
                          item.zoning_potential === 'Medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {item.zoning_potential}
                        </span>
                      </div>
                      <p className="text-neutral-600">{item.details}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
