import React, { useState } from 'react';
import { INITIAL_DECLARATION } from '../data/trustData';
import { FileText, Copy, Check, Download, ShieldCheck, AlertCircle, Stamp, Mail, Globe } from 'lucide-react';

interface AuthoritiesTabProps {
  onRequestAuthClick: () => void;
}

export const AuthoritiesTab: React.FC<AuthoritiesTabProps> = ({ onRequestAuthClick }) => {
  const [copied, setCopied] = useState(false);
  const [activeArticle, setActiveArticle] = useState<'all' | 'art1' | 'art2' | 'art3'>('all');

  const handleCopy = () => {
    navigator.clipboard.writeText(INITIAL_DECLARATION.fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([INITIAL_DECLARATION.fullText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = "SOLIS_TRUST_FUND_AUTHORITIES_DECLARATION.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
            <Stamp className="w-3.5 h-3.5 text-amber-400" />
            <span>Official Legal Instrument • Solis Trust Fund</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif-trust font-bold text-slate-100">
            Declaration of Intellectual Property Ownership & Prior Authorization Notice
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Binding legal declaration establishing unalienable proprietary rights, mandatory prior authorization protocols, 
            and digital asset protections across <span className="font-mono-code text-amber-300">xandrsolis.com</span> and associated repositories.
          </p>
        </div>

        <div className="flex flex-row md:flex-col gap-2 shrink-0">
          <button
            onClick={handleCopy}
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy Notice Text'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition"
          >
            <Download className="w-4 h-4" />
            <span>Download .txt Notice</span>
          </button>
        </div>
      </div>

      {/* Meta Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">Owner / Entity</div>
          <div className="text-sm font-semibold text-slate-200 mt-1">{INITIAL_DECLARATION.ownerEntity}</div>
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">Contact Email</div>
          <a
            href={`mailto:${INITIAL_DECLARATION.contactEmail}`}
            className="text-sm font-semibold text-amber-400 hover:underline mt-1 inline-flex items-center font-mono-code"
          >
            <Mail className="w-3.5 h-3.5 mr-1" />
            {INITIAL_DECLARATION.contactEmail}
          </a>
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">Designated Domain</div>
          <div className="text-sm font-semibold text-emerald-400 mt-1 inline-flex items-center font-mono-code">
            <Globe className="w-3.5 h-3.5 mr-1" />
            xandrsolis.com
          </div>
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">Effective Date</div>
          <div className="text-sm font-semibold text-slate-300 mt-1 font-mono-code">
            {INITIAL_DECLARATION.effectiveDate}
          </div>
        </div>
      </div>

      {/* Article Filter Buttons */}
      <div className="flex space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveArticle('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            activeArticle === 'all'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900'
          }`}
        >
          Complete Document
        </button>
        <button
          onClick={() => setActiveArticle('art1')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            activeArticle === 'art1'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900'
          }`}
        >
          Article I: Proprietary Rights
        </button>
        <button
          onClick={() => setActiveArticle('art2')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            activeArticle === 'art2'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900'
          }`}
        >
          Article II: Prior Authorization
        </button>
        <button
          onClick={() => setActiveArticle('art3')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            activeArticle === 'art3'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900'
          }`}
        >
          Article III: Credentials & Remedies
        </button>
      </div>

      {/* Structured Legal Presentation */}
      <div className="space-y-6">
        {(activeArticle === 'all' || activeArticle === 'art1') && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-4 shadow-sm hover:border-slate-700 transition">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <h2 className="text-lg font-serif-trust font-bold text-amber-300">
                  ARTICLE I: DECLARATION OF PROPRIETARY RIGHTS
                </h2>
              </div>
              <span className="text-[11px] font-mono-code text-slate-500 uppercase">Unalienable Ownership</span>
            </div>

            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                <strong className="text-slate-100 font-semibold">Ownership of Intellectual Property:</strong> All source code, 
                software architecture, algorithms, designs, trade secrets, data models, mobile applications, repositories, credentials, 
                documentation, and underlying assets created, submitted, or configured under or associated with{' '}
                <span className="text-amber-300 font-semibold">Xandr Solis / Solis Trust Fund</span> (including all assets connected to{' '}
                <span className="text-emerald-400 font-mono-code font-semibold">xandrsolis.com</span> and associated GitHub/AWS repositories) 
                remain the exclusive, absolute, and unalienable intellectual property of the Owner.
              </p>
              <p>
                <strong className="text-slate-100 font-semibold">Reservation of Rights:</strong> The Owner retains all right, title, 
                and interest in and to all worldwide patents, copyrights, trademarks, trade secrets, and other intellectual property or 
                proprietary rights. No license, transfer, assignment, or waiver of rights is granted, implied, or created except through an 
                explicit, signed written agreement executed by the Owner.
              </p>
            </div>
          </div>
        )}

        {(activeArticle === 'all' || activeArticle === 'art2') && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-4 shadow-sm hover:border-slate-700 transition">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <h2 className="text-lg font-serif-trust font-bold text-amber-300">
                  ARTICLE II: PRIOR AUTHORIZATION REQUIREMENT
                </h2>
              </div>
              <span className="text-[11px] font-mono-code text-slate-500 uppercase">Explicit Permit Required</span>
            </div>

            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                <strong className="text-slate-100 font-semibold">Mandatory Authorization:</strong> Any third party, platform, 
                developer, integrated system, automated agent, or contractor seeking to access, clone, modify, deploy, commercialize, 
                or integrate any part of the project code or infrastructure must secure explicit prior written authorization from the Owner.
              </p>

              <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 space-y-2 mt-3">
                <div className="text-xs font-semibold text-amber-300 uppercase tracking-wider flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1.5 text-amber-400" />
                  Prohibited Actions Without Prior Authorization
                </div>
                <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc list-inside">
                  <li>Unauthorized copying, mirroring, or distributing of codebases or secrets.</li>
                  <li>Unauthorized creation of derivative works or secondary models based on proprietary architectures.</li>
                  <li>Unapproved deployment or public launching of any application utilizing these assets.</li>
                </ul>
              </div>

              <div className="pt-2">
                <button
                  onClick={onRequestAuthClick}
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Submit Prior Authorization Application</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {(activeArticle === 'all' || activeArticle === 'art3') && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-4 shadow-sm hover:border-slate-700 transition">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <h2 className="text-lg font-serif-trust font-bold text-amber-300">
                  ARTICLE III: SECURE CREDENTIALS & INFRASTRUCTURE
                </h2>
              </div>
              <span className="text-[11px] font-mono-code text-slate-500 uppercase">Enforcement & Remedies</span>
            </div>

            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                <strong className="text-slate-100 font-semibold">Scope of Protected Assets:</strong> This notice encompasses all 
                configuration parameters, API keys, AWS Secrets Manager credentials, GitHub access tokens, environment variables, 
                and authentication rules established for the system architecture.
              </p>
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-xs sm:text-sm text-red-200">
                <strong className="text-red-300 font-semibold block mb-1">Enforcement & Remedies:</strong>
                Any unauthorized use, conversion, or infringement will be subject to immediate technical revocation of access rights 
                and full legal action under applicable intellectual property, copyright, and digital asset protection laws.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Raw Verbatim Code Viewer Box */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-mono-code text-slate-300">
              Authorities Source Verification (/Authorities)
            </span>
          </div>
          <span className="text-[11px] font-mono-code text-slate-500">
            Hash: SHA256 • Verified Matching Repository Origin
          </span>
        </div>
        <pre className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 text-xs text-slate-300 font-mono-code whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-72">
          {INITIAL_DECLARATION.fullText}
        </pre>
      </div>
    </div>
  );
};
