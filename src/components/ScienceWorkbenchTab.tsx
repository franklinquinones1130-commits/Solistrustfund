import React, { useEffect, useState } from "react";
import {
  Dna,
  ExternalLink,
  Search,
  Database,
  FileCode2,
  ShieldCheck,
  AlertCircle,
  Layers,
  Activity,
  Sparkles,
} from "lucide-react";

interface TargetPreset {
  gene: string;
  accession: string;
  pdbId: string;
  label: string;
  therapeuticArea: string;
}

const TARGET_PRESETS: TargetPreset[] = [
  {
    gene: "TP53",
    accession: "P04637",
    pdbId: "1TUP",
    label: "TP53 (P04637)",
    therapeuticArea: "Oncology / Genome Guardian",
  },
  {
    gene: "EGFR",
    accession: "P00533",
    pdbId: "1M17",
    label: "EGFR (P00533)",
    therapeuticArea: "Receptor Tyrosine Kinase",
  },
  {
    gene: "BRCA1",
    accession: "P38398",
    pdbId: "1JM7",
    label: "BRCA1 (P38398)",
    therapeuticArea: "Homologous Recombination Repair",
  },
  {
    gene: "PCSK9",
    accession: "Q8NBP7",
    pdbId: "2P4E",
    label: "PCSK9 (Q8NBP7)",
    therapeuticArea: "Cardiovascular / LDL Receptor Regulation",
  },
  {
    gene: "ABL1",
    accession: "P00520",
    pdbId: "2HYY",
    label: "ABL1 (P00520)",
    therapeuticArea: "Kinase Inhibitor Target (Imatinib)",
  },
];

interface AlphaFoldEntry {
  entryId: string;
  gene?: string;
  uniprotAccession: string;
  uniprotId: string;
  uniprotDescription: string;
  organismScientificName: string;
  uniprotStart: number;
  uniprotEnd: number;
  uniprotSequence?: string;
  cifUrl: string;
  bcifUrl?: string;
  pdbUrl: string;
  paeImageUrl?: string;
  paeDocUrl?: string;
}

interface UniProtFeature {
  type: string;
  description: string;
  start: number;
  end: number;
}

interface ClinVarRecord {
  uid: string;
  title: string;
  clinicalSignificance: string;
  reviewStatus: string;
  traitNames: string[];
  accession: string;
}

