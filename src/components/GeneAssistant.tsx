import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  Loader2,
  Search,
  Send
} from 'lucide-react';

interface SuggestedGene {
  symbol: string;
  reason: string;
  mechanism?: string;
  evidence?: string;
}

interface GeneAssistantProps {
  onGeneSelect?: (gene: string) => void;
  height?: string;
  compact?: boolean;
}

const PRESETS = [
  {
    label: 'Drug resistance',
    prompt: 'GIST imatinib resistance related genes'
  },
  {
    label: 'Recurrence',
    prompt: 'genes related to recurrence and high-risk progression in GIST'
  },
  {
    label: 'Wild-type GIST',
    prompt: 'KIT independent wild-type GIST driver genes'
  },
  {
    label: 'Prognosis',
    prompt: 'GIST prognostic biomarkers and aggressive disease genes'
  }
];

const CURATED_GENE_SETS: Record<string, SuggestedGene[]> = {
  resistance: [
    { symbol: 'KIT', reason: 'Primary oncogenic driver; secondary mutations mediate imatinib resistance.', mechanism: 'RTK signaling', evidence: 'High' },
    { symbol: 'PDGFRA', reason: 'Alternative driver; D842V is linked to primary imatinib resistance.', mechanism: 'RTK signaling', evidence: 'High' },
    { symbol: 'CDKN2A', reason: 'Cell-cycle loss is associated with aggressive and resistant disease.', mechanism: 'Cell cycle escape', evidence: 'Moderate' },
    { symbol: 'BRAF', reason: 'Alternative MAPK driver in KIT-independent GIST subsets.', mechanism: 'MAPK activation', evidence: 'Moderate' },
    { symbol: 'NF1', reason: 'RAS pathway activation supports KIT-independent tumor growth.', mechanism: 'RAS/MAPK signaling', evidence: 'Moderate' },
    { symbol: 'RB1', reason: 'Tumor suppressor loss is associated with refractory progression.', mechanism: 'Cell cycle control', evidence: 'Moderate' }
  ],
  recurrence: [
    { symbol: 'TP53', reason: 'Progression-associated tumor suppressor alteration in aggressive GIST.', mechanism: 'Genome stability', evidence: 'Moderate' },
    { symbol: 'CDKN2A', reason: 'Deletion correlates with malignant progression and high-risk biology.', mechanism: 'Cell cycle escape', evidence: 'High' },
    { symbol: 'KIT', reason: 'Driver genotype and secondary mutations affect relapse patterns.', mechanism: 'RTK signaling', evidence: 'High' },
    { symbol: 'RB1', reason: 'Loss of checkpoint control may mark aggressive recurrence biology.', mechanism: 'Cell cycle control', evidence: 'Moderate' },
    { symbol: 'MCM7', reason: 'Proliferation-linked marker relevant to high-growth tumor states.', mechanism: 'DNA replication', evidence: 'Exploratory' },
    { symbol: 'AURKA', reason: 'Mitotic kinase linked to proliferation and unfavorable behavior.', mechanism: 'Mitotic control', evidence: 'Exploratory' }
  ],
  wildtype: [
    { symbol: 'SDHA', reason: 'Core SDH-deficient wild-type GIST susceptibility gene.', mechanism: 'Mitochondrial metabolism', evidence: 'High' },
    { symbol: 'SDHB', reason: 'Defines SDH-deficient biology and hereditary GIST subsets.', mechanism: 'Mitochondrial metabolism', evidence: 'High' },
    { symbol: 'SDHC', reason: 'Rare SDH complex alteration in wild-type GIST.', mechanism: 'Mitochondrial metabolism', evidence: 'Moderate' },
    { symbol: 'SDHD', reason: 'Hereditary SDH-related tumor syndrome gene.', mechanism: 'Mitochondrial metabolism', evidence: 'Moderate' },
    { symbol: 'NF1', reason: 'KIT/PDGFRA-wild-type GIST driver through RAS activation.', mechanism: 'RAS/MAPK signaling', evidence: 'High' },
    { symbol: 'BRAF', reason: 'MAPK driver observed in a subset of wild-type GIST.', mechanism: 'MAPK activation', evidence: 'Moderate' }
  ],
  general: [
    { symbol: 'KIT', reason: 'Dominant GIST driver and first-line therapeutic target.', mechanism: 'RTK signaling', evidence: 'High' },
    { symbol: 'PDGFRA', reason: 'Second major GIST driver with therapy-defining mutations.', mechanism: 'RTK signaling', evidence: 'High' },
    { symbol: 'SDHA', reason: 'Important in SDH-deficient wild-type GIST.', mechanism: 'Mitochondrial metabolism', evidence: 'High' },
    { symbol: 'NF1', reason: 'Relevant to KIT-independent GIST tumorigenesis.', mechanism: 'RAS/MAPK signaling', evidence: 'High' },
    { symbol: 'TP53', reason: 'Progression-associated tumor suppressor candidate.', mechanism: 'Genome stability', evidence: 'Moderate' },
    { symbol: 'CDKN2A', reason: 'Cell-cycle alteration linked to high-grade progression.', mechanism: 'Cell cycle escape', evidence: 'High' }
  ]
};

