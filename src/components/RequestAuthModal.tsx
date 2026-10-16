import React, { useState } from 'react';
import { AuthorizationRecord } from '../data/trustData';
import { ShieldCheck, Award, X, CheckSquare, Square } from 'lucide-react';

interface RequestAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (record: AuthorizationRecord) => void;
}

export const RequestAuthModal: React.FC<RequestAuthModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [licensee, setLicensee] = useState('');
  const [entityType, setEntityType] = useState<AuthorizationRecord['entityType']>('Contractor');
  const [contactEmail, setContactEmail] = useState('');
  const [purpose, setPurpose] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>([
    'Repository Read/Write'
  ]);
  const [agreedToNotice, setAgreedToNotice] = useState(false);

  if (!isOpen) return null;

  const availableScopes = [
    'Repository Read/Write',
    'CI/CD Pipeline Access',
    'AWS Secrets Verification',
    'Domain DNS Record Review',
    'Fiduciary Asset Audit',
    'Secondary Model Integration'
  ];

  const toggleScope = (scope: string) => {
    if (selectedScopes.includes(scope)) {
      setSelectedScopes(selectedScopes.filter(s => s !== scope));
    } else {
      setSelectedScopes([...selectedScopes, scope]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!licensee.trim() || !contactEmail.trim() || !purpose.trim() || !agreedToNotice) return;

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const today = new Date();
    const expiry = new Date();
    expiry.setFullYear(today.getFullYear() + 1);

    const newRecord: AuthorizationRecord = {
      id: `auth-${Date.now()}`,
      authId: `STF-AUTH-${today.getFullYear()}-${randomSuffix}`,
      licensee,
      entityType,
      contactEmail,
      scope: selectedScopes.length > 0 ? selectedScopes : ['General Inquiries'],
      status: 'Approved', // Auto-approved upon formal declaration acceptance in prototype portal
      grantedDate: today.toISOString().split('T')[0],
      expiryDate: expiry.toISOString().split('T')[0],
      authorizedBy: 'Trustee Board / Xandr Solis',
      purpose,
      restrictions: [
        'Strictly non-transferable',
        'Subject to Article I-III unalienable reservation',
        'Instant revocation upon violation'
      ]
    };

    onSubmit(newRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-xl p-6 sm:p-8 space-y-5 shadow-2xl relative my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-trust font-bold text-slate-100 text-lg">
                Prior Written Authorization Application
              </h3>
              <p className="text-xs text-slate-400 font-mono-code">
                Statutory filing pursuant to Article II
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-medium mb-1">Applicant Entity / Individual Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Apex Engineering Syndicate or John Doe"
              value={licensee}
              onChange={(e) => setLicensee(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Entity Classification</label>
              <select
                value={entityType}
                onChange={(e) => setEntityType(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
              >
                <option value="Contractor">Contractor</option>
                <option value="Auditor">Auditor</option>
                <option value="Platform">Platform</option>
                <option value="Institutional Partner">Institutional Partner</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Official Contact Email</label>
              <input
                type="email"
                required
                placeholder="contact@entity.com"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-400 font-mono-code"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Permitted Mission & Scope Purpose</label>
            <textarea
              rows={2}
              required
              placeholder="Explain the specific technical or business reason requiring access to Solis Trust assets..."
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1.5">Requested Asset Access Scopes</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {availableScopes.map((scope) => {
                const isSelected = selectedScopes.includes(scope);
                return (
                  <button
                    type="button"
                    key={scope}
                    onClick={() => toggleScope(scope)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg border text-left transition ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {isSelected ? <CheckSquare className="w-3.5 h-3.5 text-amber-400" /> : <Square className="w-3.5 h-3.5 text-slate-600" />}
                    <span className="text-[11px] font-mono-code">{scope}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Legal Acknowledgement Checkbox */}
          <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
            <label className="flex items-start space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToNotice}
                onChange={(e) => setAgreedToNotice(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 text-amber-500 focus:ring-0"
              />
              <span className="text-[11px] text-slate-300 leading-relaxed">
                I hereby acknowledge and agree to the <strong>Declaration of Intellectual Property Ownership & Prior Authorization Notice</strong>. 
                I understand all rights in <code className="text-amber-400">xandrsolis.com</code>, code repositories, and architectures are strictly retained by Xandr Solis / Solis Trust Fund.
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!agreedToNotice}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
                agreedToNotice
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md shadow-amber-500/10'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Issue Prior Authorization Permit</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
