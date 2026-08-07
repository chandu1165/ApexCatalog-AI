import React, { useState } from 'react';
import { Search, Compass, Terminal, Shield, ArrowRight, Layers, FileText } from 'lucide-react';
import { mockEmbeddingKnowledge, mockProducts, mockRelations } from '../mockData';

export default function SemanticRAG({ products, apiKey }) {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [logs, setLogs] = useState([]);
  const [answer, setAnswer] = useState('');
  const [retrievedSources, setRetrievedSources] = useState([]);
  const [traversedPaths, setTraversedPaths] = useState([]);

  const addLog = (text, type = 'info') => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { time, text, type }]);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    setLogs([]);
    setAnswer('');
    setRetrievedSources([]);
    setTraversedPaths([]);

    // Step 1: Query Router Parsing
    addLog(`[RAG Step 1/4] Parsing query intent: "${query}"`, 'info');
    await sleep(800);
    
    // Parse keywords for filters
    const isVoltageSearch = query.toLowerCase().includes('volt') || query.toLowerCase().includes('v');
    const isPumpSearch = query.toLowerCase().includes('pump');
    const isMotorSearch = query.toLowerCase().includes('motor');
    const brandName = query.toLowerCase().includes('abb') ? 'ABB' : (query.toLowerCase().includes('siemens') ? 'Siemens' : null);

    addLog(`Extracted Search Constraints: ${brandName ? `Brand = ${brandName}, ` : ''}${isPumpSearch ? 'Category = Pumps, ' : ''}${isVoltageSearch ? 'Spec = Voltage' : 'Concept = General'}`, 'success');
    await sleep(600);

    // Step 2: Vector DB Embedding Match
    addLog(`[RAG Step 2/4] Converting query to dense vector embedding...`, 'info');
    addLog(`Searching vector database index using cosine similarity...`, 'info');
    await sleep(1000);

    // Filter relevant knowledge bits
    let matchedChunks = mockEmbeddingKnowledge.filter(chunk => {
      const q = query.toLowerCase();
      return chunk.text.toLowerCase().split(' ').some(word => word.length > 3 && q.includes(word));
    });

    if (matchedChunks.length === 0) {
      // Fallback defaults
      matchedChunks = [mockEmbeddingKnowledge[0], mockEmbeddingKnowledge[2]];
    }

    setRetrievedSources(matchedChunks);
    matchedChunks.forEach(chunk => {
      addLog(`Retrieved Text Chunk (ID: ${chunk.id}) from Product ID: ${chunk.productId} (Confidence Score: ${(0.82 + Math.random() * 0.15).toFixed(2)})`, 'success');
    });
    await sleep(800);

    // Step 3: Graph DB Traversal
    addLog(`[RAG Step 3/4] Running Graph relation walking...`, 'info');
    
    // Find relations connected to products of matched chunks
    const matchedProductIds = matchedChunks.map(c => c.productId);
    const relatedLinks = mockRelations.filter(rel => 
      matchedProductIds.includes(rel.source) || matchedProductIds.includes(rel.target)
    );

    setTraversedPaths(relatedLinks);
    relatedLinks.forEach(rel => {
      const srcNode = products.find(p => p.id === rel.source)?.name || rel.source;
      const tgtNode = products.find(p => p.id === rel.target)?.name || rel.target;
      addLog(`Traversed edge: "${srcNode}" --[${rel.type}]--> "${tgtNode}"`, 'success');
    });
    await sleep(1000);

    // Step 4: LLM Answer Synthesis
    addLog(`[RAG Step 4/4] Sending retrieved context blocks + graph edges to LLM...`, 'info');
    
    const contextString = matchedChunks.map(c => c.text).join('\n');
    const relationString = relatedLinks.map(r => `${r.source} --${r.type}--> ${r.target}`).join('\n');
    
    const prompt = `
      You are an industrial product expert. Answer this customer search query using ONLY the provided structured specifications and graph relations. Cite your sources.
      
      User Query: ${query}

      Retrieved Product Text Context:
      ${contextString}

      Retrieved Product Relations:
      ${relationString}

      Answer the question clearly. If a conflict was listed, note that the product is flagged for review.
    `;

    try {
      if (apiKey) {
        addLog("Calling Gemini API for Hybrid Answer Synthesis...", "info");
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        });

        if (!response.ok) throw new Error("Gemini API call failed");

        const resData = await response.json();
        setAnswer(resData.candidates[0].content.parts[0].text);
        addLog("LLM Synthesis response compiled.", "success");
      } else {
        // Simulated Synthesis
        await sleep(1500);
        let simulatedAnswer = `Based on the Product Knowledge Graph specifications, the **ABB M3BP 160M Process Motor** delivers **7.5 kW** at **1450 RPM** running on **415 V** (Source: *ABB Motor Datasheet*). 

This motor is directly compatible (COMPATIBLE_WITH) with the **Siemens WP-20 Centrifugal Pump**, which operates at a flow rate of **120 m³/h** (Source: *Siemens Technical Specs*). 

*Note: A voltage validation conflict is currently flagged on the Siemens WP-20 Pump (Website claims 220V single-phase, whereas engineering catalog states 415V 3-phase). It is recommended to use the 415V catalog spec.*`;

        if (query.toLowerCase().includes('seal') || query.toLowerCase().includes('klinger')) {
          simulatedAnswer = `The **Klinger S-20 Shaft Seal** is specifically engineered as a spare part (SPARE_PART_OF) for the **Siemens WP-20 Centrifugal Pump**. It utilizes a **Silicon Carbide / Viton** seal material composition and supports pressure tolerances up to **16 bar** across temperature bounds of **-20°C to 120°C** (Source: *Klinger Spec Sheet*).`;
        }

        setAnswer(simulatedAnswer);
        addLog("Simulated LLM synthesis complete.", "success");
      }
    } catch (err) {
      addLog(`Synthesis Error: ${err.message}`, 'error');
      setAnswer("Could not compile search response. Please check API settings or try again.");
    } finally {
      setSearching(false);
    }
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  return (
    <div className="layout-grid page-fade-in" style={{ gridTemplateColumns: '1.2fr 0.8fr', gap: '24px' }}>
      
      {/* Left Column: Search & Answer Workspace */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Compass size={22} style={{ color: 'var(--primary)' }} />
          <h2 className="title-font" style={{ margin: 0, fontSize: '1.4rem' }}>Semantic GraphRAG Engine</h2>
        </div>

        <p style={{ margin: '0 0 20px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Run natural language queries across your catalog. The system will route intents, search vector embeddings, walk graph relationship edges, and assemble structured responses.
        </p>

        {/* Input query form */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="input-glass" 
              placeholder="e.g., Which motors match the Siemens centrifugal pump specs?"
              style={{ width: '100%', paddingLeft: '38px', boxSizing: 'border-box' }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={searching}>
            {searching ? 'Querying RAG...' : 'Execute Search'}
          </button>
        </form>

        {/* Answer Output Block */}
        {answer && (
          <div className="glass-panel glow-primary" style={{ padding: '20px', borderStyle: 'solid', borderWidth: '1px', background: 'rgba(14, 165, 233, 0.02)', marginBottom: '20px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.05em' }}>
              AI Compiled Response (Traceable Sources Cited)
            </div>
            <div style={{ fontSize: '0.95rem', lineHeight: '1.6', color: '#f8fafc', whiteSpace: 'pre-line' }}>
              {answer}
            </div>
          </div>
        )}

        {/* Matching sources preview */}
        {retrievedSources.length > 0 && (
          <div>
            <h3 className="title-font" style={{ margin: '0 0 12px 0', fontSize: '1.05rem' }}>Retrieved Vector Context Blocks</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {retrievedSources.map(src => (
                <div key={src.id} className="glass-card" style={{ padding: '12px 16px', border: '1px solid var(--border-glass)', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--primary)', fontWeight: 600, fontSize: '0.75rem', marginBottom: '6px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FileText size={12} /> Chunk ID: {src.id}
                    </span>
                    <span>Relevance: 94%</span>
                  </div>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: '1.4' }}>
                    "{src.text}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Right Column: Ingestion/RAG Logs console */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600 }}>
          <Terminal size={14} />
          <span>GRAPHRAG EXECUTION LOGS</span>
        </div>

        <div className="log-box" style={{ flex: 1, minHeight: '380px' }}>
          {logs.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '150px' }}>
              RAG engine idle. Run search query to inspect trace execution logic.
            </div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="log-entry">
                <span className="log-time">[{log.time}]</span>
                <span className={`
                  ${log.type === 'success' ? 'log-success' : ''}
                  ${log.type === 'warn' ? 'log-warn' : ''}
                  ${log.type === 'error' ? 'log-error' : ''}
                  ${log.type === 'info' ? 'log-info' : ''}
                `}>
                  {log.text}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Traversed nodes */}
        {traversedPaths.length > 0 && (
          <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '10px' }}>
              Traversed Graph Linkages
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {traversedPaths.map((path, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
                  <span className="badge badge-approved" style={{ fontSize: '0.65rem' }}>{path.source}</span>
                  <ArrowRight size={10} style={{ color: 'var(--amber)' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>[{path.type}]</span>
                  <ArrowRight size={10} style={{ color: 'var(--amber)' }} />
                  <span className="badge badge-approved" style={{ fontSize: '0.65rem' }}>{path.target}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
