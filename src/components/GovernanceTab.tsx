import React from 'react';
import { Users, Landmark, Scale, CheckCircle2, Lock } from 'lucide-react';

export const GovernanceTab: React.FC = () => {
  const trustees = [
    {
      role: 'Trust Settlor & Primary Trustee',
      name: 'Xandr Solis',
      contact: 'admin@xandrsolis.com',
      powers: 'Absolute reservation of rights, sole authorization authority for Article I & II waivers.',
      status: 'Active Fiduciary',
      assigned: 'Trust Inception'
    },
    {
      role: 'Institutional Co-Fiduciary',
      name: 'Meridian Fiduciary Advisory Ltd',
      contact: 'compliance@meridianfiduciary.com',
      powers: 'Statutory compliance audit, treasury reporting, annual asset valuation certification.',
      status: 'Active Fiduciary',
      assigned: '2026-01-15'
    },
    {
      role: 'Cryptographic Security Custodian',
      name: 'Aegis Cyber Risk & Key Vault',
      contact: 'secops@aegisaudit.io',
      powers: 'Multi-sig custodial signer for HSM master keys, emergency revocation enforcement.',
      status: 'Active Fiduciary',
      assigned: '2026-08-01'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-3">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-mono-code">
          <Landmark className="w-3.5 h-3.5" />
          <span>Fiduciary Governance Framework</span>
        </div>
        <h2 className="text-2xl font-serif-trust font-bold text-slate-100">
          Solis Trust Fund (Soltrfd) Deed & Fiduciaries
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          The Solis Trust Fund is established to preserve, manage, and defend all digital, intellectual property, 
          and computational assets originating under Xandr Solis. Fiduciary duties mandate rigorous adherence to 
          Prior Authorization safeguards and digital asset immutability.
        </p>
      </div>

      {/* Trustees Grid */}
      <div className="space-y-4">
        <h3 className="text-base font-serif-trust font-bold text-slate-200 flex items-center space-x-2">
          <Users className="w-4 h-4 text-amber-400" />
          <span>Designated Trustees & Fiduciary Officers</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {trustees.map((t, idx) => (
            <div
              key={idx}
              className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono-code uppercase tracking-wider text-amber-400/90 font-semibold">
                    {t.role}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono-code">
                    {t.status}
                  </span>
                </div>
                <h4 className="font-semibold text-slate-100 text-base">{t.name}</h4>
                <div className="font-mono-code text-xs text-amber-300/80">{t.contact}</div>
                <p className="text-xs text-slate-400 leading-relaxed pt-1">
                  {t.powers}
                </p>
              </div>

              <div className="border-t border-slate-800/80 pt-3 text-[11px] font-mono-code text-slate-500 flex items-center justify-between">
                <span>Appointment:</span>
                <span className="text-slate-300">{t.assigned}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trust Mandate & Distribution Rules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
          <h4 className="font-serif-trust font-semibold text-slate-100 text-sm flex items-center space-x-2">
            <Scale className="w-4 h-4 text-amber-400" />
            <span>Core Trust Covenants</span>
          </h4>
          <ul className="text-xs text-slate-300 space-y-2.5">
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Inalienable Ownership:</strong> No trust property, software repository, or cryptographic key may be transferred without unanimous written board assent.</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Prior Written Permit:</strong> Automatic licensing under open source or public domain is strictly superseded by the Prior Authorization notice in the Authorities instrument.</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Defensive Treasury:</strong> 25% of liquid trust yield is earmarked for immediate intellectual property defense and enforcement proceedings.</span>
            </li>
          </ul>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
          <h4 className="font-serif-trust font-semibold text-slate-100 text-sm flex items-center space-x-2">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Succession & Emergency Lockup Protocol</span>
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            In the event of an existential security threat, unauthorized hostile takeover attempt, or judicial emergency:
          </p>
          <div className="bg-slate-950/80 rounded-lg p-3 text-xs font-mono-code text-slate-400 border border-slate-800 space-y-1">
            <div className="text-amber-300 font-semibold">• Protocol 0: Automatic API key invalidation</div>
            <div>• Protocol 1: GitHub repository freeze & archive flag</div>
            <div>• Protocol 2: DNS redirection to protected legal declaration vault</div>
            <div>• Protocol 3: 2-of-3 Hardware Security Module key quorum required for unlock</div>
          </div>
        </div>
      </div>
    </div>
  );
};
