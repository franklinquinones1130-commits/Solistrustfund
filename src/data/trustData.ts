export interface TrustAsset {
  id: string;
  name: string;
  category: 'Intellectual Property' | 'Cloud Infrastructure' | 'Domain & Web' | 'Liquid Reserves' | 'Cryptographic Keys';
  valuation: number;
  status: 'Secured' | 'Active Monitoring' | 'Encrypted & Vaulted';
  description: string;
  ownerNotice: string;
  lastAudited: string;
}

export interface AuthorizationRecord {
  id: string;
  authId: string;
  licensee: string;
  entityType: 'Contractor' | 'Auditor' | 'Platform' | 'Institutional Partner';
  contactEmail: string;
  scope: string[];
  status: 'Approved' | 'Pending Review' | 'Revoked' | 'Expired';
  grantedDate: string;
  expiryDate: string;
  authorizedBy: string;
  purpose: string;
  restrictions: string[];
}

export interface ProtectedCredential {
  id: string;
  assetKey: string;
  service: 'AWS Secrets Manager' | 'GitHub Repositories' | 'DNS & Domain' | 'Cloudflare Vault' | 'API Gateway';
  targetIdentifier: string;
  encryptionProtocol: string;
  accessPolicy: 'Strict Prior Auth' | 'Zero Trust' | 'Read-Only Sealed';
  status: 'Armored' | 'Healthy' | 'Key Rotated';
  lastRotation: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  eventType: 'Authorization Check' | 'Credential Access' | 'Policy Enforcement' | 'Declaration Audit' | 'Certificate Issuance';
  actor: string;
  target: string;
  outcome: 'Granted' | 'Blocked' | 'Logged' | 'Revoked';
  details: string;
}

export const INITIAL_DECLARATION = {
  effectiveDate: "March 15, 2026",
  ownerEntity: "Xandr Solis / Solis Trust Fund (Soltrfd)",
  contactEmail: "admin@xandrsolis.com",
  domains: ["xandrsolis.com", "*.xandrsolis.com"],
  githubOrg: "franklinquinones1130-commits/Solistrustfund",
  fullText: `DECLARATION OF INTELLECTUAL PROPERTY OWNERSHIP & PRIOR AUTHORIZATION NOTICE

EFFECTIVE DATE: March 15, 2026
OWNER / ENTITY: Xandr Solis / Solis Trust Fund (Soltrfd)
CONTACT EMAIL: admin@xandrsolis.com
DOMAIN / ASSETS: xandrsolis.com & Associated Infrastructure

ARTICLE I: DECLARATION OF PROPRIETARY RIGHTS
Ownership of Intellectual Property: All source code, software architecture, algorithms, designs, trade secrets, data models, mobile applications, repositories, credentials, documentation, and underlying assets created, submitted, or configured under or associated with Xandr Solis / Solis Trust Fund (Soltrfd) (including all assets connected to xandrsolis.com and associated GitHub/AWS repositories) remain the exclusive, absolute, and unalienable intellectual property of the Owner.

Reservation of Rights: The Owner retains all right, title, and interest in and to all worldwide patents, copyrights, trademarks, trade secrets, and other intellectual property or proprietary rights. No license, transfer, assignment, or waiver of rights is granted, implied, or created except through an explicit, signed written agreement executed by the Owner.

ARTICLE II: PRIOR AUTHORIZATION REQUIREMENT
Mandatory Authorization: Any third party, platform, developer, integrated system, automated agent, or contractor seeking to access, clone, modify, deploy, commercialize, or integrate any part of the project code or infrastructure must secure explicit prior written authorization from the Owner.

Prohibited Actions Without Prior Authorization:
• Unauthorized copying, mirroring, or distributing of codebases or secrets.
• Unauthorized creation of derivative works or secondary models based on proprietary architectures.
• Unapproved deployment or public launching of any application utilizing these assets.

ARTICLE III: SECURE CREDENTIALS & INFRASTRUCTURE
Scope of Protected Assets: This notice encompasses all configuration parameters, API keys, AWS Secrets Manager credentials, GitHub access tokens, environment variables, and authentication rules established for the system architecture.

Enforcement & Remedies: Any unauthorized use, conversion, or infringement will be subject to immediate technical revocation of access rights and full legal action under applicable intellectual property, copyright, and digital asset protection laws.`
};

