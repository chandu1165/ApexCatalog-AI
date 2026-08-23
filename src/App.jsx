import React, { useState, useEffect } from 'react';
import { LayoutGrid, Database, Network, Compass, Settings, FileText, Download, RotateCcw, AlertTriangle, Play, HelpCircle } from 'lucide-react';
import './App.css';

// Component Imports
import CatalogDashboard from './components/CatalogDashboard';
import PipelineConsole from './components/PipelineConsole';
import InteractiveGraph from './components/InteractiveGraph';
import SemanticRAG from './components/SemanticRAG';
import ProductDetailModal from './components/ProductDetailModal';
import BulkEnricher from './components/BulkEnricher';

// Mock Data Imports
import { mockProducts, mockSources, mockRelations } from './mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('catalog_products');
    return saved ? JSON.parse(saved) : mockProducts;
  });
  const [sources, setSources] = useState(() => {
    const saved = localStorage.getItem('catalog_sources');
    return saved ? JSON.parse(saved) : mockSources;
  });
  const [relations, setRelations] = useState(() => {
    const saved = localStorage.getItem('catalog_relations');
    return saved ? JSON.parse(saved) : mockRelations;
  });

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');

  // Synchronize state with LocalStorage for persistence during demos
  useEffect(() => {
    localStorage.setItem('catalog_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('catalog_sources', JSON.stringify(sources));
  }, [sources]);

  useEffect(() => {
    localStorage.setItem('catalog_relations', JSON.stringify(relations));
  }, [relations]);

  // Reset database back to default mock data
  const handleResetData = () => {
    if (window.confirm("Reset catalog database back to default demo state? This will clear any uploaded files.")) {
      setProducts(mockProducts);
      setSources(mockSources);
      setRelations(mockRelations);
      setSelectedProduct(null);
      setSelectedSource(null);
      localStorage.removeItem('catalog_products');
      localStorage.removeItem('catalog_sources');
      localStorage.removeItem('catalog_relations');
    }
  };

  // Human-in-the-Loop Conflict Resolution handler
  const handleResolveConflict = (productId, fieldName, selectedOption) => {
    setProducts(prevProducts => 
      prevProducts.map(p => {
        if (p.id !== productId) return p;

        // Create updated copy of attributes
        const updatedAttributes = { ...p.attributes };
        if (updatedAttributes[fieldName]) {
          updatedAttributes[fieldName] = {
            ...updatedAttributes[fieldName],
            value: selectedOption.value,
            raw: selectedOption.details,
            source: selectedOption.source,
            confidence: 100, // human resolved
            hasConflict: false
          };
          delete updatedAttributes[fieldName].conflictingSources;
        }

        // Clean active conflict list
        const updatedConflicts = p.conflicts.filter(c => c.field !== fieldName);
        const nextStatus = updatedConflicts.length === 0 ? "Approved" : "Conflicted";

        // Recalculate completeness
        const fieldCount = Object.keys(updatedAttributes).length;
        const completeness = Math.round((fieldCount / 6) * 100);

        return {
          ...p,
          status: nextStatus,
          attributes: updatedAttributes,
          conflicts: updatedConflicts,
          completeness: Math.max(p.completeness, completeness)
        };
      })
    );

    // Update active modal selected product reference
    setSelectedProduct(prev => {
      if (!prev || prev.id !== productId) return prev;
      const updatedAttributes = { ...prev.attributes };
      if (updatedAttributes[fieldName]) {
        updatedAttributes[fieldName] = {
          ...updatedAttributes[fieldName],
          value: selectedOption.value,
          raw: selectedOption.details,
          source: selectedOption.source,
          confidence: 100,
          hasConflict: false
        };
        delete updatedAttributes[fieldName].conflictingSources;
      }
      return {
        ...prev,
        status: prev.conflicts.filter(c => c.field !== fieldName).length === 0 ? "Approved" : "Conflicted",
        attributes: updatedAttributes,
        conflicts: prev.conflicts.filter(c => c.field !== fieldName)
      };
    });
  };

  // AI-driven metadata enrichment callback
  const handleEnrichProduct = (productId, enrichedData) => {
    setProducts(prevProducts => 
      prevProducts.map(p => {
        if (p.id !== productId) return p;
        return {
          ...p,
          description: enrichedData.description,
          applications: enrichedData.applications,
          keywords: enrichedData.keywords,
          completeness: Math.min(100, p.completeness + 15) // Boost completeness score
        };
      })
    );

    setSelectedProduct(prev => {
      if (!prev || prev.id !== productId) return prev;
      return {
        ...prev,
        description: enrichedData.description,
        applications: enrichedData.applications,
        keywords: enrichedData.keywords,
        completeness: Math.min(100, prev.completeness + 15)
      };
    });
  };

  // Ingestion handler: Adds newly extracted product and document source
  const handleNewProductExtracted = (newProduct, newSource) => {
    // 1. Add Source
    setSources(prev => [newSource, ...prev]);

    // 2. Add Product
    setProducts(prev => [newProduct, ...prev]);

    // 3. Add Graph Relations
    const newRelations = [
      // Relation 1: Source Document specifies Product
      { 
        id: `r_auto_doc_${Date.now()}`, 
        source: newSource.id, 
        target: newProduct.id, 
        type: 'DOCUMENT_FOR', 
        label: 'Specifies' 
      }
    ];

    // Relation 2: Auto-link to existing products if categories/specs overlap
    if (newProduct.category === 'Electric Motors') {
      // Find a pump (e.g. Siemens Pump p2) to link compatibility
      const pump = products.find(p => p.category === 'Centrifugal Pumps');
      if (pump) {
        newRelations.push({
          id: `r_auto_compat_${Date.now()}`,
          source: newProduct.id,
          target: pump.id,
          type: 'COMPATIBLE_WITH',
          label: 'Drives'
        });
      }
    } else if (newProduct.category === 'Centrifugal Pumps') {
      // Link to an electric motor
      const motor = products.find(p => p.category === 'Electric Motors');
      if (motor) {
        newRelations.push({
          id: `r_auto_compat_${Date.now()}`,
          source: motor.id,
          target: newProduct.id,
          type: 'COMPATIBLE_WITH',
          label: 'Drives'
        });
      }
    }

    setRelations(prev => [...prev, ...newRelations]);
    setActiveTab('dashboard'); // Switch back to see the new product
    setSelectedProduct(newProduct); // Immediately inspect it
  };

  // Full Knowledge Graph DB Export (JSON)
  const handleExportFullCatalog = () => {
    const fullDbExport = {
      exportedAt: new Date().toISOString(),
      entitiesCount: products.length,
      sourcesCount: sources.length,
      relationshipsCount: relations.length,
      products: products,
      sources: sources,
      relationships: relations
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullDbExport, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ApexCatalog_PKG_FullDB.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="layout-grid">
      
      {/* Sidebar Navigation */}
      <aside className="glass-panel" style={{ borderRadius: '0px', borderRight: '1px solid var(--border-glass)', padding: '24px', display: 'flex', flexDirection: 'column', height: '100vh', boxSizing: 'border-box' }}>
        
        {/* Enterprise Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
          <div style={{ 
            width: '36px', 
            height: '36px', 
            borderRadius: '10px', 
            background: 'linear-gradient(135deg, var(--primary), var(--violet))', 
            boxShadow: '0 0 15px var(--primary-glow)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1.2rem',
            color: '#fff'
          }}>
            A
          </div>
          <div>
            <h1 className="title-font" style={{ fontSize: '1.15rem', margin: 0, fontWeight: 800, background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              ApexCatalog AI
            </h1>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>
              Product Intelligence
            </span>
          </div>
        </div>

        {/* Sidebar tabs */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <button 
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutGrid size={18} />
            <span>Catalog Overview</span>
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'pipeline' ? 'active' : ''}`}
            onClick={() => setActiveTab('pipeline')}
          >
            <Settings size={18} />
            <span>Ingestion Pipeline</span>
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'graph' ? 'active' : ''}`}
            onClick={() => setActiveTab('graph')}
          >
            <Network size={18} />
            <span>PKG Graph Visualizer</span>
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'rag' ? 'active' : ''}`}
            onClick={() => setActiveTab('rag')}
          >
            <Compass size={18} />
            <span>Semantic GraphRAG</span>
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'bulk' ? 'active' : ''}`}
            onClick={() => setActiveTab('bulk')}
          >
            <FileText size={18} />
            <span>Bulk CSV Processor</span>
          </button>
        </nav>

        {/* Info panel */}
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-glass)', paddingTop: '20px' }}>
          
          {/* API Key Status Indicator */}
          <div className="glass-card" style={{ padding: '10px 14px', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Gemini LLM Engine</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className={`dot ${apiKey ? 'dot-green' : 'dot-amber'}`} />
              <span style={{ fontWeight: 600 }}>{apiKey ? 'Active Key' : 'Simulated'}</span>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button className="btn-glass" style={{ width: '100%', fontSize: '0.75rem', padding: '8px 12px', justifyContent: 'center' }} onClick={handleExportFullCatalog}>
              <Download size={14} /> Export Graph PKG
            </button>
            <button className="btn-glass" style={{ width: '100%', fontSize: '0.75rem', padding: '8px 12px', justifyContent: 'center', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#f87171' }} onClick={handleResetData}>
              <RotateCcw size={14} /> Reset Catalog
            </button>
          </div>
        </div>

      </aside>

      {/* Main Workspace Frame */}
      <main className="main-content">
        
        {/* Workspace Title Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h1 className="title-font" style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>
              {activeTab === 'dashboard' && 'Catalog Command Hub'}
              {activeTab === 'pipeline' && 'Multimodal Ingestion Pipeline'}
              {activeTab === 'graph' && 'Knowledge Relationship Graph'}
              {activeTab === 'rag' && 'GraphRAG Intelligence Studio'}
              {activeTab === 'bulk' && 'Bulk CSV Enrichment Console'}
            </h1>
            <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {activeTab === 'dashboard' && 'Inspect catalog completeness, resolve validation discrepancies, and review structured products.'}
              {activeTab === 'pipeline' && 'Run document layout-parsing and extract entities into Open Knowledge Format (OKF) schemas.'}
              {activeTab === 'graph' && 'Explore semantic relationships, compatibility paths, and citation nodes in the network.'}
              {activeTab === 'rag' && 'Query structured metadata and unstructured documents utilizing semantic vector search and graph-walking.'}
              {activeTab === 'bulk' && 'Enrich complete raw product databases using automated LLM spec extraction.'}
            </p>
          </div>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Workspace: [UniHack] • Version 1.1.0
          </div>
        </div>

        {/* Tab Content Router */}
        {activeTab === 'dashboard' && (
          <CatalogDashboard 
            products={products}
            sources={sources}
            relations={relations}
            onSelectProduct={setSelectedProduct}
            onAddNewProductClick={() => setActiveTab('pipeline')}
          />
        )}

        {activeTab === 'pipeline' && (
          <PipelineConsole 
            apiKey={apiKey}
            setApiKey={setApiKey}
            onNewProductExtracted={handleNewProductExtracted}
          />
        )}

        {activeTab === 'graph' && (
          <InteractiveGraph 
            products={products}
            sources={sources}
            relations={relations}
            onSelectProduct={setSelectedProduct}
            onSelectSource={setSelectedSource}
          />
        )}

        {activeTab === 'rag' && (
          <SemanticRAG 
            products={products}
            apiKey={apiKey}
          />
        )}

        {activeTab === 'bulk' && (
          <BulkEnricher 
            apiKey={apiKey}
          />
        )}

        {/* Product Spec Detail Modal Overlay */}
        {selectedProduct && (
          <ProductDetailModal 
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onResolveConflict={handleResolveConflict}
            onEnrichProduct={handleEnrichProduct}
            apiKey={apiKey}
          />
        )}

        {/* Simple Source Document text Viewer Overlay */}
        {selectedSource && (
          <div className="modal-overlay">
            <div className="modal-content glass-panel" style={{ maxWidth: '600px' }}>
              <button 
                className="btn-glass" 
                style={{ position: 'absolute', right: '20px', top: '20px', padding: '6px' }}
                onClick={() => setSelectedSource(null)}
              >
                <X size={18} />
              </button>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <FileText size={14} style={{ color: 'var(--primary)' }} />
                <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>Raw Document Source Text</span>
              </div>

              <h3 className="title-font" style={{ margin: '0 0 15px 0', fontSize: '1.25rem' }}>
                {selectedSource.name}
              </h3>

              <div style={{ background: '#030712', border: '1px solid var(--border-glass)', borderRadius: '8px', padding: '16px', fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.5', maxHeight: '350px', overflowY: 'auto', fontStyle: 'italic', whiteSpace: 'pre-line' }}>
                "{selectedSource.content}"
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>Loaded at: {new Date(selectedSource.uploadedAt).toLocaleString()}</span>
                <button className="btn-primary" onClick={() => setSelectedSource(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}

// Inline fallback X close icon for speed
const X = ({ size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);