const normalizeGene = (value: unknown) =>
  String(value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

const isGeneSymbol = (value: string) => /^[A-Z][A-Z0-9]{1,9}$/.test(value);

const CBIOPORTAL_STUDIES = [
  'gist_msk_2025',
  'gist_msk_2022',
  'gist_msk_2023',
  'sarcoma_msk_2022',
  'sarcoma_mskcc_2022',
];

const buildCbiPortalUrl = (gene: string) =>
  `https://www.cbioportal.org/results/oncoprint?cancer_study_list=${CBIOPORTAL_STUDIES.join('%2C')}&Z_SCORE_THRESHOLD=2.0&RPPA_SCORE_THRESHOLD=2.0&profileFilter=mutations%2Cstructural_variants%2Cgistic%2Ccna&case_set_id=all&gene_list=${encodeURIComponent(gene)}&geneset_list=%20&tab_index=tab_visualize&Action=Submit&plots_horz_selection=%7B%22selectedDataSourceOption%22%3A%22gistic%22%7D&plots_vert_selection=%7B%7D&plots_coloring_selection=%7B%7D`;

const buildPubmedAiUrl = (gene: string) =>
  `https://www.pubmed.ai/results?q=${encodeURIComponent(normalizeGene(gene))}`;

const createOpenScholarSearchId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
};

const buildOpenScholarUrl = (gene: string) =>
  `https://openscholar.ai/results/${createOpenScholarSearchId()}?q=${encodeURIComponent(normalizeGene(gene))}&field=title_and_abstract&sort=relevance_score:desc&ft=year`;

const pickFallbackGenes = (query: string): SuggestedGene[] => {
  const q = query.toLowerCase();
  if (/(resistan|imatinib|sunitinib|regorafenib|avapritinib|drug|therapy)/.test(q)) {
    return CURATED_GENE_SETS.resistance;
  }
  if (/(recurr|relapse|prognos|survival|risk|aggressive|progression)/.test(q)) {
    return CURATED_GENE_SETS.recurrence;
  }
  if (/(wild|kit independent|sdh|succinate|pediatric|nf1)/.test(q)) {
    return CURATED_GENE_SETS.wildtype;
  }
  return CURATED_GENE_SETS.general;
};

const extractGenesFromText = (text: string): SuggestedGene[] => {
  const fenced = text.match(/```json[\s\S]*?```/i);
  const candidates = [
    fenced ? fenced[0].replace(/```json|```/gi, '').trim() : '',
    text.trim()
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as Record<string, unknown>;
      const source =
        Array.isArray(parsed.genes) ? parsed.genes :
        Array.isArray(parsed.items) ? parsed.items :
        Array.isArray(parsed.suggestions) ? parsed.suggestions :
        [];

      const genes = source
        .map((item): SuggestedGene | null => {
          if (!item || typeof item !== 'object') return null;
          const record = item as Record<string, unknown>;
          const symbol = normalizeGene(record.symbol || record.gene || record.name);
          if (!isGeneSymbol(symbol)) return null;
          return {
            symbol,
            reason: String(record.reason || record.rationale || record.note || '').trim(),
            mechanism: String(record.mechanism || record.pathway || '').trim() || undefined,
            evidence: String(record.evidence || record.confidence || '').trim() || undefined
          };
        })
        .filter((gene): gene is SuggestedGene => Boolean(gene));

      if (genes.length > 0) return dedupeGenes(genes).slice(0, 8);
    } catch {
      // Fall through to markdown parsing.
    }
  }

  const genes = text
    .split(/\n+/)
    .map((line): SuggestedGene | null => {
      const match = line.match(/^[\s\-*0-9.)]*([A-Z][A-Z0-9]{1,9})\b[\s:;,\-–]*(.*)$/);
      if (!match) return null;
      const symbol = normalizeGene(match[1]);
      if (!isGeneSymbol(symbol)) return null;
      return {
        symbol,
        reason: match[2]?.replace(/\*\*/g, '').trim() || 'Relevant GIST candidate gene.'
      };
    })
    .filter((gene): gene is SuggestedGene => Boolean(gene));

  return dedupeGenes(genes).slice(0, 8);
};

