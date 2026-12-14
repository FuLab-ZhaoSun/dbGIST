import React from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Braces,
  CheckCircle2,
  Database,
  Dna,
  FileDown,
  Info,
  Layers,
  MessageCircle,
  Microscope,
  Play,
  Rss,
  Search,
  Server,
  Terminal,
  Zap
} from 'lucide-react';

const quickStart = [
  {
    icon: MessageCircle,
    title: 'Ask the assistant',
    text: 'Use the dbGIST Assistant for GIST background, gene function, therapy resistance, clinical context, and interpretation of analysis results.',
    detail: 'Good prompts include a gene, phenotype, treatment setting, or dataset question.'
  },
  {
    icon: Dna,
    title: 'Screen or enter genes',
    text: 'Use GIST Gene Screening to ask for candidate genes, or switch to exact gene input when you already know the target symbol.',
    detail: 'Direct lookup opens external resources after a symbol-format check; confirm the gene identity yourself.'
  },
  {
    icon: BarChart3,
    title: 'Run omics analysis',
    text: 'Open the genomics, transcriptomics, proteomics, phosphoproteomics, single-cell, or non-coding RNA modules for exploratory analysis.',
    detail: 'The AI switch controls whether the Shiny module opens with AI interpretation enabled.'
  },
  {
    icon: Database,
    title: 'Validate with datasets',
    text: 'Browse multi-omics GIST cohorts from 37 source groups across public repositories, cBioPortal studies, and dbGIST in-house cohorts.',
    detail: 'Use search and omics filters to locate cohorts, platforms, sources, and publication links.'
  }
];

const geneWorkflow = [
  {
    label: 'AI recommendation',
    title: 'Research-question driven screening',
    text: 'Describe a biological question such as imatinib resistance or proliferation. The assistant suggests candidates to explore; their order and explanations require independent checking.'
  },
  {
    label: 'Input exact gene',
    title: 'Known-target lookup',
    text: 'Enter a gene symbol such as KIT, PDGFRA, SDHB, NF1, BRAF, CDKN2A, TP53, or MCM7. A format check enables external links; it does not verify HGNC identity or evidence.'
  },
  {
    label: 'External evidence',
    title: 'Open external resources',
    text: 'PubMed.ai, OpenScholar, and cBioPortal open third-party pages. Read the original sources and verify their relevance; dbGIST does not verify their search results or citations.'
  }
];

const omicsModules = [
  {
    icon: Dna,
    name: 'Genomics',
    description: 'Open the genomics analysis app for a curated GIST-only MSK/cBioPortal cohort of 860 sample entries from five studies, or send a gene directly to cBioPortal query mode.'
  },
  {
    icon: Zap,
    name: 'Transcriptomics',
    description: 'Explore gene expression, clinical associations, survival signals and model-derived drug scores from curated GIST transcriptomic cohorts.'
  },
  {
    icon: Microscope,
    name: 'Proteomics',
    description: 'Explore protein-level abundance patterns, clinical relationships, survival associations, and drug-response readouts.'
  },
  {
    icon: Activity,
    name: 'Phosphoproteomics',
    description: 'Inspect protein or phosphosite-level evidence, including clinical and survival analyses where supported.'
  },
  {
    icon: Layers,
    name: 'Single-cell',
    description: 'Analyze gene and cell-type patterns with job-based workflows for heavier single-cell tasks.'
  },
  {
    icon: Rss,
    name: 'Non-coding RNA',
    description: 'Query miRNA, lncRNA, circRNA, or combined ncRNA regulatory evidence for a target gene.'
  }
];

const apiModules = [
  'transcriptomics',
  'noncoding',
  'proteomics',
  'phosphoproteomics',
  'singlecell'
];

const apiEndpoints = [
  {
    method: 'GET',
    path: '/api/v1/health',
    description: 'Platform health check and API version.'
  },
  {
    method: 'GET',
    path: '/api/v1/modules',
    description: 'List supported modules, feature types, analysis types, and export formats.'
  },
  {
    method: 'GET',
    path: '/api/v1/{module}/capabilities',
    description: 'Read module capabilities and upstream Plumber bridge status.'
  },
  {
    method: 'POST',
    path: '/api/v1/{module}/summary',
    description: 'Return availability and high-level evidence for one feature.'
  },
  {
    method: 'POST',
    path: '/api/v1/{module}/features/check',
    description: 'Batch-check whether submitted genes, proteins, phosphosites, or ncRNAs are available.'
  },
  {
    method: 'POST',
    path: '/api/v1/{module}/analysis/clinical',
    description: 'Run clinical association analysis for a submitted feature.'
  },
  {
    method: 'POST',
    path: '/api/v1/{module}/analysis/survival',
    description: 'Run survival analysis where the module supports it.'
  },
  {
    method: 'POST',
    path: '/api/v1/{module}/analysis/drug-response',
    description: 'Run drug-response analysis where the module supports it.'
  }
];

