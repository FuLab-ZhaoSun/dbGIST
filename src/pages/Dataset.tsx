import { archiveNotes, catalogue, sourceTerms } from '../catalogue';
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Database, ExternalLink, Search, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DatasetRecord {
  'Accession No.': string;
  'Omics Types': string;
  'Sample No.': string;
  'Data links': string;
  'Platforms': string;
  'BioProject': string;
  'Paper links': string;
}

const Dataset: React.FC = () => {
  const [data, setData] = useState<DatasetRecord[]>([]);
  const [filteredData, setFilteredData] = useState<DatasetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOmicsType, setSelectedOmicsType] = useState('all');

  useEffect(() => {
    setData(catalogue);
    setFilteredData(catalogue);
    setLoading(false);
  }, []);

  // 搜索和筛选功能
  useEffect(() => {
    let filtered = data;

    // 按组学类型筛选
    if (selectedOmicsType !== 'all') {
      filtered = filtered.filter(record => 
        record['Omics Types'] === selectedOmicsType
      );
    }

    // 按搜索词筛选
    if (searchTerm) {
      filtered = filtered.filter(record =>
        Object.values(record).some(value =>
          value.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    setFilteredData(filtered);
  }, [data, searchTerm, selectedOmicsType]);

  // 获取唯一的组学类型
  const omicsTypes = Array.from(new Set(data.map(record => record['Omics Types'])));

  // 渲染链接
  const renderLink = (url: string, text: string) => {
    if (!url || url === 'NA') return '—';
    
    if (url.startsWith('PMID:')) {
      const pmids = url.replace('PMID:', '').trim().split(';');
      return (
        <div className="pmid-links">
          {pmids.map((pmid, index) => (
            <a
              key={index}
              href={`https://pubmed.ncbi.nlm.nih.gov/${pmid.trim()}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pmid-link"
            >
              PMID: {pmid.trim()}
            </a>
          ))}
        </div>
      );
    }

    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="data-link"
      >
        <ExternalLink size={14} />
        {text}
      </a>
    );
  };

  if (loading) {
    return (
      <div className="dataset-container">
        <div className="loading-spinner">
          <Database size={48} />
          <p>Loading datasets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dataset-container">
      {/* 页面头部 */}
      <div className="dataset-header">
        <div className="header-top">
          <Link to="/" className="back-link">
            <ArrowLeft size={20} />
            Back to Home
          </Link>
          <div className="header-info">
            <Database size={32} />
            <div>
              <h1>GIST Datasets</h1><p>Assays may share specimens. Counts represent entries across studies and layers.</p>
              <p>The catalogue covers the studies used by this website. Access notes describe the separate Zenodo archive. {sourceTerms}</p>
              <a className="data-link" href="/dbGIST_catalogue.tsv" download>Download the annotated catalogue (TSV)</a>
              <p>{filteredData.length} of 43 records · {filteredData.reduce((sum, row) => sum + Number(row['Sample No.']), 0).toLocaleString('en-US')} assay entries</p>
            </div>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="filters-section">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search datasets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="filter-box">
            <Filter size={20} />
            <select
              value={selectedOmicsType}
              onChange={(e) => setSelectedOmicsType(e.target.value)}
            >
              <option value="all">All types</option>
              {omicsTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 数据表格 */}
      <div className="dataset-table-container">
        <table className="dataset-table">
          <thead>
            <tr>
              <th>Accession No.</th>
              <th>Omics Types</th>
              <th>Assay entries</th>
              <th>Data Links</th>
              <th>Processing or input and access notes</th>
              <th>Source</th>
              <th>Paper Links</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((record, index) => (
              <tr key={index}>
                <td className="accession-cell">
                  <span className="accession-id">{record['Accession No.']}</span>
                </td>
                <td className="omics-cell">
                  <span className={`omics-badge ${record['Omics Types'].toLowerCase().replace(/\s+/g, '-')}`}>
                    {record['Omics Types']}
                  </span>
                </td>
                <td className="sample-cell">
                  {record['Sample No.'] || '-'}
                </td>
                <td className="link-cell">
                  {renderLink(record['Data links'], 'Source record')}
                </td>
                <td className="platform-cell">
                  <div className="platform-text" title={record['Platforms']}>
                    {record['Platforms'] || '-'}
                  </div>
                  {archiveNotes[record['Accession No.']] && (
                    <div style={{ marginTop: '0.375rem', fontSize: 'var(--text-xs)', lineHeight: 1.4 }}>
                      {archiveNotes[record['Accession No.']]}
                    </div>
                  )}
                </td>
                <td className="bioproject-cell">
                  {record['BioProject'] || '-'}
                </td>
                <td className="paper-cell">
                  {renderLink(record['Paper links'], 'View Paper')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 空状态 */}
      {filteredData.length === 0 && (
        <div className="empty-state">
          <Database size={64} color="#9CA3AF" />
          <h3>No matching data found</h3>
          <p>Please try adjusting the search or filters</p>
        </div>
      )}
    </div>
  );
};

export default Dataset;