const dedupeGenes = (genes: SuggestedGene[]) => {
  const seen = new Set<string>();
  return genes.filter((gene) => {
    if (seen.has(gene.symbol)) return false;
    seen.add(gene.symbol);
    return true;
  });
};

const DIRECT_GENE_CHIPS = ['KIT', 'PDGFRA', 'SDHB', 'NF1', 'BRAF', 'CDKN2A', 'TP53', 'MCM7'];

const findCuratedGene = (symbol: string) => {
  const normalized = normalizeGene(symbol);
  return Object.values(CURATED_GENE_SETS)
    .flat()
    .find((gene) => gene.symbol === normalized);
};

const isExactGeneInput = (value: string) => {
  const trimmed = value.trim();
  const normalized = normalizeGene(trimmed);
  return isGeneSymbol(normalized) && trimmed.toUpperCase() === normalized;
};

const buildKnownGeneResult = (symbol: string): SuggestedGene =>
  findCuratedGene(symbol) || {
    symbol,
    reason: 'Entered symbol; verify the gene identity and consult original literature and genomics resources.',
    mechanism: 'Target lookup',
    evidence: 'Direct'
  };

const GeneAssistant: React.FC<GeneAssistantProps> = ({
  onGeneSelect,
  height = '360px',
  compact = false
}) => {
  const [mode, setMode] = useState<'recommend' | 'lookup'>('recommend');
  const [question, setQuestion] = useState('');
  const [submittedQuestion, setSubmittedQuestion] = useState('');
  const [genes, setGenes] = useState<SuggestedGene[]>(CURATED_GENE_SETS.resistance);
  const [selectedGene, setSelectedGene] = useState('KIT');
  const [directGene, setDirectGene] = useState('');
  const [recommendationSource, setRecommendationSource] = useState<'AI' | 'Curated' | 'Direct'>('Curated');
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState('');

  const selected = useMemo(
    () => genes.find((gene) => gene.symbol === selectedGene) || genes[0],
    [genes, selectedGene]
  );

  const directGeneSymbol = useMemo(() => normalizeGene(directGene), [directGene]);
  const isDirectGeneValid = isGeneSymbol(directGeneSymbol);
  const directGeneDetails = useMemo(
    () => findCuratedGene(directGeneSymbol),
    [directGeneSymbol]
  );
  const directLookupGene: SuggestedGene = directGeneDetails || {
    symbol: directGeneSymbol,
    reason: directGeneSymbol
      ? 'Ready to search external GIST literature and genomics resources for this target.'
      : 'Use a standard human gene symbol to enable literature and genomics lookup.'
  };

  const requestRecommendations = async (seed?: string) => {
    const currentQuestion = (seed || question).trim();
    if (!currentQuestion || isLoading) return;

    setQuestion(currentQuestion);
    setSubmittedQuestion(currentQuestion);
    setNotice('');

    if (isExactGeneInput(currentQuestion)) {
      const exactGeneSymbol = normalizeGene(currentQuestion);
      const exactGene = buildKnownGeneResult(exactGeneSymbol);
      setGenes([exactGene]);
      setSelectedGene(exactGeneSymbol);
      setRecommendationSource('Direct');
      onGeneSelect?.(exactGeneSymbol);
      return;
    }

    setIsLoading(true);

    const prompt = `Suggest exploratory GIST gene candidates for manual review.

User research question: "${currentQuestion}"

Recommend 5-8 GIST-relevant genes that the user should query next.

Return JSON only with this exact shape:
{
  "genes": [
    {
      "symbol": "KIT",
      "reason": "brief GIST-specific rationale, 8-22 words",
      "mechanism": "short mechanism or pathway",
      "evidence": "Exploratory"
    }
  ]
}

Rules:
- Prioritize GIST biology, imatinib resistance, recurrence, prognosis, and multi-omics relevance.
- Use valid uppercase human gene symbols only.
- Keep each reason concise and specific.
- Treat all suggestions as unverified exploratory candidates, not validated targets or clinical recommendations.
- Do not include text outside JSON.`;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt, stream: false })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const parsedGenes = extractGenesFromText(String(data.reply || ''));
      const nextGenes = parsedGenes.length > 0 ? parsedGenes : pickFallbackGenes(currentQuestion);

      setGenes(nextGenes);
      setSelectedGene(nextGenes[0]?.symbol || '');
      if (parsedGenes.length === 0) {
        setRecommendationSource('Curated');
        setNotice('Showing curated recommendations because the AI response was not structured.');
      } else {
        setRecommendationSource('AI');
      }
    } catch (error) {
      console.error('Gene recommendation failed:', error);
      const fallback = pickFallbackGenes(currentQuestion);
      setGenes(fallback);
      setSelectedGene(fallback[0]?.symbol || '');
      setRecommendationSource('Curated');
      setNotice('Showing curated recommendations because the AI service is temporarily unavailable.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectGene = (gene: string) => {
    setSelectedGene(gene);
    onGeneSelect?.(gene);
  };

  const setKnownGene = (gene: string) => {
    const normalized = normalizeGene(gene);
    setDirectGene(normalized);
    if (isGeneSymbol(normalized)) {
      onGeneSelect?.(normalized);
    }
  };

  const openPubmedAi = (gene: string) => {
    window.open(buildPubmedAiUrl(gene), '_blank');
  };

  const openOpenScholar = (gene: string) => {
    window.open(buildOpenScholarUrl(gene), '_blank');
  };

  const openGenomics = (gene: string) => {
    window.open(buildCbiPortalUrl(gene), '_blank');
  };

  return (
    <div
      className={`gene-recommendation-panel ${compact ? 'compact' : ''}`}
      style={{ height }}
    >
      <div className="gene-mode-switch" role="tablist" aria-label="Gene screening mode">
        <button
          type="button"
          className={mode === 'recommend' ? 'active' : ''}
          aria-pressed={mode === 'recommend'}
          onClick={() => setMode('recommend')}
        >
          AI recommendation
        </button>
        <button
          type="button"
          className={mode === 'lookup' ? 'active' : ''}
          aria-pressed={mode === 'lookup'}
          onClick={() => setMode('lookup')}
        >
          Input exact gene
        </button>
      </div>

      {mode === 'recommend' ? (
        <>
          <div className="gene-query-row">
            <div className="gene-query-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="text"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') requestRecommendations();
                }}
                placeholder="e.g. imatinib resistance, recurrence, SDH-deficient GIST"
                disabled={isLoading}
              />
            </div>
            <button
              className="gene-query-submit"
              onClick={() => requestRecommendations()}
              disabled={!question.trim() || isLoading}
              title="Recommend genes"
            >
              {isLoading ? <Loader2 size={17} className="spin-icon" /> : <Send size={17} />}
            </button>
          </div>

          <div className="gene-preset-row" aria-label="Research question presets">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                className="gene-preset-chip"
                onClick={() => requestRecommendations(preset.prompt)}
                disabled={isLoading}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="gene-result-header">
            <div>
              <span className="gene-result-kicker">
                {recommendationSource === 'Direct' ? 'Target gene' : 'Recommended genes'}
              </span>
              <strong>{submittedQuestion || 'GIST drug resistance related genes'}</strong>
            </div>
            <div className="gene-result-meta">
              <span className={`gene-source-badge ${recommendationSource.toLowerCase()}`}>
                {recommendationSource}
              </span>
              <span className="gene-result-count">{genes.length} candidates</span>
            </div>
          </div>

          {notice && <div className="gene-recommendation-notice">{notice}</div>}

          <p className="gene-recommendation-notice">
            Exploratory suggestions; check gene identity, original evidence, and cohort results. Candidate order is not a validated ranking.
          </p>

          <div className="gene-recommendation-list">
            {genes.map((gene, index) => (
              <article
                key={gene.symbol}
                className={`gene-recommendation-card ${gene.symbol === selectedGene ? 'active' : ''}`}
              >
                <button
                  type="button"
                  className="gene-recommendation-main"
                  onClick={() => selectGene(gene.symbol)}
                >
                  <span className="gene-rank">{index + 1}</span>
                  <span className="gene-recommendation-copy">
                    <span className="gene-recommendation-symbol">{gene.symbol}</span>
                    <span className="gene-recommendation-reason">{gene.reason || 'Relevant GIST candidate gene.'}</span>
                  </span>
                  {recommendationSource !== 'Direct' && <span className="gene-evidence">Exploratory</span>}
                </button>

                <div className="gene-action-row">
                  {gene.mechanism && <span className="gene-mechanism">{gene.mechanism}</span>}
                  <button onClick={() => openPubmedAi(gene.symbol)}>
                    <ExternalLink size={13} />
                    PubMed.ai
                  </button>
                  <button onClick={() => openOpenScholar(gene.symbol)}>
                    <ExternalLink size={13} />
                    OpenScholar
                  </button>
                  <button onClick={() => openGenomics(gene.symbol)}>
                    <Database size={13} />
                    cBioPortal
                  </button>
                </div>
              </article>
            ))}
          </div>

          {selected && (
            <div className="selected-gene-bar">
              <div>
                <span>Selected</span>
                <strong>{selected.symbol}</strong>
              </div>
              <div className="selected-gene-actions">
                <button onClick={() => openPubmedAi(selected.symbol)}>PubMed.ai</button>
                <button onClick={() => openOpenScholar(selected.symbol)}>OpenScholar</button>
                <button onClick={() => openGenomics(selected.symbol)}>cBioPortal query</button>
                <span title="Ready for downstream query">
                  <CheckCircle2 size={16} />
                </span>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="gene-query-row">
            <div className={`gene-query-input-wrap gene-direct-input ${directGene.trim() ? (isDirectGeneValid ? 'valid' : 'invalid') : ''}`}>
              <Search size={16} aria-hidden="true" />
              <input
                type="text"
                value={directGene}
                onChange={(event) => setDirectGene(event.target.value.toUpperCase())}
                placeholder="Enter gene symbol, e.g. KIT, PDGFRA, MCM7"
              />
              {directGene.trim() && (
                <span className={`gene-validation-state ${isDirectGeneValid ? 'valid' : 'invalid'}`} title="Symbol format only; gene identity is not verified">
                  {isDirectGeneValid ? <CheckCircle2 size={15} /> : <span aria-hidden="true">!</span>}
                </span>
              )}
            </div>
          </div>

          <div className="gene-preset-row gene-direct-chip-row" aria-label="Common GIST target genes">
            {DIRECT_GENE_CHIPS.map((gene) => (
              <button
                key={gene}
                className={`gene-preset-chip ${directGeneSymbol === gene ? 'active' : ''}`}
                onClick={() => setKnownGene(gene)}
              >
                {gene}
              </button>
            ))}
          </div>

          <article className={`gene-direct-card ${isDirectGeneValid ? 'ready' : ''}`}>
            <div className="gene-direct-main">
              <span className="gene-result-kicker">Exact gene lookup</span>
              <div className="gene-direct-title-row">
                <strong>{isDirectGeneValid ? directLookupGene.symbol : 'Enter a gene symbol'}</strong>
              </div>
              <p>{directLookupGene.reason}</p>
              {isDirectGeneValid && directLookupGene.mechanism && (
                <span className="gene-mechanism">{directLookupGene.mechanism}</span>
              )}
            </div>

            <div className="gene-direct-actions">
              <button
                onClick={() => openPubmedAi(directGeneSymbol)}
                disabled={!isDirectGeneValid}
              >
                <ExternalLink size={13} />
                PubMed.ai
              </button>
              <button
                onClick={() => openOpenScholar(directGeneSymbol)}
                disabled={!isDirectGeneValid}
              >
                <ExternalLink size={13} />
                OpenScholar
              </button>
              <button
                onClick={() => openGenomics(directGeneSymbol)}
                disabled={!isDirectGeneValid}
              >
                <Database size={13} />
                cBioPortal query
              </button>
            </div>
          </article>
        </>
      )}
    </div>
  );
};

export default GeneAssistant;