export const ScienceWorkbenchTab: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState<TargetPreset>(
    TARGET_PRESETS[0]
  );
  const [customAccession, setCustomAccession] = useState("P04637");
  const [customPdb, setCustomPdb] = useState("1TUP");
  const [customGene, setCustomGene] = useState("TP53");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [afData, setAfData] = useState<AlphaFoldEntry | null>(null);
  const [uniprotFeatures, setUniprotFeatures] = useState<UniProtFeature[]>([]);
  const [uniprotFunction, setUniprotFunction] = useState<string>("");
  const [sequenceLength, setSequenceLength] = useState<number>(393);
  const [pdbInfo, setPdbInfo] = useState<{
    id: string;
    title: string;
    method: string;
    resolution: string;
    atomCount: number;
  } | null>(null);
  const [clinvarList, setClinvarList] = useState<ClinVarRecord[]>([]);
  const [highlightedSpan, setHighlightedSpan] = useState<{
    label: string;
    start: number;
    end: number;
  } | null>(null);

  const loadBiomolecularData = async (
    accession: string,
    pdbId: string,
    gene: string
  ) => {
    setLoading(true);
    setError(null);
    setHighlightedSpan(null);

    try {
      const [afRes, upRes, pdbRes, cvRes] = await Promise.allSettled([
        fetch(`/api/science/alphafold/${encodeURIComponent(accession)}`),
        fetch(`/api/science/uniprot/${encodeURIComponent(accession)}`),
        fetch(`/api/science/pdb/${encodeURIComponent(pdbId)}`),
        fetch(`/api/science/clinvar?gene=${encodeURIComponent(gene)}`),
      ]);

      // 1. AlphaFold DB
      if (afRes.status === "fulfilled" && afRes.value.ok) {
        const afJson = await afRes.value.json();
        if (Array.isArray(afJson) && afJson.length > 0) {
          setAfData(afJson[0]);
        } else {
          setAfData(null);
        }
      }

      // 2. UniProtKB
      if (upRes.status === "fulfilled" && upRes.value.ok) {
        const upJson = await upRes.value.json();
        const seqLen = upJson?.sequence?.length || 393;
        setSequenceLength(seqLen);

        const fnComment = (upJson?.comments || []).find(
          (c: any) => c.commentType === "FUNCTION"
        );
        const fnText = fnComment?.texts?.[0]?.value || "";
        setUniprotFunction(fnText);

        const rawFeatures: any[] = upJson?.features || [];
        const parsedFeatures: UniProtFeature[] = rawFeatures
          .filter((f) =>
            [
              "Domain",
              "Active site",
              "Binding site",
              "Region",
              "DNA binding",
              "Zinc finger",
            ].includes(f.type)
          )
          .slice(0, 10)
          .map((f) => ({
            type: f.type,
            description: f.description || f.type,
            start: f.location?.start?.value || 1,
            end: f.location?.end?.value || seqLen,
          }));
        setUniprotFeatures(parsedFeatures);
        if (parsedFeatures.length > 0) {
          setHighlightedSpan({
            label: `${parsedFeatures[0].type}: ${parsedFeatures[0].description}`,
            start: parsedFeatures[0].start,
            end: parsedFeatures[0].end,
          });
        }
      }

      // 3. RCSB PDB
      if (pdbRes.status === "fulfilled" && pdbRes.value.ok) {
        const pdbJson = await pdbRes.value.json();
        const resVal = pdbJson?.rcsb_entry_info?.resolution_combined?.[0];
        setPdbInfo({
          id: pdbJson?.rcsb_id || pdbId.toUpperCase(),
          title: pdbJson?.struct?.title || "Experimental Structure",
          method:
            pdbJson?.rcsb_entry_info?.experimental_method?.join(", ") ||
            "X-RAY DIFFRACTION",
          resolution: resVal ? `${Number(resVal).toFixed(2)} Å` : "N/A",
          atomCount: pdbJson?.rcsb_entry_info?.deposited_atom_count || 0,
        });
      }

      // 4. ClinVar
      if (cvRes.status === "fulfilled" && cvRes.value.ok) {
        const cvJson = await cvRes.value.json();
        setClinvarList(cvJson?.variants || []);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error fetching bioscience datasets"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBiomolecularData(
      selectedPreset.accession,
      selectedPreset.pdbId,
      selectedPreset.gene
    );
  }, []);

  const handleSelectPreset = (preset: TargetPreset) => {
    setSelectedPreset(preset);
    setCustomAccession(preset.accession);
    setCustomPdb(preset.pdbId);
    setCustomGene(preset.gene);
    loadBiomolecularData(preset.accession, preset.pdbId, preset.gene);
  };

  const handleCustomSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAccession.trim()) return;
    loadBiomolecularData(
      customAccession.trim().toUpperCase(),
      customPdb.trim().toUpperCase() || "1TUP",
      customGene.trim().toUpperCase() || "TP53"
    );
  };

  const alphaGenomeUrl = (() => {
    const params = new URLSearchParams({ q: customGene || "TP53" });
    return `https://deepmind.google.com/science/alphagenome/atlas?${params.toString()}`;
  })();

  return (
    <div className="space-y-6">
      {/* Publication-Grade Header & Provenance Banner */}
      <div className="rounded-2xl bg-[#F8FAFC] text-slate-900 border border-[#E2E8F0] p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded bg-[#1A73E8]/10 text-[#1A73E8] border border-[#1A73E8]/25 text-xs font-mono-code font-semibold">
              <Dna className="w-3.5 h-3.5" />
              <span>Solis Bioscience & Biomolecular IP Workbench</span>
            </div>
            <h1 className="text-2xl font-serif-trust font-bold text-slate-900">
              Macromolecular Structure, Genomics & Clinical Variant Registry
            </h1>
            <p className="text-xs text-slate-600 max-w-3xl">
              Authoritative real-time structural & genomic verification across AlphaFold DB (v6 mmCIF/PAE), 
              UniProtKB functional domains, RCSB PDB crystallography, and NCBI ClinVar pathogenicity.
            </p>
          </div>

          {/* Direct Outbound Authoritative Links */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://alphafold.ebi.ac.uk/entry/${customAccession}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0B57D0] text-white hover:bg-[#1A73E8] transition"
            >
              <span>AlphaFold DB</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={`https://www.uniprot.org/uniprotkb/${customAccession}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#007B83] text-white hover:bg-[#0D9488] transition"
            >
              <span>UniProtKB</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={alphaGenomeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-white hover:bg-slate-700 transition"
            >
              <span>AlphaGenome Atlas</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Top Quick-Try Example Pill Bar (Mandatory Science Skill Pattern) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-1">
              Quick-Try Targets:
            </span>
            {TARGET_PRESETS.map((preset) => {
              const active = preset.accession === customAccession;
              return (
                <button
                  key={preset.accession}
                  onClick={() => handleSelectPreset(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono-code font-medium transition border ${
                    active
                      ? "bg-[#1A73E8] text-white border-[#1A73E8]"
                      : "bg-white text-slate-700 border-[#CBD5E1] hover:border-[#1A73E8]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Custom Identifier Search */}
          <form onSubmit={handleCustomSearch} className="flex items-center gap-2">
            <input
              type="text"
              value={customAccession}
              onChange={(e) => setCustomAccession(e.target.value)}
              placeholder="UniProt (e.g. P04637)"
              className="w-28 px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-mono-code text-slate-900 focus:outline-none focus:border-[#1A73E8]"
            />
            <input
              type="text"
              value={customPdb}
              onChange={(e) => setCustomPdb(e.target.value)}
              placeholder="PDB (1TUP)"
              className="w-20 px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-mono-code text-slate-900 focus:outline-none focus:border-[#1A73E8]"
            />
            <input
              type="text"
              value={customGene}
              onChange={(e) => setCustomGene(e.target.value)}
              placeholder="Gene (TP53)"
              className="w-24 px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-mono-code text-slate-900 focus:outline-none focus:border-[#1A73E8]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-1.5 rounded-lg bg-[#1A73E8] hover:bg-[#0B57D0] text-white text-xs font-semibold inline-flex items-center space-x-1 transition"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{loading ? "Loading..." : "Query"}</span>
            </button>
          </form>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Canonical 4-Band AlphaFold pLDDT Confidence Scale Bar */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800 flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0053D6]" />
              <span>AlphaFold Per-Residue pLDDT Confidence Standard</span>
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-code">
              <span className="inline-flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#0053D6] inline-block" />
                <span className="text-slate-700">Very High (&gt;90)</span>
              </span>
              <span className="inline-flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#65CBF3] inline-block" />
                <span className="text-slate-700">Confident (70–90)</span>
              </span>
              <span className="inline-flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#FFDB13] inline-block" />
                <span className="text-slate-700">Low (50–70)</span>
              </span>
              <span className="inline-flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#FF7D45] inline-block" />
                <span className="text-slate-700">Very Low (&lt;50)</span>
              </span>
            </div>
          </div>

          {/* Interactive Sequence Domain Map */}
          <div className="pt-2">
            <div className="flex justify-between text-[11px] font-mono-code text-slate-500 mb-1">
              <span>N-Terminus (1 aa)</span>
              {highlightedSpan && (
                <span className="text-[#0B57D0] font-semibold">
                  Selected: {highlightedSpan.label} ({highlightedSpan.start}–
                  {highlightedSpan.end} aa)
                </span>
              )}
              <span>C-Terminus ({sequenceLength} aa)</span>
            </div>
            <div className="relative h-6 w-full rounded-lg bg-slate-100 border border-slate-300 overflow-hidden">
              {uniprotFeatures.map((feat, idx) => {
                const leftPct = Math.max(
                  0,
                  Math.min(100, (feat.start / sequenceLength) * 100)
                );
                const widthPct = Math.max(
                  2,
                  Math.min(
                    100 - leftPct,
                    ((feat.end - feat.start + 1) / sequenceLength) * 100
                  )
                );
                const colors = ["#0053D6", "#007B83", "#9334E6", "#E8710A"];
                const bg = colors[idx % colors.length];
                return (
                  <button
                    key={`${feat.type}-${feat.start}-${idx}`}
                    onClick={() =>
                      setHighlightedSpan({
                        label: `${feat.type}: ${feat.description}`,
                        start: feat.start,
                        end: feat.end,
                      })
                    }
                    style={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                      backgroundColor: bg,
                    }}
                    title={`${feat.type}: ${feat.description} (${feat.start}-${feat.end})`}
                    className="absolute top-0.5 bottom-0.5 rounded opacity-85 hover:opacity-100 transition"
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Multi-Pane Split Workbench: Left Data Cards + Right Synchronized Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Card 1: AlphaFold DB Prediction + PAE Matrix */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#0053D6]" />
                <h3 className="font-bold text-sm text-slate-900">
                  AlphaFold Structure Prediction
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono-code font-semibold bg-blue-50 text-[#0053D6] border border-blue-200">
                [Predicted by model]
              </span>
            </div>

            {afData ? (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 font-mono-code">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">
                      AFDB Entry ID
                    </span>
                    <span className="font-bold text-slate-900">
                      {afData.entryId}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">
                      Organism & Span
                    </span>
                    <span className="font-bold text-slate-900">
                      {afData.organismScientificName} ({afData.uniprotStart}–
                      {afData.uniprotEnd} aa)
                    </span>
                  </div>
                </div>

                <p className="text-slate-600 leading-relaxed line-clamp-3">
                  {uniprotFunction || afData.uniprotDescription}
                </p>

                {/* Coordinate Download Links (mmCIF Preferred per Science Skill) */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={afData.cifUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-[#0053D6]/10 text-[#0053D6] hover:bg-[#0053D6]/20 font-mono-code text-[11px] font-medium"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>Download mmCIF (Preferred)</span>
                  </a>
                  {afData.bcifUrl && (
                    <a
                      href={afData.bcifUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-mono-code text-[11px]"
                    >
                      <span>BinaryCIF (.bcif)</span>
                    </a>
                  )}
                  {afData.paeDocUrl && (
                    <a
                      href={afData.paeDocUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-teal-50 text-[#007B83] hover:bg-teal-100 font-mono-code text-[11px]"
                    >
                      <span>PAE Matrix JSON</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 py-4">
                No AlphaFold entry returned for {customAccession}.
              </div>
            )}
          </div>

          {/* Card 2: RCSB PDB Experimental Structure */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-[#007B83]" />
                <h3 className="font-bold text-sm text-slate-900">
                  RCSB PDB Experimental Reference ({customPdb})
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono-code font-semibold bg-emerald-50 text-[#059669] border border-emerald-200">
                [Experimentally determined]
              </span>
            </div>

            {pdbInfo ? (
              <div className="space-y-3 text-xs">
                <div className="font-semibold text-slate-800">
                  {pdbInfo.title}
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono-code">
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">
                      Method
                    </span>
                    <span className="font-bold text-slate-900">
                      {pdbInfo.method}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">
                      Resolution
                    </span>
                    <span className="font-bold text-[#007B83]">
                      {pdbInfo.resolution}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">
                      Deposited Atoms
                    </span>
                    <span className="font-bold text-slate-900">
                      {pdbInfo.atomCount.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`https://files.rcsb.org/download/${pdbInfo.id}.cif`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-[#007B83]/10 text-[#007B83] hover:bg-[#007B83]/20 font-mono-code text-[11px] font-medium"
                  >
                    <span>RCSB mmCIF (.cif)</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={`https://www.rcsb.org/structure/${pdbInfo.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-mono-code text-[11px]"
                  >
                    <span>View on RCSB.org</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 py-4">
                Querying RCSB PDB entry {customPdb}...
              </div>
            )}
          </div>
        </div>

        {/* Bottom Split: UniProt Functional Domains & NCBI ClinVar Pathogenic Variants */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* UniProt Domains Table */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-[#9334E6]" />
                <h3 className="font-bold text-sm text-slate-900">
                  UniProtKB Functional Domains & Active Sites
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono-code font-semibold bg-purple-50 text-[#9334E6] border border-purple-200">
                [Literature curated]
              </span>
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
              {uniprotFeatures.length === 0 ? (
                <div className="py-4 text-slate-500">
                  No domain annotations found.
                </div>
              ) : (
                uniprotFeatures.map((feat, idx) => (
                  <button
                    key={idx}
                    onClick={() =>
                      setHighlightedSpan({
                        label: `${feat.type}: ${feat.description}`,
                        start: feat.start,
                        end: feat.end,
                      })
                    }
                    className="w-full py-2 px-2 text-left hover:bg-slate-50 flex items-center justify-between transition rounded"
                  >
                    <div>
                      <span className="font-semibold text-slate-800">
                        {feat.description}
                      </span>
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono-code text-[10px]">
                        {feat.type}
                      </span>
                    </div>
                    <span className="font-mono-code text-[#0B57D0] font-medium">
                      {feat.start}–{feat.end} aa
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* NCBI ClinVar Pathogenic Variants */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-[#DC2626]" />
                <h3 className="font-bold text-sm text-slate-900">
                  NCBI ClinVar Pathogenic Variants ({customGene})
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono-code font-semibold bg-red-50 text-[#DC2626] border border-red-200">
                [Clinical curation]
              </span>
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
              {clinvarList.length === 0 ? (
                <div className="py-4 text-slate-500">
                  No pathogenic ClinVar entries returned for {customGene}.
                </div>
              ) : (
                clinvarList.map((cv) => (
                  <div
                    key={cv.uid}
                    className="py-2.5 flex items-start justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <a
                        href={`https://www.ncbi.nlm.nih.gov/clinvar/variation/${cv.uid}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono-code font-bold text-[#0B57D0] hover:underline inline-flex items-center space-x-1"
                      >
                        <span>{cv.title}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <div className="text-[11px] text-slate-500">
                        {cv.traitNames.slice(0, 2).join(" • ") ||
                          "Hereditary clinical syndrome"}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code font-semibold bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/25 shrink-0">
                      {cv.clinicalSignificance}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
