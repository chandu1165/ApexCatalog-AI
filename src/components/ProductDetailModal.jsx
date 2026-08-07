import React, { useState } from 'react';
import { X, Check, ShieldAlert, Cpu, Sparkles, FileText, Download, CheckCircle } from 'lucide-react';
import { mockSources } from '../mockData';

export default function ProductDetailModal({ product, onClose, onResolveConflict, onEnrichProduct, apiKey }) {
  const [activeConflictField, setActiveConflictField] = useState(null);
  const [enriching, setEnriching] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!product) return null;

  // Resolve conflict on a specific field
  const resolveField = (fieldName, selectedOption) => {
    onResolveConflict(product.id, fieldName, selectedOption);
    setSuccessMsg(`Conflict resolved! Set ${fieldName} to "${selectedOption.value}".`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Call Gemini (or simulate) to enrich the product specs
  const triggerEnrichment = async () => {
    setEnriching(true);
    
    const specSummary = Object.entries(product.attributes)
      .map(([k, v]) => `${k}: ${v.value}`)
      .join(', ');

    const prompt = `
      You are an expert catalog compiler. Given the following specifications of a product, enrich the catalog details.
      Product Name: ${product.name}
      Brand: ${product.brand}
      Category: ${product.category}
      Current Specifications: ${specSummary}

      Return a JSON object containing:
      {
        "description": "2-sentence rich summary of product and industrial usage.",
        "applications": ["Application 1", "Application 2", "Application 3"],
        "keywords": ["keyword1", "keyword2", "keyword3", "keyword4"]
      }
    `;

    try {
      if (apiKey) {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        });

        if (!response.ok) throw new Error("Gemini API Error");

        const data = await response.json();
        const resText = data.candidates[0].content.parts[0].text;
        const enriched = JSON.parse(resText.trim());
        
        onEnrichProduct(product.id, enriched);
        setSuccessMsg("AI Enrichment complete! Applied description, applications, and keywords.");
      } else {
        // Simulated Enrichment Delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        const mockEnriched = {
          description: `Super premium industrial grade ${product.brand} product optimized for high durability, structural resistance, and long life cycles in harsh environments.`,
          applications: ["Industrial Conveyor Drives", "Liquid Circulation Loops", "Factory Automation System"],
          keywords: [product.brand.toLowerCase(), "heavy duty", "industrial specifications", "premium efficiency"]
        };
        onEnrichProduct(product.id, mockEnriched);
        setSuccessMsg("Simulated AI Enrichment complete! Fields populated.");
      }
    } catch (err) {
      console.error(err);
      setSuccessMsg("Enrichment failed. Check connection or key.");
    } finally {
      setEnriching(false);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  const getSourcePath = (sourceId) => {
    const src = mockSources.find(s => s.id === sourceId);
    return src ? src.name : sourceId;
  };

  const exportProductJson = () => {
    const cleanProduct = {
      productName: product.name,
      brand: product.brand,
      category: product.category,
      description: product.description,
      specifications: Object.entries(product.attributes).reduce((acc, [k, v]) => {
        acc[k] = v.value;
        return acc;
      }, {}),
      applications: product.applications,
      keywords: product.keywords,
      compatibility: product.compatibilityNotes,
      completenessIndex: `${product.completeness}%`,
      validationStatus: product.status,
      confidenceScore: `${product.confidence}%`,
      sources: product.sourcesUsed.map(getSourcePath)
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(cleanProduct, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${product.name.replace(/\s+/g, '_')}_OKF_record.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel page-fade-in glow-primary" style={{ borderWidth: '1px', borderStyle: 'solid' }}>
        
        {/* Close Button */}
        <button 
          className="btn-glass" 
          style={{ position: 'absolute', right: '20px', top: '20px', padding: '6px' }}
          onClick={onClose}
        >
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>
            {product.brand} • {product.category}
          </span>
          <span className={`badge ${product.status === 'Conflicted' ? 'badge-conflicted' : 'badge-approved'}`}>
            {product.status}
          </span>
        </div>

        <h2 className="title-font" style={{ margin: '0 0 15px 0', fontSize: '1.6rem', fontWeight: 700 }}>
          {product.name}
        </h2>

        <p style={{ margin: '0 0 24px 0', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
          {product.description || <span style={{ color: 'var(--text-muted)' }}>No description currently compiled. Click 'AI Enrich' below to generate one.</span>}
        </p>

        {successMsg && (
          <div className="glass-panel" style={{ padding: '12px 18px', background: 'rgba(16, 185, 129, 0.08)', borderColor: 'rgba(16, 185, 129, 0.3)', color: '#34d399', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
            <CheckCircle size={16} /> {successMsg}
          </div>
        )}

        {/* Conflict Highlight Banner */}
        {product.status === 'Conflicted' && product.conflicts && product.conflicts.length > 0 && (
          <div className="glass-panel glow-amber" style={{ padding: '18px', marginBottom: '24px', borderWidth: '1px', borderStyle: 'solid', background: 'rgba(245, 158, 11, 0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--amber)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '8px' }}>
              <ShieldAlert size={18} />
              <span>Specification Discrepancy Found</span>
            </div>
            
            {product.conflicts.map(conf => (
              <div key={conf.field} style={{ fontSize: '0.85rem' }}>
                <p style={{ margin: '0 0 12px 0', color: 'var(--text-secondary)' }}>
                  A value mismatch exists for the <strong>{conf.field}</strong> spec. Check catalog documents below to resolve:
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  {conf.options.map(opt => (
                    <div 
                      key={opt.source}
                      className="glass-card" 
                      style={{ 
                        padding: '12px', 
                        cursor: 'pointer',
                        border: '1px solid var(--border-glass)',
                        background: 'rgba(7,10,19,0.4)',
                        textAlign: 'left'
                      }}
                      onClick={() => resolveField(conf.field, opt)}
                    >
                      <div style={{ fontWeight: 600, color: '#38bdf8', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span>Source: {getSourcePath(opt.source)}</span>
                        {opt.preferred && <span style={{ color: 'var(--emerald)', fontSize: '0.7rem' }}>Recommended</span>}
                      </div>
                      <div style={{ fontSize: '1rem', fontWeight: 700, margin: '4px 0', color: '#fff' }}>
                        {opt.value}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {opt.details}
                      </div>
                      <button className="btn-glass" style={{ width: '100%', marginTop: '10px', fontSize: '0.75rem', padding: '6px', justifyContent: 'center', borderColor: 'var(--amber)' }}>
                        Select Source Value
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Structured Spec Grid */}
        <h3 className="title-font" style={{ margin: '0 0 12px 0', fontSize: '1.1rem' }}>Open Knowledge Schema Specifications (OKF)</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '24px' }}>
          {Object.entries(product.attributes).map(([key, attr]) => (
            <div key={key} className="glass-card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: attr.hasConflict ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid var(--border-glass)' }}>
              <div>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {key.replace(/([A-Z])/g, ' $1')}
                </span>
                <div style={{ fontSize: '1rem', fontWeight: 600, color: attr.hasConflict ? '#f87171' : '#fff', marginTop: '2px' }}>
                  {attr.value}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                {/* Source document link */}
                <div style={{ fontSize: '0.7rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                  <FileText size={10} />
                  <span>{getSourcePath(attr.source)}</span>
                </div>
                
                {/* Confidence Bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', marginTop: '4px' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Conf:</span>
                  <span style={{ fontSize: '0.7rem', color: attr.confidence > 90 ? 'var(--emerald)' : 'var(--amber)', fontWeight: 600 }}>{attr.confidence}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Extra Metadata Blocks (Applications & Keywords) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
          
          {/* Applications */}
          <div>
            <h4 className="title-font" style={{ margin: '0 0 10px 0', fontSize: '0.95rem' }}>Identified Applications</h4>
            {product.applications && product.applications.length > 0 ? (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {product.applications.map(app => (
                  <span key={app} className="badge badge-approved" style={{ color: 'var(--text-primary)', padding: '6px 10px', fontSize: '0.75rem' }}>
                    {app}
                  </span>
                ))}
              </div>
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>None populated.</span>
            )}
          </div>

          {/* Keywords */}
          <div>
            <h4 className="title-font" style={{ margin: '0 0 10px 0', fontSize: '0.95rem' }}>Search Keywords</h4>
            {product.keywords && product.keywords.length > 0 ? (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {product.keywords.map(kw => (
                  <span key={kw} className="badge badge-draft" style={{ padding: '6px 10px', fontSize: '0.75rem' }}>
                    #{kw}
                  </span>
                ))}
              </div>
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>None populated.</span>
            )}
          </div>

        </div>

        {/* Compatibility and Sources */}
        <div style={{ padding: '15px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-glass)', borderRadius: '10px', marginBottom: '30px', fontSize: '0.8rem' }}>
          <div style={{ marginBottom: '8px' }}>
            <strong>Compatibility Linkages:</strong> {product.compatibilityNotes || 'No notes mapped.'}
          </div>
          <div>
            <strong>Referenced Source Files:</strong> {product.sourcesUsed.map(getSourcePath).join(', ')}
          </div>
        </div>

        {/* Action Panel */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-glass)', paddingTop: '20px' }}>
          <button 
            className={`btn-glass ${!product.description ? 'glow-primary' : ''}`}
            onClick={triggerEnrichment}
            disabled={enriching}
          >
            <Sparkles size={16} style={{ color: 'var(--amber)' }} />
            {enriching ? 'Calling Gemini Spec Enricher...' : 'AI Enrich Meta Details'}
          </button>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-glass" onClick={exportProductJson}>
              <Download size={16} /> Export OKF JSON
            </button>
            <button className="btn-primary" onClick={onClose}>
              Close Inspector
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
