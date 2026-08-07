import React, { useState } from 'react';
import { LayoutGrid, AlertCircle, CheckCircle2, ShieldAlert, FileText, Search, PlusCircle, Database, HelpCircle } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export default function CatalogDashboard({ products, sources, relations, onSelectProduct, onAddNewProductClick }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, Approved, Conflicted
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Compute stats
  const totalProducts = products.length;
  const conflictedCount = products.filter(p => p.status === 'Conflicted').length;
  const approvedCount = products.filter(p => p.status === 'Approved').length;
  
  const avgCompleteness = Math.round(
    products.reduce((acc, p) => acc + (p.completeness || 0), 0) / (totalProducts || 1)
  );

  const avgConfidence = Math.round(
    products.reduce((acc, p) => acc + (p.confidence || 0), 0) / (totalProducts || 1)
  );

  // Extract unique categories
  const categories = ['ALL', ...new Set(products.map(p => p.category))];

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Recharts data for Quality Pie
  const qualityData = [
    { name: 'Approved & Validated', value: approvedCount, color: '#10b981' },
    { name: 'Conflicted Specs', value: conflictedCount, color: '#fbbf24' }
  ];

  return (
    <div className="page-fade-in">
      
      {/* Overview Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '24px' }}>
        
        {/* Card 1: Total Products */}
        <div className="glass-panel stat-card glow-primary" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>Total Graph Entities</span>
            <Database size={18} style={{ color: 'var(--primary)' }} />
          </div>
          <span className="stat-value">{totalProducts}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Mapped via Open Knowledge Format
          </span>
        </div>

        {/* Card 2: Catalog Health */}
        <div className="glass-panel stat-card glow-emerald" style={{ borderLeft: '4px solid var(--emerald)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>Avg Spec Completeness</span>
            <CheckCircle2 size={18} style={{ color: 'var(--emerald)' }} />
          </div>
          <span className="stat-value">{avgCompleteness}%</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Missing {100 - avgCompleteness}% of target specs
          </span>
        </div>

        {/* Card 3: Conflicts */}
        <div className={`glass-panel stat-card ${conflictedCount > 0 ? 'glow-amber' : 'glow-emerald'}`} style={{ borderLeft: `4px solid ${conflictedCount > 0 ? 'var(--amber)' : 'var(--emerald)'}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>Spec Conflicts</span>
            <ShieldAlert size={18} style={{ color: conflictedCount > 0 ? 'var(--amber)' : 'var(--emerald)' }} />
          </div>
          <span className="stat-value">{conflictedCount}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {conflictedCount > 0 ? 'Discrepancies require resolution' : 'Clean validation checks'}
          </span>
        </div>

        {/* Card 4: Data Quality Index */}
        <div className="glass-panel stat-card glow-primary" style={{ borderLeft: '4px solid var(--violet)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>Extraction Confidence</span>
            <Cpu size={18} style={{ color: 'var(--violet)' }} />
          </div>
          <span className="stat-value">{avgConfidence}%</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Avg confidence score of inputs
          </span>
        </div>

      </div>

      {/* Main Grid: Filters & Product Grid */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        
        {/* Filtering Options */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '15px' }}>
          
          {/* Search bar */}
          <div style={{ position: 'relative', width: '300px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="input-glass" 
              placeholder="Search products, brands, keyword..."
              style={{ width: '100%', paddingLeft: '36px', boxSizing: 'border-box' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Selector filters */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            
            {/* Status dropdown */}
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginRight: '8px', fontWeight: 600 }}>Status:</span>
              <select 
                className="input-glass"
                style={{ padding: '8px 12px' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="Approved">Approved</option>
                <option value="Conflicted">Conflicted</option>
              </select>
            </div>

            {/* Category dropdown */}
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginRight: '8px', fontWeight: 600 }}>Category:</span>
              <select 
                className="input-glass"
                style={{ padding: '8px 12px' }}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat === 'ALL' ? 'All Categories' : cat}</option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)' }}>
            <HelpCircle size={36} style={{ color: 'var(--text-muted)', marginBottom: '10px' }} />
            <div>No products match the selected criteria.</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            {filteredProducts.map(p => (
              <div 
                key={p.id} 
                className={`glass-card ${p.status === 'Conflicted' ? 'glow-amber' : 'glow-emerald'}`} 
                style={{ 
                  padding: '20px', 
                  cursor: 'pointer',
                  borderWidth: '1px'
                }}
                onClick={() => onSelectProduct(p)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                    {p.brand}
                  </span>
                  <span className={`badge ${p.status === 'Conflicted' ? 'badge-conflicted' : 'badge-approved'}`}>
                    {p.status === 'Conflicted' ? <AlertCircle size={10} /> : <CheckCircle2 size={10} />}
                    {p.status}
                  </span>
                </div>

                <h3 className="title-font" style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: 600 }}>
                  {p.name}
                </h3>
                
                <p style={{ 
                  margin: '0 0 15px 0', 
                  fontSize: '0.8rem', 
                  color: 'var(--text-secondary)', 
                  height: '38px', 
                  overflow: 'hidden', 
                  display: '-webkit-box', 
                  WebkitLineClamp: 2, 
                  WebkitBoxOrient: 'vertical' 
                }}>
                  {p.description}
                </p>

                {/* Completeness Bar */}
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    <span>OKF Completeness</span>
                    <span>{p.completeness}%</span>
                  </div>
                  <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ 
                      height: '100%', 
                      background: p.status === 'Conflicted' ? 'var(--amber)' : 'var(--emerald)', 
                      width: `${p.completeness}%` 
                    }} />
                  </div>
                </div>

                {/* Foot indicators */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>{Object.keys(p.attributes).length} Specs extracted</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FileText size={12} /> {p.sourcesUsed?.length || 1} sources
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

// Minimal placeholder component definitions inside if needed.
const Cpu = ({ size, style }) => <Database size={size} style={style} />;
