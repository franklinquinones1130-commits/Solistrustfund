import React, { useState } from 'react';
import { AuthorizationRecord } from '../data/trustData';
import { Award, Search, CheckCircle, XCircle, Clock, AlertTriangle, ShieldCheck, FileText, Ban } from 'lucide-react';

interface AuthorizationRegistryTabProps {
  authorizations: AuthorizationRecord[];
  onSelectCertificate: (auth: AuthorizationRecord) => void;
  onRequestAuthClick: () => void;
  onRevokeAuth: (id: string) => void;
}

export const AuthorizationRegistryTab: React.FC<AuthorizationRegistryTabProps> = ({
  authorizations,
  onSelectCertificate,
  onRequestAuthClick,
  onRevokeAuth
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Approved' | 'Pending Review' | 'Revoked'>('All');

  const filtered = authorizations.filter((item) => {
    const matchesSearch =
      item.authId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.licensee.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.contactEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.purpose.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-mono-code mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Article II Statutory Registry</span>
          </div>
          <h2 className="text-2xl font-serif-trust font-bold text-slate-100">
            Prior Authorization Permittee Registry
          </h2>
          <p className="text-xs text-slate-400">
            Official ledger of granted, audited, and revoked licenses under the Solis Trust Fund Declaration.
          </p>
        </div>

        <button
          onClick={onRequestAuthClick}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition shadow-sm self-start md:self-auto"
        >
          <Award className="w-4 h-4" />
          <span>Apply for Prior Authorization</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by ID (e.g. STF-AUTH), name, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
          {(['All', 'Approved', 'Pending Review', 'Revoked'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                statusFilter === status
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-800/60'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Registry Table / Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-12 text-center text-slate-400">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <p className="text-sm font-medium">No authorization records found matching query.</p>
            <p className="text-xs text-slate-500 mt-1">
              Verify the Certificate ID or try clearing your filters.
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const isApproved = item.status === 'Approved';
            const isRevoked = item.status === 'Revoked';
            const isPending = item.status === 'Pending Review';

            return (
              <div
                key={item.id}
                className={`bg-slate-900/70 border rounded-xl p-5 transition space-y-4 ${
                  isApproved
                    ? 'border-slate-800 hover:border-amber-500/40'
                    : isRevoked
                    ? 'border-red-900/50 bg-red-950/10'
                    : 'border-yellow-800/40 bg-yellow-950/10'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono-code font-bold text-amber-400 text-sm tracking-wide">
                      {item.authId}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                      {item.entityType}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono-code ${
                        isApproved
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : isRevoked
                          ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                          : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {isApproved && <CheckCircle className="w-3 h-3 mr-1" />}
                      {isRevoked && <XCircle className="w-3 h-3 mr-1" />}
                      {isPending && <Clock className="w-3 h-3 mr-1" />}
                      {item.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="text-slate-500 uppercase tracking-wider text-[10px]">Authorized Licensee</div>
                    <div className="font-semibold text-slate-200 text-sm">{item.licensee}</div>
                    <div className="font-mono-code text-slate-400 text-[11px]">{item.contactEmail}</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-slate-500 uppercase tracking-wider text-[10px]">Authorized Scope</div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.scope.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-slate-800/80 text-amber-300/90 text-[11px] font-mono-code border border-slate-700">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-slate-500 uppercase tracking-wider text-[10px]">Validity Period</div>
                    <div className="font-mono-code text-slate-300">
                      {item.grantedDate} <span className="text-slate-500">to</span> {item.expiryDate}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Issuer: <span className="text-slate-300 font-medium">{item.authorizedBy}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/60 rounded-lg p-3 text-xs border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block mb-0.5">Permitted Purpose</span>
                    <span className="text-slate-300">{item.purpose}</span>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={() => onSelectCertificate(item)}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Certificate</span>
                    </button>
                    {isApproved && (
                      <button
                        onClick={() => onRevokeAuth(item.id)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 transition"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Revoke</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
