import React, { useState } from 'react';
import { AuthorizationRecord } from '../data/trustData';
import { Search, CheckCircle, XCircle, X, ShieldCheck } from 'lucide-react';

interface VerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  authorizations: AuthorizationRecord[];
  onSelectCertificate: (auth: AuthorizationRecord) => void;
}

export const VerifyModal: React.FC<VerifyModalProps> = ({
  isOpen,
  onClose,
  authorizations,
  onSelectCertificate
}) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<AuthorizationRecord | null | undefined>(undefined);

  if (!isOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const trimmed = query.trim().toLowerCase();
    const found = authorizations.find(
      a =>
        a.authId.toLowerCase() === trimmed ||
        a.licensee.toLowerCase().includes(trimmed) ||
        a.contactEmail.toLowerCase() === trimmed
    );

    setResult(found || null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h3 className="font-serif-trust font-bold text-slate-100 text-base">
              Verify Prior Authorization Certificate
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSearch} className="space-y-3">
          <label className="block text-xs text-slate-300">
            Enter Certificate ID (e.g. <span className="font-mono-code text-amber-400">STF-AUTH-2026-8812</span>) or Licensee Name:
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              required
              placeholder="STF-AUTH-2026-XXXX..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono-code text-slate-100 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition flex items-center space-x-1"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Verify</span>
            </button>
          </div>
        </form>

        {result !== undefined && (
          <div className="mt-4 pt-4 border-t border-slate-800">
            {result ? (
              <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold">
                    <CheckCircle className="w-4 h-4" />
                    <span>VALID AUTHORIZATION FOUND</span>
                  </div>
                  <span className="font-mono-code text-amber-400 text-xs font-bold">{result.authId}</span>
                </div>

                <div className="text-xs space-y-1">
                  <div><strong className="text-slate-400">Licensee:</strong> <span className="text-slate-100">{result.licensee}</span></div>
                  <div><strong className="text-slate-400">Valid Until:</strong> <span className="text-slate-300 font-mono-code">{result.expiryDate}</span></div>
                  <div><strong className="text-slate-400">Status:</strong> <span className="text-emerald-400 font-mono-code">{result.status}</span></div>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    onSelectCertificate(result);
                  }}
                  className="w-full py-2 rounded-lg text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition text-center block"
                >
                  Inspect Full Official Certificate
                </button>
              </div>
            ) : (
              <div className="bg-red-500/10 rounded-xl p-4 border border-red-500/30 text-xs space-y-2 text-red-200">
                <div className="flex items-center space-x-2 font-semibold text-red-400">
                  <XCircle className="w-4 h-4" />
                  <span>NO VALID AUTHORIZATION RECORD FOUND</span>
                </div>
                <p>
                  No active prior authorization matching "{query}" exists in the Solis Trust Fund ledger. 
                  Any unauthorized cloning, deployment, or secondary model training using Solis assets is prohibited under Article II.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
