import React from 'react';
import { AuthorizationRecord } from '../data/trustData';
import { Shield, Award, CheckCircle, Printer, X, Download } from 'lucide-react';

interface CertificateModalProps {
  record: AuthorizationRecord | null;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({ record, onClose }) => {
  if (!record) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadText = () => {
    const certText = `=============================================================================
              SOLIS TRUST FUND (SOLTRFD) — OFFICIAL CERTIFICATE
                   PRIOR WRITTEN AUTHORIZATION (ARTICLE II)
=============================================================================
AUTHORIZATION ID   : ${record.authId}
STATUS             : ${record.status.toUpperCase()}
LICENSEE ENTITY    : ${record.licensee}
ENTITY TYPE        : ${record.entityType}
AUTHORIZED CONTACT : ${record.contactEmail}
EFFECTIVE DATES    : ${record.grantedDate} to ${record.expiryDate}
AUTHORIZED BY      : ${record.authorizedBy}
PERMITTED PURPOSE  : ${record.purpose}

AUTHORIZED SCOPE:
${record.scope.map(s => ` - ${s}`).join('\n')}

RESTRICTIONS & COVENANTS:
${record.restrictions.map(r => ` - ${r}`).join('\n')}

LEGAL DECLARATION NOTICE:
Issued pursuant to Article II of the Declaration of Intellectual Property
Ownership & Prior Authorization Notice. All proprietary rights in source code,
infrastructure, and assets connected to xandrsolis.com remain with the Owner.
=============================================================================`;

    const blob = new Blob([certText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.authId}_CERTIFICATE.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative my-8">
        
        {/* Top Control Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-slate-800">
          <div className="flex items-center space-x-2 text-xs font-mono-code text-slate-400">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Fiduciary Authorization Certificate Viewer</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownloadText}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition text-xs flex items-center space-x-1"
              title="Download text certificate"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              onClick={handlePrint}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition text-xs flex items-center space-x-1"
              title="Print Certificate"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Certificate Body (Ornate & Official Design) */}
        <div className="p-8 sm:p-10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-8 border-slate-800/60 m-4 rounded-2xl relative">
          
          {/* Watermark Crest Background */}
          <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
            <Shield className="w-96 h-96 text-amber-400" />
          </div>

          <div className="relative z-10 text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 mx-auto shadow-lg shadow-amber-950/50">
              <Shield className="w-8 h-8 text-amber-400" />
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-widest text-amber-400 font-mono-code font-bold">
                SOLIS TRUST FUND • SOLTRFD
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif-trust font-bold text-slate-100 tracking-wide mt-1">
                Certificate of Prior Written Authorization
              </h2>
              <div className="text-xs text-slate-400 mt-1 font-mono-code">
                Issued pursuant to Article II of the Declaration of Intellectual Property Ownership
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent my-4"></div>

            {/* Certificate Details */}
            <div className="text-left space-y-4 text-xs">
              <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-mono-code text-slate-500 block">Certificate Identifier</span>
                  <span className="font-mono-code font-bold text-base text-amber-400 tracking-wider">
                    {record.authId}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] uppercase font-mono-code text-slate-500">Status:</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono-code bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {record.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono-code text-slate-500 block">Authorized Licensee</span>
                  <span className="text-sm font-semibold text-slate-100">{record.licensee}</span>
                  <span className="text-slate-400 block font-mono-code text-[11px]">{record.contactEmail}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono-code text-slate-500 block">Permit Term</span>
                  <span className="font-mono-code text-slate-200">
                    {record.grantedDate} — {record.expiryDate}
                  </span>
                  <span className="text-[11px] text-slate-400 block">
                    Authorizing Officer: <strong className="text-slate-300">{record.authorizedBy}</strong>
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono-code text-slate-500 block mb-1">Approved Purpose & Mission</span>
                <p className="text-slate-300 leading-relaxed bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/60">
                  {record.purpose}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono-code text-slate-500 block mb-1">Permitted Scope Items</span>
                <div className="flex flex-wrap gap-1.5">
                  {record.scope.map((s, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded bg-slate-800 text-amber-300 font-mono-code text-[11px] border border-slate-700">
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono-code text-slate-500 block mb-1">Mandatory Restrictions</span>
                <div className="flex flex-wrap gap-1.5">
                  {record.restrictions.map((r, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-slate-950 text-slate-400 font-mono-code text-[10px] border border-slate-800">
                      • {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent my-6"></div>

            {/* Seal & Signatures */}
            <div className="flex items-center justify-between pt-2 px-2 text-left">
              <div className="space-y-1">
                <div className="w-32 h-8 border-b border-dashed border-slate-700 flex items-end">
                  <span className="font-serif-trust italic text-amber-400 text-sm">Xandr Solis</span>
                </div>
                <div className="text-[10px] font-mono-code text-slate-500 uppercase">Trust Settlor & Trustee</div>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full border-2 border-amber-500/40 bg-amber-500/10 flex items-center justify-center text-[9px] font-mono-code text-amber-400 text-center font-bold tracking-tighter uppercase p-1">
                  SEAL OF SOLIS TRUST
                </div>
              </div>

              <div className="space-y-1 text-right">
                <div className="w-32 h-8 border-b border-dashed border-slate-700 flex items-end justify-end">
                  <span className="font-serif-trust italic text-slate-300 text-xs">Fiduciary Seal</span>
                </div>
                <div className="text-[10px] font-mono-code text-slate-500 uppercase">Cryptographic Notary</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
