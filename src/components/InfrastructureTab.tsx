import React, { useState } from 'react';
import { ProtectedCredential, AuditEvent } from '../data/trustData';
import { Shield, Key, RefreshCw, Lock, Activity, CheckCircle, Plus } from 'lucide-react';

interface InfrastructureTabProps {
  credentials: ProtectedCredential[];
  auditLogs: AuditEvent[];
  onRotateCredential: (id: string) => void;
  onAddCredential: (cred: Omit<ProtectedCredential, 'id'>) => void;
}

export const InfrastructureTab: React.FC<InfrastructureTabProps> = ({
  credentials,
  auditLogs,
  onRotateCredential,
  onAddCredential
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCred, setNewCred] = useState({
    assetKey: '',
    service: 'AWS Secrets Manager' as ProtectedCredential['service'],
    targetIdentifier: '',
    encryptionProtocol: 'KMS AES-256-GCM / Customer Managed Key',
    accessPolicy: 'Strict Prior Auth' as ProtectedCredential['accessPolicy'],
    status: 'Armored' as ProtectedCredential['status'],
    lastRotation: new Date().toISOString().split('T')[0]
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCred.assetKey.trim()) return;
    onAddCredential(newCred);
    setShowAddModal(false);
    setNewCred({
      assetKey: '',
      service: 'AWS Secrets Manager',
      targetIdentifier: '',
      encryptionProtocol: 'KMS AES-256-GCM / Customer Managed Key',
      accessPolicy: 'Strict Prior Auth',
      status: 'Armored',
      lastRotation: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono-code">
            <Lock className="w-3.5 h-3.5" />
            <span>Article III Enforced Perimeter</span>
          </div>
          <h2 className="text-2xl font-serif-trust font-bold text-slate-100">
            Secure Credentials & Protected Cloud Infrastructure
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Live inventory of AWS Secrets Manager vaults, GitHub access tokens, and DNSSEC infrastructure. 
            Any unauthorized access or conversion triggers immediate revocation under digital asset protection statutes.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition shadow-sm self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Enroll Protected Credential</span>
        </button>
      </div>

      {/* Grid of Protected Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {credentials.map((cred) => (
          <div
            key={cred.id}
            className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono-code font-semibold bg-slate-800 text-amber-300 border border-slate-700 mb-1">
                  {cred.service}
                </span>
                <h3 className="font-mono-code font-bold text-slate-100 text-sm">
                  {cred.assetKey}
                </h3>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono-code font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <CheckCircle className="w-3 h-3 mr-1" />
                {cred.status}
              </span>
            </div>

            <div className="bg-slate-950/80 rounded-lg p-3 space-y-2 border border-slate-800/80 text-xs font-mono-code">
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Target Identifier</span>
                <span className="text-slate-300 break-all">{cred.targetIdentifier}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Encryption Standard</span>
                <span className="text-amber-300/80">{cred.encryptionProtocol}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <div>
                <span className="text-slate-500 text-[10px] uppercase block">Access Protocol</span>
                <span className="font-semibold text-slate-300">{cred.accessPolicy}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] text-slate-500 font-mono-code">Rotated: {cred.lastRotation}</span>
                <button
                  onClick={() => onRotateCredential(cred.id)}
                  title="Trigger Cryptographic Key Rotation"
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Security Audit Event Stream */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-amber-400" />
            <h3 className="font-serif-trust font-bold text-slate-100 text-sm">
              Live Compliance & Infrastructure Audit Stream
            </h3>
          </div>
          <span className="inline-flex items-center text-[10px] font-mono-code text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
            Real-time Telemetry
          </span>
        </div>

        <div className="space-y-2.5">
          {auditLogs.map((log) => {
            const isBlocked = log.outcome === 'Blocked';
            const isGranted = log.outcome === 'Granted';

            return (
              <div
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 gap-2 text-xs"
              >
                <div className="flex items-start sm:items-center space-x-3">
                  <div
                    className={`p-1.5 rounded-md shrink-0 ${
                      isBlocked
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : isGranted
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                    }`}
                  >
                    {isBlocked ? <Shield className="w-3.5 h-3.5" /> : <Key className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-slate-200">{log.eventType}</span>
                      <span className="text-slate-600">•</span>
                      <span className="font-mono-code text-[11px] text-slate-400">{log.actor}</span>
                    </div>
                    <div className="text-slate-400 text-[11px] mt-0.5">{log.details}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end space-x-3 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono-code font-semibold ${
                      isBlocked
                        ? 'bg-red-500/10 text-red-400'
                        : isGranted
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-blue-500/10 text-blue-400'
                    }`}
                  >
                    {log.outcome}
                  </span>
                  <span className="font-mono-code text-[10px] text-slate-500">{log.timestamp}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Credential Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-serif-trust font-bold text-slate-100">
                Enroll Protected Infrastructure Credential
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Asset Key / Identifier</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. aws/kms/soltrfd-app-secrets"
                  value={newCred.assetKey}
                  onChange={(e) => setNewCred({ ...newCred, assetKey: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 font-mono-code focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Target Service</label>
                  <select
                    value={newCred.service}
                    onChange={(e) => setNewCred({ ...newCred, service: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="AWS Secrets Manager">AWS Secrets Manager</option>
                    <option value="GitHub Repositories">GitHub Repositories</option>
                    <option value="DNS & Domain">DNS & Domain</option>
                    <option value="Cloudflare Vault">Cloudflare Vault</option>
                    <option value="API Gateway">API Gateway</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Access Protocol</label>
                  <select
                    value={newCred.accessPolicy}
                    onChange={(e) => setNewCred({ ...newCred, accessPolicy: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="Strict Prior Auth">Strict Prior Auth</option>
                    <option value="Zero Trust">Zero Trust</option>
                    <option value="Read-Only Sealed">Read-Only Sealed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Target Resource ARN / URI</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. arn:aws:secretsmanager:us-east-1:481676:secret:soltrfd"
                  value={newCred.targetIdentifier}
                  onChange={(e) => setNewCred({ ...newCred, targetIdentifier: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 font-mono-code focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Encryption Protocol</label>
                <input
                  type="text"
                  value={newCred.encryptionProtocol}
                  onChange={(e) => setNewCred({ ...newCred, encryptionProtocol: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 font-mono-code focus:outline-none focus:border-amber-400"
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
                  Enroll Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
