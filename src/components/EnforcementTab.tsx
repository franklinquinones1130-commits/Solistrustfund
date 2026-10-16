import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, Send, FileWarning, CheckCircle, Mail, Copy } from 'lucide-react';

export const EnforcementTab: React.FC = () => {
  const [reportTarget, setReportTarget] = useState('');
  const [reportType, setReportType] = useState('Unauthorized Mirroring / Repository Fork');
  const [infringementUrl, setInfringementUrl] = useState('');
  const [evidenceDetails, setEvidenceDetails] = useState('');
  const [generatedNotice, setGeneratedNotice] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const handleGenerateNotice = (e: React.FormEvent) => {
    e.preventDefault();
    const noticeText = `FORMAL NOTICE OF INTELLECTUAL PROPERTY INFRINGEMENT & DEMAND FOR IMMEDIATE CESSATION

DATE: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
TO: ${reportTarget || 'Infringing Party / Entity'}
REGARDING: Unauthorized Use of Solis Trust Fund Proprietary Assets

Pursuant to the DECLARATION OF INTELLECTUAL PROPERTY OWNERSHIP & PRIOR AUTHORIZATION NOTICE governing all digital assets, architectures, and repositories associated with Xandr Solis / Solis Trust Fund (including xandrsolis.com & franklinquinones1130-commits/Solistrustfund):

1. DEMAND FOR REMOVAL:
You are hereby notified that the following unauthorized deployment, mirror, or derivative asset constitutes a willful violation of Article I and Article II of the Declaration:
- Target URL/Location: ${infringementUrl || 'Unspecified location'}
- Violation Class: ${reportType}
- Specific Evidence: ${evidenceDetails || 'Unauthorized duplication of proprietary architectures and credentials.'}

2. ARTICLE III ENFORCEMENT & REMEDIES:
Notice is given that any unauthorized use, conversion, or infringement is subject to immediate technical revocation of access rights and full legal action under applicable intellectual property, copyright, and digital asset protection laws.

You are demanded to immediately CEASE AND DESIST all further distribution, mirroring, or utilization of these assets and confirm deletion within forty-eight (48) hours of receipt.

Direct all compliance correspondence to:
Xandr Solis / Solis Trust Fund
Email: admin@xandrsolis.com
Domain: xandrsolis.com`;

    setGeneratedNotice(noticeText);
  };

  const handleCopyNotice = () => {
    if (generatedNotice) {
      navigator.clipboard.writeText(generatedNotice);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-3">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/30 text-xs font-mono-code">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Statutory IP Defense Console</span>
        </div>
        <h2 className="text-2xl font-serif-trust font-bold text-slate-100">
          Enforcement, Remedies & Infringement Intake
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          Under Article III of the Solis Trust Fund Declaration, unauthorized copying, derivative model training, 
          or credential theft is met with immediate access revocation and aggressive legal remedies. 
          Use this console to draft formal Cease & Desist demands and file violation reports.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Infringement Intake Form */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <h3 className="font-serif-trust font-bold text-slate-200 text-base flex items-center space-x-2">
              <FileWarning className="w-4 h-4 text-amber-400" />
              <span>Generate Formal Cease & Desist Notice</span>
            </h3>
            <span className="text-[11px] font-mono-code text-slate-500">Legal Dispatchee</span>
          </div>

          <form onSubmit={handleGenerateNotice} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Infringing Party / Entity Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Acme AI Labs / Unaffiliated Developer"
                value={reportTarget}
                onChange={(e) => setReportTarget(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Violation Class</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
              >
                <option value="Unauthorized Mirroring / Repository Fork">Unauthorized Mirroring / Repository Fork</option>
                <option value="Secondary AI Model Training Without Permit">Secondary AI Model Training Without Permit</option>
                <option value="Unapproved Commercial Deployment">Unapproved Commercial Deployment</option>
                <option value="Credential Conversion / AWS Key Extraction">Credential Conversion / AWS Key Extraction</option>
                <option value="Domain / Trademark Cybersquatting">Domain / Trademark Cybersquatting</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Infringing URL or Repository Location</label>
              <input
                type="text"
                required
                placeholder="e.g. https://github.com/bad-actor/cloned-soltrfd"
                value={infringementUrl}
                onChange={(e) => setInfringementUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-xs font-mono-code focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Factual Evidence & Violation Details</label>
              <textarea
                rows={3}
                required
                placeholder="Describe how the assets were reproduced or accessed without prior written authorization..."
                value={evidenceDetails}
                onChange={(e) => setEvidenceDetails(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition text-xs flex items-center justify-center space-x-2 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Compile Formal Notice</span>
            </button>
          </form>
        </div>

        {/* Output Console / Notice Viewer */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
              <h3 className="font-serif-trust font-bold text-slate-200 text-base">
                Notice Document Preview
              </h3>
              {generatedNotice && (
                <button
                  onClick={handleCopyNotice}
                  className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs border border-slate-700 transition"
                >
                  {copiedNotice ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedNotice ? 'Copied' : 'Copy Notice'}</span>
                </button>
              )}
            </div>

            <div className="mt-4">
              {generatedNotice ? (
                <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-300 font-mono-code whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                  {generatedNotice}
                </pre>
              ) : (
                <div className="p-12 text-center text-slate-500 bg-slate-950/40 rounded-xl border border-dashed border-slate-800">
                  <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                  <p className="text-xs">Fill out the violation intake form to generate an enforceable Cease & Desist instrument.</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 text-xs space-y-2">
            <div className="text-[10px] uppercase font-mono-code text-slate-500">Direct Compliance Dispatch</div>
            <div className="flex items-center space-x-2 text-slate-300">
              <Mail className="w-4 h-4 text-amber-400" />
              <span>Email directly to:</span>
              <a href="mailto:admin@xandrsolis.com" className="font-mono-code text-amber-300 font-semibold hover:underline">
                admin@xandrsolis.com
              </a>
            </div>
            <div className="text-[11px] text-slate-400">
              All communications sent are time-stamped and registered with the Solis Trust Fund Fiduciary ledger.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