const practicalTips = [
  'Use official human gene symbols in uppercase, for example KIT, PDGFRA, MCM7, SDHB, NF1, or BRAF.',
  'Use AI recommendation mode for exploratory questions, and exact gene mode when a collaborator already has a target.',
  'Check the dataset page before interpreting an analysis result so cohort type, platform, and source are clear.',
  'For API calls, start with /api/v1/modules and /api/v1/{module}/capabilities before submitting analysis jobs.'
];

const Guide: React.FC = () => {
  return (
    <div className="guide-container">
      <section className="guide-hero" aria-labelledby="guide-title">
        <div className="guide-hero-mark">
          <BookOpen size={34} />
        </div>
        <div className="guide-hero-copy">
          <span className="guide-eyebrow">2026 dbGIST guide</span>
          <h1 id="guide-title">dbGIST User Guide</h1>
          <p>
            A practical guide for AI-assisted GIST target exploration, exact gene lookup,
            exploratory multi-omics analysis, dataset browsing, and programmatic API access.
          </p>
        </div>
        <div className="guide-hero-stats" aria-label="Guide highlights">
          <span>37 source groups</span>
          <span>5 layers / 6 workflows</span>
          <span>API v1 reference</span>
        </div>
      </section>

      <nav className="guide-jumpbar" aria-label="Guide sections">
        <a href="#start">Start</a>
        <a href="#gene-screening">Gene screening</a>
        <a href="#omics">Omics analysis</a>
        <a href="#datasets">Datasets</a>
        <a href="#api">API guide</a>
        <a href="#faq">FAQ</a>
      </nav>

      <div className="guide-content">
        <section className="guide-section" id="start">
          <div className="guide-section-title">
            <Play size={22} />
            <div>
              <span>Start here</span>
              <h2>Choose the workflow that matches your question</h2>
            </div>
          </div>

          <div className="guide-grid guide-grid-four">
            {quickStart.map((item) => {
              const Icon = item.icon;
              return (
                <article className="guide-panel" key={item.title}>
                  <div className="guide-panel-icon">
                    <Icon size={24} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <small>{item.detail}</small>
                </article>
              );
            })}
          </div>
        </section>

        <section className="guide-section" id="gene-screening">
          <div className="guide-section-title">
            <Search size={22} />
            <div>
              <span>Gene screening</span>
              <h2>Two entry points for two user states</h2>
            </div>
          </div>

          <div className="guide-flow">
            {geneWorkflow.map((step, index) => (
              <article className="guide-flow-item" key={step.label}>
                <span className="guide-flow-index">{index + 1}</span>
                <div>
                  <span className="guide-flow-label">{step.label}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="guide-note">
            <CheckCircle2 size={20} />
            <p>
              The assistant provides optional explanations and candidate suggestions. Check gene identities,
              citations, cohort context, and analysis outputs yourself. Text and optional images submitted
              to the assistant are sent to the configured external model provider.
            </p>
          </div>
        </section>

        <section className="guide-section" id="omics">
          <div className="guide-section-title">
            <BarChart3 size={22} />
            <div>
              <span>Multi-omics analysis</span>
              <h2>Explore a target across available evidence layers</h2>
            </div>
          </div>

          <div className="guide-grid guide-grid-three">
            {omicsModules.map((module) => {
              const Icon = module.icon;
              return (
                <article className="guide-module" key={module.name}>
                  <Icon size={24} />
                  <div>
                    <h3>{module.name}</h3>
                    <p>{module.description}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="guide-inline-list" aria-label="Analysis habits">
            <span>AI switch controls interpretation mode</span>
            <span>Basic mode opens the same Shiny app with AI disabled</span>
            <span>Generated plots can be reviewed by the assistant</span>
          </div>
        </section>

        <section className="guide-section" id="datasets">
          <div className="guide-section-title">
            <Database size={22} />
            <div>
              <span>Dataset page</span>
              <h2>Use cohort context before interpreting a result</h2>
            </div>
          </div>

          <div className="guide-split">
            <div className="guide-copy-block">
              <p>
                The Dataset page summarizes curated GIST cohorts from 37 source groups spanning transcriptomics,
                non-coding RNA, proteomics, phosphoproteomics, genomics, and single-cell sequencing.
                It combines public repository cohorts, cBioPortal genomics cohorts, and dbGIST in-house cohorts.
              </p>
              <ul className="guide-check-list">
                <li>Search by accession, platform, omics type, source, or publication ID.</li>
                <li>Filter by omics layer to quickly narrow the table.</li>
                <li>Use repository links for GEO, ArrayExpress, cBioPortal, and PMID references.</li>
              </ul>
            </div>
            <div className="guide-dataset-card" aria-label="Dataset summary">
              <span>Dataset coverage</span>
              <strong>37</strong>
              <p>contributing centers across public repositories and dbGIST cohorts</p>
            </div>
          </div>
        </section>

        <section className="guide-section guide-api-section" id="api">
          <div className="guide-section-title">
            <Server size={22} />
            <div>
              <span>API guide</span>
              <h2>Programmatic access for reproducible workflows</h2>
            </div>
          </div>

          <div className="guide-api-overview">
            <div className="guide-api-base">
              <span>Base URL</span>
              <code>https://www.dbgist.com</code>
            </div>
            <div className="guide-module-chips" aria-label="API modules">
              {apiModules.map((module) => (
                <span key={module}>{module}</span>
              ))}
            </div>
          </div>

          <p className="guide-note">
            Examples below describe the code-defined API. Check module readiness before use.
            Six modules appear in the API registry. Five have a connection to analysis services. Use the genomics web workflow for that module. Analysis endpoints run predefined workflows when explicitly called; the chat assistant does not call them automatically.
          </p>

          <div className="guide-api-grid">
            {apiEndpoints.map((endpoint) => (
              <article className="guide-endpoint" key={`${endpoint.method}-${endpoint.path}`}>
                <span className={`method-badge method-${endpoint.method.toLowerCase()}`}>
                  {endpoint.method}
                </span>
                <code>{endpoint.path}</code>
                <p>{endpoint.description}</p>
              </article>
            ))}
          </div>

          <div className="guide-code-grid">
            <article className="guide-code-card">
              <div className="guide-code-title">
                <Terminal size={18} />
                <h3>Check modules</h3>
              </div>
              <pre><code>{`curl https://www.dbgist.com/api/v1/modules`}</code></pre>
            </article>

            <article className="guide-code-card">
              <div className="guide-code-title">
                <Braces size={18} />
                <h3>Run a summary</h3>
              </div>
              <pre><code>{`curl -X POST https://www.dbgist.com/api/v1/transcriptomics/summary \\
  -H "Content-Type: application/json" \\
  -d '{"feature":"KIT"}'`}</code></pre>
            </article>

            <article className="guide-code-card">
              <div className="guide-code-title">
                <FileDown size={18} />
                <h3>Export tabular results</h3>
              </div>
              <pre><code>{`curl -X POST "https://www.dbgist.com/api/v1/proteomics/analysis/clinical?format=csv" \\
  -H "Content-Type: application/json" \\
  -d '{"feature":"KIT"}'`}</code></pre>
            </article>
          </div>

          <div className="guide-api-details">
            <article>
              <h3>Reading ROC results</h3>
              <p>Each cohort reports its apparent AUC and DeLong 95% confidence interval.
                The direction is chosen from the group medians and held fixed for the interval.
                These estimates describe the samples used in the analysis.</p>
              <p>Use <code>auc</code>, <code>ci_lower</code> and <code>ci_upper</code> together
                with <code>n_control</code> and <code>n_case</code>. Check <code>ci_status</code> and <code>ci_note</code> for
                unavailable intervals or complete separation. A zero-width interval can understate uncertainty.</p>
            </article>
            <article>
              <h3>Unified response shape</h3>
              <pre><code>{`{
  "ok": true,
  "module": "transcriptomics",
  "endpoint": "summary",
  "data": {},
  "error": null,
  "meta": {
    "request_id": "...",
    "version": "v1",
    "generated_at": "2026-04-27T09:19:06.105Z"
  }
}`}</code></pre>
            </article>
            <article>
              <h3>Additional APIs</h3>
              <ul className="guide-check-list">
                <li><code>GET /api/chat/health</code> reports provider/model configuration; it does not test model availability or quality.</li>
                <li><code>POST /api/chat</code> sends a text prompt, with optional image context.</li>
                <li><code>POST /api/chat/stream</code> returns streaming assistant output.</li>
                <li><code>GET /api/ncrna/status</code> checks the ncRNA lookup service.</li>
                <li><code>GET /api/ncrna/query?gene=KIT&amp;type=miRNA</code> queries ncRNA relationships.</li>
              </ul>
            </article>
          </div>
        </section>

        <section className="guide-section" id="faq">
          <div className="guide-section-title">
            <Info size={22} />
            <div>
              <span>Practical notes</span>
              <h2>Common usage patterns</h2>
            </div>
          </div>

          <div className="guide-tips">
            {practicalTips.map((tip) => (
              <div className="guide-tip-item" key={tip}>
                <CheckCircle2 size={18} />
                <p>{tip}</p>
              </div>
            ))}
          </div>

          <div className="guide-faq-list">
            <article>
              <h3>Why do external literature links sometimes look different?</h3>
              <p>
                PubMed.ai uses a simple query parameter, while OpenScholar uses a results route with a generated search ID.
                dbGIST builds an external link at click time. Third-party availability and returned content can change.
              </p>
            </article>
            <article>
              <h3>What should I do if an API endpoint returns an error?</h3>
              <p>
                Check whether the module supports that analysis type with <code>/api/v1/modules</code> or
                <code>/api/v1/{'{module}'}/capabilities</code>, then verify the feature spelling and required JSON body.
              </p>
            </article>
            <article>
              <h3>Which browser should I use?</h3>
              <p>
                Current versions of Chrome, Edge, Safari, and Firefox are supported. Chrome or Edge is preferred for Shiny iframes and plot export workflows.
              </p>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Guide;
