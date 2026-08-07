import React, { useEffect, useRef, useState } from 'react';
import { Network, Info, Layers, Link2 } from 'lucide-react';

export default function InteractiveGraph({ products, relations, sources, onSelectProduct, onSelectSource }) {
  const canvasRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [activeFilter, setActiveFilter] = useState('ALL'); // ALL, PRODUCT, SOURCE

  // Structure graph nodes and links from our database
  const nodesRef = useRef([]);
  const linksRef = useRef([]);

  // Initialize nodes and links
  useEffect(() => {
    const tempNodes = [];
    const tempLinks = [];

    // Add product nodes
    products.forEach((p, idx) => {
      // Space them out radially initially
      const angle = (idx / products.length) * Math.PI * 2;
      const r = 120;
      tempNodes.push({
        id: p.id,
        label: p.name,
        type: 'product',
        brand: p.brand,
        category: p.category,
        status: p.status,
        x: window.innerWidth / 2 + Math.cos(angle) * r + (Math.random() - 0.5) * 20,
        y: window.innerHeight / 3 + Math.sin(angle) * r + (Math.random() - 0.5) * 20,
        vx: 0,
        vy: 0,
        radius: p.status === 'Conflicted' ? 22 : 18,
        color: p.status === 'Conflicted' ? '#f59e0b' : '#10b981',
        glowColor: p.status === 'Conflicted' ? 'rgba(245, 158, 11, 0.4)' : 'rgba(16, 185, 129, 0.4)',
        data: p
      });
    });

    // Add source nodes
    sources.forEach((s, idx) => {
      const angle = (idx / sources.length) * Math.PI * 2 + Math.PI / 4;
      const r = 240;
      tempNodes.push({
        id: s.id,
        label: s.name,
        type: 'source',
        sourceType: s.type,
        x: window.innerWidth / 2 + Math.cos(angle) * r + (Math.random() - 0.5) * 20,
        y: window.innerHeight / 3 + Math.sin(angle) * r + (Math.random() - 0.5) * 20,
        vx: 0,
        vy: 0,
        radius: 12,
        color: '#0ea5e9',
        glowColor: 'rgba(14, 165, 233, 0.4)',
        data: s
      });
    });

    // Setup links
    relations.forEach(rel => {
      tempLinks.push({
        id: rel.id,
        source: rel.source,
        target: rel.target,
        type: rel.type,
        label: rel.label
      });
    });

    nodesRef.current = tempNodes;
    linksRef.current = tempLinks;
  }, [products, relations, sources]);

  // Main Canvas render and physics loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Resize handler
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      canvas.width = parent.clientWidth;
      canvas.height = 420;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Physics parameters
    const repelForce = 1500;
    const linkForce = 0.05;
    const centerForce = 0.02;
    const damping = 0.85;

    const tick = () => {
      const nodes = nodesRef.current;
      const links = linksRef.current;
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      // 1. Repulsion between all nodes
      for (let i = 0; i < nodes.length; i++) {
        const nodeA = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const nodeB = nodes[j];
          const dx = nodeB.x - nodeA.x;
          const dy = nodeB.y - nodeA.y;
          const distSq = dx * dx + dy * dy || 1;
          const dist = Math.sqrt(distSq);

          // Force is inversely proportional to distance
          if (dist < 280) {
            const force = repelForce / distSq;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            nodeA.vx -= fx;
            nodeA.vy -= fy;
            nodeB.vx += fx;
            nodeB.vy += fy;
          }
        }
      }

      // 2. Spring force along links
      links.forEach(link => {
        const sourceNode = nodes.find(n => n.id === link.source);
        const targetNode = nodes.find(n => n.id === link.target);

        if (sourceNode && targetNode) {
          const dx = targetNode.x - sourceNode.x;
          const dy = targetNode.y - sourceNode.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const desiredDist = 120;
          const k = linkForce * (dist - desiredDist);

          const fx = (dx / dist) * k;
          const fy = (dy / dist) * k;

          sourceNode.vx += fx;
          sourceNode.vy += fy;
          targetNode.vx -= fx;
          targetNode.vy -= fy;
        }
      });

      // 3. Center gravity force & boundaries
      nodes.forEach(node => {
        const dx = centerX - node.x;
        const dy = centerY - node.y;
        node.vx += dx * centerForce;
        node.vy += dy * centerForce;

        // Apply velocities + damping
        node.x += node.vx;
        node.y += node.vy;
        node.vx *= damping;
        node.vy *= damping;

        // Keep inside canvas boundaries
        node.x = Math.max(node.radius + 10, Math.min(width - node.radius - 10, node.x));
        node.y = Math.max(node.radius + 10, Math.min(height - node.radius - 10, node.y));
      });

      // 4. DRAWING
      ctx.clearRect(0, 0, width, height);

      // Grid background effect
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      const gridSize = 30;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw link lines
      links.forEach(link => {
        const sourceNode = nodes.find(n => n.id === link.source);
        const targetNode = nodes.find(n => n.id === link.target);

        if (sourceNode && targetNode) {
          // Highlight link if involved in selection or hover
          const isRelated = 
            (selectedNode && (link.source === selectedNode.id || link.target === selectedNode.id)) ||
            (hoveredNode && (link.source === hoveredNode.id || link.target === hoveredNode.id));

          // Apply opacity filters
          if (activeFilter === 'PRODUCT' && (sourceNode.type !== 'product' || targetNode.type !== 'product')) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.01)';
          } else if (activeFilter === 'SOURCE' && (sourceNode.type !== 'source' && targetNode.type !== 'source')) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.01)';
          } else {
            ctx.strokeStyle = isRelated ? 'rgba(251, 191, 36, 0.6)' : 'rgba(255, 255, 255, 0.08)';
          }

          ctx.lineWidth = isRelated ? 2 : 1;
          ctx.beginPath();
          ctx.moveTo(sourceNode.x, sourceNode.y);
          ctx.lineTo(targetNode.x, targetNode.y);
          ctx.stroke();

          // Draw link label (relationship type) at center of the line
          if (isRelated && distSq(sourceNode, targetNode) > 1600) {
            const midX = (sourceNode.x + targetNode.x) / 2;
            const midY = (sourceNode.y + targetNode.y) / 2;
            ctx.fillStyle = '#fbbf24';
            ctx.font = '9px Outfit';
            ctx.textAlign = 'center';
            ctx.fillText(link.label.toLowerCase(), midX, midY - 4);
          }
        }
      });

      // Draw nodes
      nodes.forEach(node => {
        const isSelected = selectedNode && selectedNode.id === node.id;
        const isHovered = hoveredNode && hoveredNode.id === node.id;
        const isFilteredOut = 
          (activeFilter === 'PRODUCT' && node.type !== 'product') ||
          (activeFilter === 'SOURCE' && node.type !== 'source');

        const alpha = isFilteredOut ? 0.15 : 1;

        // Draw shadow glow if hovered or selected
        if ((isHovered || isSelected) && !isFilteredOut) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius + 8, 0, Math.PI * 2);
          ctx.fillStyle = node.glowColor;
          ctx.fill();
        }

        // Draw primary node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.globalAlpha = 1;

        // Draw border ring
        ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = isSelected ? 3 : 1;
        ctx.stroke();

        // Draw labels
        ctx.fillStyle = isSelected ? '#ffffff' : (isHovered ? '#38bdf8' : '#e2e8f0');
        ctx.font = isSelected ? 'bold 11px Outfit' : '10px Outfit';
        ctx.textAlign = 'center';
        ctx.globalAlpha = alpha;
        
        // Truncate long labels
        let dispLabel = node.label;
        if (dispLabel.length > 18) {
          dispLabel = dispLabel.substring(0, 15) + '...';
        }
        ctx.fillText(dispLabel, node.x, node.y + node.radius + 15);
        ctx.globalAlpha = 1;

        // Draw symbols inside nodes
        ctx.fillStyle = '#070a13';
        ctx.font = 'bold 9px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (node.type === 'product') {
          ctx.fillText('P', node.x, node.y);
        } else {
          ctx.fillText('D', node.x, node.y);
        }
        ctx.textBaseline = 'alphabetic'; // reset
      });

      animationFrameId = requestAnimationFrame(tick);
    };

    const distSq = (n1, n2) => {
      const dx = n2.x - n1.x;
      const dy = n2.y - n1.y;
      return dx * dx + dy * dy;
    };

    tick();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [selectedNode, hoveredNode, activeFilter]);

  // Handle Mouse Movements for Hover and Clicks
  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Find node under mouse
    const nodes = nodesRef.current;
    let found = null;
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const dist = Math.sqrt((node.x - x) ** 2 + (node.y - y) ** 2);
      if (dist <= node.radius + 5) {
        found = node;
        break;
      }
    }
    setHoveredNode(found);
    canvas.style.cursor = found ? 'pointer' : 'default';
  };

  const handleMouseClick = () => {
    if (hoveredNode) {
      setSelectedNode(hoveredNode);
      if (hoveredNode.type === 'product' && onSelectProduct) {
        onSelectProduct(hoveredNode.data);
      } else if (hoveredNode.type === 'source' && onSelectSource) {
        onSelectSource(hoveredNode.data);
      }
    } else {
      setSelectedNode(null);
    }
  };

  return (
    <div className="glass-panel page-fade-in" style={{ padding: '20px', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Network size={22} className="node-pulse" style={{ color: 'var(--primary)' }} />
          <h2 className="title-font" style={{ margin: 0, fontSize: '1.25rem' }}>Interactive Product Knowledge Graph</h2>
        </div>
        
        {/* Graph filter tabs */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`btn-glass`} 
            style={{ 
              padding: '6px 12px', 
              fontSize: '0.8rem', 
              borderColor: activeFilter === 'ALL' ? 'var(--primary)' : 'var(--border-glass)',
              background: activeFilter === 'ALL' ? 'var(--primary-glow)' : 'transparent'
            }}
            onClick={() => setActiveFilter('ALL')}
          >
            Show All Nodes
          </button>
          <button 
            className={`btn-glass`}
            style={{ 
              padding: '6px 12px', 
              fontSize: '0.8rem', 
              borderColor: activeFilter === 'PRODUCT' ? 'var(--emerald)' : 'var(--border-glass)',
              background: activeFilter === 'PRODUCT' ? 'var(--emerald-glow)' : 'transparent'
            }}
            onClick={() => setActiveFilter('PRODUCT')}
          >
            Products Only
          </button>
          <button 
            className={`btn-glass`}
            style={{ 
              padding: '6px 12px', 
              fontSize: '0.8rem', 
              borderColor: activeFilter === 'SOURCE' ? 'var(--primary)' : 'var(--border-glass)',
              background: activeFilter === 'SOURCE' ? 'var(--primary-glow)' : 'transparent'
            }}
            onClick={() => setActiveFilter('SOURCE')}
          >
            Sources Only
          </button>
        </div>
      </div>

      <div style={{ position: 'relative', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '12px', background: 'rgba(5, 7, 16, 0.4)', overflow: 'hidden' }}>
        <canvas 
          ref={canvasRef} 
          onMouseMove={handleMouseMove}
          onClick={handleMouseClick}
          style={{ display: 'block', width: '100%', height: '420px' }}
        />

        {/* Floating Quick Info Panel */}
        {selectedNode && (
          <div className="glass-card glow-primary" style={{
            position: 'absolute',
            bottom: '15px',
            left: '15px',
            right: '15px',
            padding: '12px 18px',
            borderWidth: '1px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(10, 15, 30, 0.85)',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {selectedNode.type === 'product' ? (
                <Layers size={18} style={{ color: 'var(--emerald)' }} />
              ) : (
                <Link2 size={18} style={{ color: 'var(--primary)' }} />
              )}
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {selectedNode.type === 'product' ? `${selectedNode.brand} • ${selectedNode.category}` : 'Document Source'}
                </div>
                <div className="title-font" style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {selectedNode.label}
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              {selectedNode.type === 'product' ? (
                <button 
                  className="btn-glass" 
                  style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'var(--emerald)', color: '#34d399' }}
                  onClick={() => onSelectProduct(selectedNode.data)}
                >
                  <Info size={12} /> Inspect Specifications
                </button>
              ) : (
                <button 
                  className="btn-glass" 
                  style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'var(--primary)', color: '#38bdf8' }}
                  onClick={() => onSelectSource(selectedNode.data)}
                >
                  <Info size={12} /> View Document text
                </button>
              )}
              <button 
                className="btn-glass" 
                style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                onClick={() => setSelectedNode(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Small floating legend */}
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          padding: '8px 12px',
          borderRadius: '8px',
          background: 'rgba(7, 10, 19, 0.7)',
          border: '1px solid var(--border-glass)',
          display: 'flex',
          gap: '12px',
          fontSize: '0.7rem',
          color: 'var(--text-secondary)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
            <span>Product (OK)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }}></span>
            <span>Product (Conflict)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#0ea5e9' }}></span>
            <span>Datasheet Source</span>
          </div>
        </div>
      </div>
    </div>
  );
}
