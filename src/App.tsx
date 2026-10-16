import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { OverviewTab } from './components/OverviewTab';
import { AuthoritiesTab } from './components/AuthoritiesTab';
import { AuthorizationRegistryTab } from './components/AuthorizationRegistryTab';
import { InfrastructureTab } from './components/InfrastructureTab';
import { GovernanceTab } from './components/GovernanceTab';
import { EnforcementTab } from './components/EnforcementTab';
import { CertificateModal } from './components/CertificateModal';
import { RequestAuthModal } from './components/RequestAuthModal';
import { VerifyModal } from './components/VerifyModal';
import {
  INITIAL_ASSETS,
  INITIAL_AUTHORIZATIONS,
  INITIAL_CREDENTIALS,
  INITIAL_AUDIT_LOGS,
  TrustAsset,
  AuthorizationRecord,
  ProtectedCredential,
  AuditEvent
} from './data/trustData';
import { Shield, Mail, Globe, Lock } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [assets, setAssets] = useState<TrustAsset[]>(() => {
    const saved = localStorage.getItem('stf_assets');
    return saved ? JSON.parse(saved) : INITIAL_ASSETS;
  });
  const [authorizations, setAuthorizations] = useState<AuthorizationRecord[]>(() => {
    const saved = localStorage.getItem('stf_authorizations');
    return saved ? JSON.parse(saved) : INITIAL_AUTHORIZATIONS;
  });
  const [credentials, setCredentials] = useState<ProtectedCredential[]>(() => {
    const saved = localStorage.getItem('stf_credentials');
    return saved ? JSON.parse(saved) : INITIAL_CREDENTIALS;
  });
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(() => {
    const saved = localStorage.getItem('stf_audit_logs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [selectedCertificate, setSelectedCertificate] = useState<AuthorizationRecord | null>(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('stf_assets', JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem('stf_authorizations', JSON.stringify(authorizations));
  }, [authorizations]);

  useEffect(() => {
    localStorage.setItem('stf_credentials', JSON.stringify(credentials));
  }, [credentials]);

  useEffect(() => {
    localStorage.setItem('stf_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  const handleAddAsset = (newAssetData: Omit<TrustAsset, 'id'>) => {
    const asset: TrustAsset = {
      ...newAssetData,
      id: `asset-${Date.now()}`
    };
    setAssets(prev => [asset, ...prev]);

    const log: AuditEvent = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      eventType: 'Declaration Audit',
      actor: 'Trustee Board',
      target: asset.name,
      outcome: 'Logged',
      details: `New trust asset registered under category: ${asset.category} ($${asset.valuation.toLocaleString()}).`
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  const handleRequestAuthSubmit = (newRecord: AuthorizationRecord) => {
    setAuthorizations(prev => [newRecord, ...prev]);
    setSelectedCertificate(newRecord);

    const log: AuditEvent = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      eventType: 'Certificate Issuance',
      actor: newRecord.licensee,
      target: newRecord.authId,
      outcome: 'Granted',
      details: `Prior Written Authorization granted for scope: ${newRecord.scope.join(', ')}.`
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  const handleRevokeAuth = (id: string) => {
    setAuthorizations(prev =>
      prev.map(a => (a.id === id ? { ...a, status: 'Revoked' } : a))
    );
    const target = authorizations.find(a => a.id === id);
    if (target) {
      const log: AuditEvent = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        eventType: 'Policy Enforcement',
        actor: 'Trustee Board',
        target: target.authId,
        outcome: 'Revoked',
        details: `Immediate technical and legal revocation executed under Article III for ${target.licensee}.`
      };
      setAuditLogs(prev => [log, ...prev]);
    }
  };

  const handleRotateCredential = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    setCredentials(prev =>
      prev.map(c =>
        c.id === id ? { ...c, lastRotation: today, status: 'Armored' } : c
      )
    );
    const target = credentials.find(c => c.id === id);
    if (target) {
      const log: AuditEvent = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        eventType: 'Credential Access',
        actor: 'Security Automator',
        target: target.assetKey,
        outcome: 'Logged',
        details: `Cryptographic key rotation completed successfully for ${target.service}.`
      };
      setAuditLogs(prev => [log, ...prev]);
    }
  };

  const handleAddCredential = (newCredData: Omit<ProtectedCredential, 'id'>) => {
    const cred: ProtectedCredential = {
      ...newCredData,
      id: `cred-${Date.now()}`
    };
    setCredentials(prev => [cred, ...prev]);

    const log: AuditEvent = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      eventType: 'Credential Access',
      actor: 'Security Automator',
      target: cred.assetKey,
      outcome: 'Logged',
      details: `Enrolled new protected credential node under ${cred.accessPolicy} policy.`
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onRequestAuthClick={() => setIsRequestModalOpen(true)}
        onVerifyClick={() => setIsVerifyModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <OverviewTab
            assets={assets}
            onAddAsset={handleAddAsset}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'authorities' && (
          <AuthoritiesTab
            onRequestAuthClick={() => setIsRequestModalOpen(true)}
          />
        )}

        {activeTab === 'registry' && (
          <AuthorizationRegistryTab
            authorizations={authorizations}
            onSelectCertificate={(auth) => setSelectedCertificate(auth)}
            onRequestAuthClick={() => setIsRequestModalOpen(true)}
            onRevokeAuth={handleRevokeAuth}
          />
        )}

        {activeTab === 'infrastructure' && (
          <InfrastructureTab
            credentials={credentials}
            auditLogs={auditLogs}
            onRotateCredential={handleRotateCredential}
            onAddCredential={handleAddCredential}
          />
        )}

        {activeTab === 'governance' && (
          <GovernanceTab />
        )}

        {activeTab === 'enforcement' && (
          <EnforcementTab />
        )}
      </main>

      {/* Official Fiduciary Footer */}
      <footer className="bg-[#0b101d] border-t border-slate-800/80 py-10 mt-16 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800/60">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif-trust font-bold text-slate-200 text-sm tracking-wide block">
                  SOLIS TRUST FUND (SOLTRFD)
                </span>
                <span className="text-[11px] text-slate-500 font-mono-code">
                  Repository: franklinquinones1130-commits/Solistrustfund
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono-code">
              <a
                href="https://xandrsolis.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-amber-300 transition flex items-center space-x-1"
              >
                <Globe className="w-3.5 h-3.5 text-amber-400" />
                <span>xandrsolis.com</span>
              </a>
              <a
                href="mailto:admin@xandrsolis.com"
                className="hover:text-amber-300 transition flex items-center space-x-1"
              >
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>admin@xandrsolis.com</span>
              </a>
              <span className="flex items-center space-x-1 text-emerald-400">
                <Lock className="w-3.5 h-3.5" />
                <span>Zero-Trust Enforced</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-slate-500">
            <p>
              © 2026 Solis Trust Fund. All proprietary rights in source code, trade secrets, software architectures, 
              and domain infrastructure strictly reserved pursuant to Articles I, II, and III.
            </p>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveTab('authorities')}
                className="hover:text-slate-300 transition"
              >
                Declaration Notice
              </button>
              <button
                onClick={() => setActiveTab('governance')}
                className="hover:text-slate-300 transition"
              >
                Trust Deed
              </button>
              <button
                onClick={() => setActiveTab('enforcement')}
                className="hover:text-slate-300 transition"
              >
                Compliance Hotline
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <CertificateModal
        record={selectedCertificate}
        onClose={() => setSelectedCertificate(null)}
      />

      <RequestAuthModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onSubmit={handleRequestAuthSubmit}
      />

      <VerifyModal
        isOpen={isVerifyModalOpen}
        onClose={() => setIsVerifyModalOpen(false)}
        authorizations={authorizations}
        onSelectCertificate={(auth) => setSelectedCertificate(auth)}
      />
    </div>
  );
};