export const INITIAL_ASSETS: TrustAsset[] = [
  {
    id: 'asset-1',
    name: 'xandrsolis.com Apex & Wildcard Domains',
    category: 'Domain & Web',
    valuation: 450000,
    status: 'Secured',
    description: 'Primary digital asset namespace, DNS zone, and cryptographic SSL certs for Solis Trust Fund and associated infrastructure.',
    ownerNotice: 'Registered to Xandr Solis Trust Fund with DNSSEC & Registry Lock enabled.',
    lastAudited: '2026-10-01'
  },
  {
    id: 'asset-2',
    name: 'Soltrfd Proprietary Architecture & Core Algorithms',
    category: 'Intellectual Property',
    valuation: 2850000,
    status: 'Encrypted & Vaulted',
    description: 'Algorithmic models, data structures, trade secrets, and software architectures under Article I of the Declaration.',
    ownerNotice: 'Exclusive and unalienable intellectual property of the Owner.',
    lastAudited: '2026-10-04'
  },
  {
    id: 'asset-3',
    name: 'AWS Cloud Infrastructure & Multi-Region VPC',
    category: 'Cloud Infrastructure',
    valuation: 620000,
    status: 'Active Monitoring',
    description: 'AWS us-east-1 and eu-west-1 production workloads, isolated VPC subnets, and AWS Secrets Manager vaults.',
    ownerNotice: 'Subject to Article III strict credential isolation and IAM zero-trust.',
    lastAudited: '2026-10-05'
  },
  {
    id: 'asset-4',
    name: 'GitHub Enterprise Repositories & Automated CI/CD',
    category: 'Intellectual Property',
    valuation: 780000,
    status: 'Secured',
    description: 'Source code repositories including franklinquinones1130-commits/Solistrustfund and linked private code trees.',
    ownerNotice: 'Protected by Article II mandatory Prior Written Authorization before cloning or deployment.',
    lastAudited: '2026-10-02'
  },
  {
    id: 'asset-5',
    name: 'Solis Trust Liquidity & Treasury Reserve',
    category: 'Liquid Reserves',
    valuation: 1420000,
    status: 'Secured',
    description: 'Solis Trust Fund designated capital reserve for infrastructure maintenance, IP defense, and fiduciary distributions.',
    ownerNotice: 'Governed by Solis Trust Deed fiduciary provisions.',
    lastAudited: '2026-09-30'
  },
  {
    id: 'asset-6',
    name: 'Article III Secrets Vault & Master Encryption Keys',
    category: 'Cryptographic Keys',
    valuation: 350000,
    status: 'Encrypted & Vaulted',
    description: 'Hardware Security Module (HSM) master signing keys, AWS KMS envelopes, and automated token revocation hooks.',
    ownerNotice: 'Revocable immediately upon breach or unauthorized access attempts.',
    lastAudited: '2026-10-05'
  }
];

export const INITIAL_AUTHORIZATIONS: AuthorizationRecord[] = [
  {
    id: 'auth-1',
    authId: 'STF-AUTH-2026-8812',
    licensee: 'Meridian Capital Fiduciary Services',
    entityType: 'Institutional Partner',
    contactEmail: 'compliance@meridianfiduciary.com',
    scope: ['Quarterly Asset Verification', 'Read-Only Fiduciary Audit', 'Valuation Reporting'],
    status: 'Approved',
    grantedDate: '2026-01-15',
    expiryDate: '2027-01-15',
    authorizedBy: 'Trustee Board / Xandr Solis',
    purpose: 'Independent fiduciary audit of Solis Trust Fund reserve allocations and compliance.',
    restrictions: ['No source code access', 'No mirror creation', 'Non-disclosure bound']
  },
  {
    id: 'auth-2',
    authId: 'STF-AUTH-2026-9403',
    licensee: 'Aegis Cyber Risk & Audit Labs',
    entityType: 'Auditor',
    contactEmail: 'secops@aegisaudit.io',
    scope: ['Infrastructure Pen-Testing', 'AWS Secrets Security Check', 'DNSSEC Validation'],
    status: 'Approved',
    grantedDate: '2026-08-01',
    expiryDate: '2026-11-01',
    authorizedBy: 'Lead Systems Architect / admin@xandrsolis.com',
    purpose: 'Quarterly compliance and penetration testing against Article III infrastructure.',
    restrictions: ['Designated IP addresses only', 'Zero data retention on external nodes']
  },
  {
    id: 'auth-3',
    authId: 'STF-AUTH-2026-1049',
    licensee: 'Soltrfd Core Engineering Working Group',
    entityType: 'Contractor',
    contactEmail: 'devs@xandrsolis.com',
    scope: ['Repository Read/Write', 'CI/CD Pipeline Access', 'Frontend Portal Development'],
    status: 'Approved',
    grantedDate: '2026-09-10',
    expiryDate: '2027-09-10',
    authorizedBy: 'Trustee Board / Xandr Solis',
    purpose: 'Full-cycle engineering of Solis Trust Fund portal and digital management framework.',
    restrictions: ['Strict 2FA', 'Hardware security token required', 'Subject to Article I-III']
  },
  {
    id: 'auth-4',
    authId: 'STF-AUTH-2025-4420',
    licensee: 'Vortex Neural Analytics Corp',
    entityType: 'Platform',
    contactEmail: 'contact@vortexneural.ai',
    scope: ['Data Mining Attempt', 'Secondary Model Training'],
    status: 'Revoked',
    grantedDate: '2025-11-04',
    expiryDate: '2026-05-04',
    authorizedBy: 'admin@xandrsolis.com',
    purpose: 'Unauthorized attempt to train secondary machine learning model on proprietary algorithms.',
    restrictions: ['Revoked immediately under Article II & Article III breach provisions']
  }
];

