import React from 'react';
import { Shield, ShieldAlert, Award, Database, FileText, Users, CheckCircle2, Search } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onRequestAuthClick: () => void;
  onVerifyClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onRequestAuthClick,
  onVerifyClick
}) => {
  const tabs = [
    { id: 'overview', label: 'Portfolio & Assets', icon: Database },
    { id: 'authorities', label: 'IP Declaration & Notice', icon: FileText },
    { id: 'registry', label: 'Prior Authorization Registry', icon: Award },
    { id: 'infrastructure', label: 'Article III Infrastructure', icon: Shield },
    { id: 'governance', label: 'Trust Governance', icon: Users },
    { id: 'enforcement', label: 'Enforcement & Legal', icon: ShieldAlert },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0b101d]/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Entity Branding */}
          <div className="flex items-center space-x-3.5 cursor-pointer" onClick={() => setActiveTab('overview')}>
            <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 via-amber-600/10 to-amber-700/20 border border-amber-500/40 shadow-lg shadow-amber-950/30">
              <Shield className="w-6 h-6 text-amber-400 stroke-[1.8]" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0b101d]"></div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-serif-trust tracking-wider font-bold text-lg text-slate-100">
                  SOLIS TRUST FUND
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono-code font-semibold tracking-wider uppercase rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  SOLTRFD
                </span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-slate-400">
                <span className="inline-flex items-center text-emerald-400 font-mono-code text-[11px]">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> xandrsolis.com
                </span>
                <span className="text-slate-600">•</span>
                <span>Fiduciary IP Entity</span>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <button
              onClick={onVerifyClick}
              className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition shadow-sm"
            >
              <Search className="w-3.5 h-3.5 text-amber-400" />
              <span>Verify Authorization</span>
            </button>
            <button
              onClick={onRequestAuthClick}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition shadow-md shadow-amber-500/10"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Request Prior Auth</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2.5 scrollbar-none border-t border-slate-800/60">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
