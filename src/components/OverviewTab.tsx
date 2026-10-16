import React, { useState } from 'react';
import { TrustAsset } from '../data/trustData';
import { Shield, TrendingUp, Lock, FileCheck, Layers, Plus, DollarSign, ExternalLink, Globe } from 'lucide-react';

interface OverviewTabProps {
  assets: TrustAsset[];
  onAddAsset: (asset: Omit<TrustAsset, 'id'>) => void;
  onNavigateToTab: (tab: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  assets,
  onAddAsset,
  onNavigateToTab
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAsset, setNewAsset] = useState({
    name: '',
    category: 'Intellectual Property' as TrustAsset['category'],
    valuation: 100000,
    status: 'Secured' as TrustAsset['status'],
    description: '',
    ownerNotice: 'Subject to Article I Declaration of Proprietary Rights.',
    lastAudited: new Date().toISOString().split('T')[0]
  });

  const totalValuation = assets.reduce((sum, a) => sum + a.valuation, 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsset.name.trim()) return;
    onAddAsset(newAsset);
    setShowAddModal(false);
    setNewAsset({
      name: '',
      category: 'Intellectual Property',
      valuation: 100000,
      status: 'Secured',
      description: '',
      ownerNotice: 'Subject to Article I Declaration of Proprietary Rights.',
      lastAudited: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-amber-950/20 border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
              <Shield className="w-3.5 h-3.5" />
              <span>Solis Trust Fund (Soltrfd) Official Asset Registry</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif-trust font-bold text-white tracking-tight">
              Fiduciary Portfolio & IP Governance
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Institutional digital trust safeguarding intellectual property, proprietary software architectures, 
              domain assets for <span className="text-amber-300 font-mono-code font-semibold">xandrsolis.com</span>, and 
              vaulted multi-region cloud infrastructure under explicit Prior Authorization protocols.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono-code">
                <Globe className="w-3 h-3 mr-1.5 text-amber-400" /> Apex: xandrsolis.com
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono-code">
                <Lock className="w-3 h-3 mr-1.5 text-emerald-400" /> Articles I–III Enforced
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono-code">
                <FileCheck className="w-3 h-3 mr-1.5 text-blue-400" /> Fiduciary Status: Active
              </span>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 lg:min-w-[280px] space-y-3 shadow-inner">
            <span className="text-xs uppercase font-medium tracking-wider text-slate-400">Total Trust Valuation</span>
            <div className="text-3xl font-mono-code font-bold text-amber-400">
              ${totalValuation.toLocaleString()} <span className="text-xs font-normal text-slate-400">USD</span>
            </div>
            <div className="text-xs text-slate-400 flex items-center justify-between border-t border-slate-800/80 pt-2.5">
              <span>Audited Assets:</span>
              <span className="font-semibold text-slate-200">{assets.length} Designated Classes</span>
            </div>
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>Jurisdiction:</span>
              <span className="font-semibold text-emerald-400">Statutory Digital Trust</span>
            </div>
            <button
              onClick={() => onNavigateToTab('authorities')}
              className="w-full mt-2 inline-flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition"
            >
              <span>View IP Declaration</span>
              <ExternalLink className="w-3 h-3 ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Assets Under Management</div>
            <div className="text-lg font-bold text-slate-100 font-mono-code">${(totalValuation / 1000000).toFixed(2)}M</div>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">IP & Code Assets</div>
            <div className="text-lg font-bold text-slate-100 font-mono-code">
              {assets.filter(a => a.category === 'Intellectual Property').length} Protected Works
            </div>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Vault Integrity</div>
            <div className="text-lg font-bold text-emerald-400 font-mono-code">100% Armored</div>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Fiduciary Compliance</div>
            <div className="text-lg font-bold text-purple-300 font-mono-code">Unconditional</div>
          </div>
        </div>
      </div>

      {/* Asset Catalog Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
        <div>
          <h2 className="text-xl font-serif-trust font-bold text-slate-100">
            Designated Trust Assets & IP Portfolio
          </h2>
          <p className="text-xs text-slate-400">
            Governed by Article I (Declaration of Proprietary Rights) and Article III (Secure Infrastructure).
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Register Trust Asset</span>
        </button>
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="group relative flex flex-col justify-between rounded-xl bg-slate-900/70 border border-slate-800 p-5 hover:border-amber-500/40 hover:bg-slate-900/90 transition shadow-md"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-block px-2.5 py-1 text-[11px] font-semibold rounded bg-slate-800 text-amber-300 border border-slate-700">
                  {asset.category}
                </span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 text-[10px] font-mono-code font-semibold rounded ${
                    asset.status === 'Secured'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : asset.status === 'Encrypted & Vaulted'
                      ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                      : 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                  }`}
                >
                  <Lock className="w-2.5 h-2.5 mr-1" />
                  {asset.status}
                </span>
              </div>

              <div>
                <h3 className="font-semibold text-slate-100 text-base group-hover:text-amber-300 transition line-clamp-1">
                  {asset.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-3 leading-relaxed">
                  {asset.description}
                </p>
              </div>

              <div className="rounded-lg bg-slate-950/60 p-2.5 border border-slate-800/80 text-[11px] text-slate-400 font-mono-code">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">Ownership Notice</div>
                <div className="text-slate-300 line-clamp-2">{asset.ownerNotice}</div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] uppercase text-slate-500 block">Valuation</span>
                <span className="font-mono-code font-bold text-amber-400">
                  ${asset.valuation.toLocaleString()}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase text-slate-500 block">Last Audit</span>
                <span className="font-mono-code text-slate-400">{asset.lastAudited}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Asset Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-serif-trust font-bold text-slate-100">
                Register New Trust Asset
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Asset Name / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NextGen Machine Learning Algorithm Vault"
                  value={newAsset.name}
                  onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Asset Category</label>
                  <select
                    value={newAsset.category}
                    onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="Intellectual Property">Intellectual Property</option>
                    <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                    <option value="Domain & Web">Domain & Web</option>
                    <option value="Liquid Reserves">Liquid Reserves</option>
                    <option value="Cryptographic Keys">Cryptographic Keys</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Valuation (USD)</label>
                  <input
                    type="number"
                    min="1000"
                    step="5000"
                    value={newAsset.valuation}
                    onChange={(e) => setNewAsset({ ...newAsset, valuation: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Security / Vault Status</label>
                <select
                  value={newAsset.status}
                  onChange={(e) => setNewAsset({ ...newAsset, status: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                >
                  <option value="Secured">Secured</option>
                  <option value="Encrypted & Vaulted">Encrypted & Vaulted</option>
                  <option value="Active Monitoring">Active Monitoring</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Asset Description</label>
                <textarea
                  rows={2}
                  placeholder="Detailed technical or fiduciary description of asset..."
                  value={newAsset.description}
                  onChange={(e) => setNewAsset({ ...newAsset, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Ownership / Legal Notice</label>
                <input
                  type="text"
                  value={newAsset.ownerNotice}
                  onChange={(e) => setNewAsset({ ...newAsset, ownerNotice: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-amber-400 font-mono-code text-xs"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition"
                >
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