export const INITIAL_CREDENTIALS: ProtectedCredential[] = [
  {
    id: 'cred-1',
    assetKey: 'aws/prod/soltrfd-core-secrets',
    service: 'AWS Secrets Manager',
    targetIdentifier: 'arn:aws:secretsmanager:us-east-1:481676:secret:soltrfd/prod',
    encryptionProtocol: 'KMS AES-256-GCM / Customer Managed Key',
    accessPolicy: 'Strict Prior Auth',
    status: 'Armored',
    lastRotation: '2026-09-28'
  },
  {
    id: 'cred-2',
    assetKey: 'github/org/solistrustfund-access-tokens',
    service: 'GitHub Repositories',
    targetIdentifier: 'franklinquinones1130-commits/Solistrustfund',
    encryptionProtocol: 'Fine-grained Personal Access Token with IP allowlist',
    accessPolicy: 'Zero Trust',
    status: 'Healthy',
    lastRotation: '2026-10-02'
  },
  {
    id: 'cred-3',
    assetKey: 'dns/xandrsolis.com/nameservers-and-records',
    service: 'DNS & Domain',
    targetIdentifier: 'xandrsolis.com (Cloudflare Enterprise Shield)',
    encryptionProtocol: 'DNSSEC Algorithm 13 + TLS 1.3 Strict Mode',
    accessPolicy: 'Strict Prior Auth',
    status: 'Armored',
    lastRotation: '2026-08-14'
  },
  {
    id: 'cred-4',
    assetKey: 'vault/fiduciary/master-signing-subkeys',
    service: 'Cloudflare Vault',
    targetIdentifier: 'vault.xandrsolis.com/fiduciary/ledger',
    encryptionProtocol: 'Curve25519 EdDSA Multi-Sig (2-of-3 threshold)',
    accessPolicy: 'Read-Only Sealed',
    status: 'Key Rotated',
    lastRotation: '2026-10-05'
  }
];

export const INITIAL_AUDIT_LOGS: AuditEvent[] = [
  {
    id: 'log-1',
    timestamp: '2026-10-05 21:40:12',
    eventType: 'Policy Enforcement',
    actor: 'Cloudflare Edge WAF',
    target: 'xandrsolis.com/api/*',
    outcome: 'Blocked',
    details: 'Blocked unauthorized automated crawler attempting unscoped scraping of proprietary architecture.'
  },
  {
    id: 'log-2',
    timestamp: '2026-10-05 18:22:45',
    eventType: 'Authorization Check',
    actor: 'STF-AUTH-2026-9403 (Aegis Cyber Risk)',
    target: 'AWS Secrets Manager [soltrfd/prod]',
    outcome: 'Granted',
    details: 'Read-only credential checksum verification validated under active authorization permit.'
  },
  {
    id: 'log-3',
    timestamp: '2026-10-04 14:15:30',
    eventType: 'Declaration Audit',
    actor: 'Trustee Registrar',
    target: 'Declaration of Intellectual Property Ownership',
    outcome: 'Logged',
    details: 'Declaration document checksum SHA256 verified against GitHub commit origin.'
  },
  {
    id: 'log-4',
    timestamp: '2026-10-03 09:34:11',
    eventType: 'Credential Access',
    actor: 'STF-AUTH-2026-1049 (Core Engineering)',
    target: 'franklinquinones1130-commits/Solistrustfund',
    outcome: 'Granted',
    details: 'Authorized push and build pipeline triggered on main branch.'
  },
  {
    id: 'log-5',
    timestamp: '2026-09-30 16:50:00',
    eventType: 'Certificate Issuance',
    actor: 'Trustee Board',
    target: 'STF-AUTH-2026-8812',
    outcome: 'Logged',
    details: 'Fiduciary audit authorization certificate stamped and issued with 1-year validity.'
  }
];
