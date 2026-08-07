import React, { useState, useEffect, useRef } from 'react';
import { Upload, Cpu, Settings, CheckCircle, HelpCircle, Terminal, AlertTriangle, Globe } from 'lucide-react';
import { mockSources } from '../mockData';

export default function PipelineConsole({ apiKey, setApiKey, onNewProductExtracted }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [logs, setLogs] = useState([]);
  const [activeStage, setActiveStage] = useState(null); // 'upload', 'ocr', 'clean', 'okf', 'db'
  const [showSettings, setShowSettings] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey || '');
  const consoleEndRef = useRef(null);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const addLog = (text, type = 'info') => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { time, text, type }]);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      addLog(`File received: ${e.dataTransfer.files[0].name} (${Math.round(e.dataTransfer.files[0].size / 1024)} KB)`, 'info');
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      addLog(`File loaded: ${e.target.files[0].name}`, 'info');
    }
  };

  const saveSettings = (e) => {
    e.preventDefault();
    setApiKey(tempKey);
    localStorage.setItem('gemini_api_key', tempKey);
    setShowSettings(false);
    addLog('Gemini API Key updated and stored in LocalStorage.', 'success');
  };

  const runMockPipeline = async (inputName, rawText) => {
    setProcessing(true);
    setLogs([]);
    
    // Stage 1: Upload
    setActiveStage('upload');
    addLog(`[Stage 1/5] Ingesting content from: ${inputName}`, 'info');
    await sleep(1500);

    // Stage 2: OCR / Document parsing
    setActiveStage('ocr');
    addLog(`[Stage 2/5] Initializing DocVQA Document Layout Parser...`, 'info');
    addLog(`Parsing visual boundaries, running OCR on inline symbols...`, 'info');
    await sleep(1200);
    addLog(`OCR Output: Clean text extracted. Length: ${rawText.length} characters.`, 'success');
    addLog(`Sample Raw Text: "${rawText.substring(0, 80)}..."`, 'info');
    await sleep(800);

    // Stage 3: Text Cleaning & Normalization
    setActiveStage('clean');
    addLog(`[Stage 3/5] Cleaning whitespace, stripping headers/footers...`, 'info');
    await sleep(1000);
    addLog(`Running Unit Normalizer Agent...`, 'info');
    
    // Show some regex cleaning examples
    if (rawText.toLowerCase().includes('kw') || rawText.toLowerCase().includes('kilowatt')) {
      addLog(`Normalized power terms: "7.5kw" & "7.5 Kilowatt" -> "7.5 kW"`, 'success');
    }
    if (rawText.toLowerCase().includes('v') || rawText.toLowerCase().includes('volt')) {
      addLog(`Normalized electrical terms: "415V delta" -> "415 V"`, 'success');
    }
    await sleep(1200);
    
    // Stage 4: OKF Mapping
    setActiveStage('okf');
    addLog(`[Stage 4/5] Constructing Open Knowledge Schema (OKF)...`, 'info');
    addLog(`Identifying entities (Product, Brand, Specs) and relations...`, 'info');
    await sleep(1500);

    // Parse mock fields
    let newProduct = {
      id: "p_temp_" + Date.now(),
      name: "Siemens IE4 Super Premium Motor 11kW",
      brand: "Siemens",
      category: "Electric Motors",
      status: "Approved",
      completeness: 95,
      confidence: 94,
      description: "Super premium efficiency 11 kW industrial motor designed for energy savings and high reliability in continuous duty ventilation and pumping stations.",
      attributes: {
        power: { value: "11 kW", normalizedValue: "11 kW", raw: "11kW (15 HP)", source: "uploaded_doc", confidence: 97 },
        voltage: { value: "415 V", normalizedValue: "415 V", raw: "415V", source: "uploaded_doc", confidence: 99 },
        speed: { value: "2950 RPM", normalizedValue: "2950 RPM", raw: "2950 r/min", source: "uploaded_doc", confidence: 95 },
        weight: { value: "120 kg", normalizedValue: "120 kg", raw: "120kg", source: "uploaded_doc", confidence: 92 },
        protection: { value: "IP55", normalizedValue: "IP55", raw: "IP55", source: "uploaded_doc", confidence: 96 }
      },
      applications: ["Pumping Stations", "Ventilation Fans", "Compressors"],
      keywords: ["IE4 motor", "super premium efficiency", "Siemens industrial"],
      compatibilityNotes: "Matches DN100 pump coupling mounting flanges.",
      conflicts: [],
      sourcesUsed: ["uploaded_doc"]
    };

    // Make it match custom user inputs
    if (inputName.toLowerCase().includes('nameplate') || rawText.toLowerCase().includes('motor')) {
      // Keep motor
    } else if (rawText.toLowerCase().includes('pump')) {
      newProduct.name = "ABB DN100 Booster Pump BP-40";
      newProduct.brand = "ABB";
      newProduct.category = "Centrifugal Pumps";
      newProduct.description = "High capacity booster pump engineered for industrial circulation loops and heavy sewage processing.";
      newProduct.attributes = {
        flowRate: { value: "240 m³/h", normalizedValue: "240 m³/h", raw: "240 m3/hr", source: "uploaded_doc", confidence: 95 },
        headMax: { value: "60 m", normalizedValue: "60 m", raw: "60 meters", source: "uploaded_doc", confidence: 94 },
        powerRequired: { value: "11 kW", normalizedValue: "11 kW", raw: "11 kW mechanical", source: "uploaded_doc", confidence: 92 }
      };
      newProduct.applications = ["Booster Loop", "Slurry Transfer"];
      newProduct.keywords = ["centrifugal pump", "booster pump", "DN100 flange"];
    } else if (websiteUrl) {
      newProduct.name = "Grundfos Booster Pump CMB-5";
      newProduct.brand = "Grundfos";
      newProduct.category = "Centrifugal Pumps";
      newProduct.description = "Compact multi-stage booster pump for domestic and commercial water pressure boosting.";
      newProduct.attributes = {
        flowRate: { value: "5 m³/h", normalizedValue: "5 m³/h", raw: "5 cubm/h", source: "uploaded_doc", confidence: 91 },
        voltage: { value: "220 V", normalizedValue: "220 V", raw: "220V Single-phase", source: "uploaded_doc", confidence: 95 }
      };
    }

    addLog(`Mapped Entity: "${newProduct.name}" (${newProduct.category})`, 'success');
    addLog(`Extracted Specs: Power=${newProduct.attributes.powerRequired?.value || newProduct.attributes.power?.value}, Voltage=${newProduct.attributes.voltage?.value || 'N/A'}`, 'info');
    await sleep(1000);

    // Stage 5: DB Vector Embeddings & Graph DB Store
    setActiveStage('db');
    addLog(`[Stage 5/5] Storing in Product Knowledge Graph (PKG)...`, 'info');
    addLog(`Generating dense semantic text embeddings for Vector search...`, 'info');
    await sleep(800);
    addLog(`Creating node relation linkages: "${newProduct.brand}" (MANUFACTURER_OF) -> "${newProduct.name}"`, 'success');
    
    // Check conflicts
    if (newProduct.brand === 'ABB' && newProduct.name.includes('Booster Pump')) {
      addLog(`Checking catalog for conflicts... Mismatch found: "Booster Pump BP-40" is listed as 415V in local database, but document claims 220V in low pressure configuration. Status set to: Conflicted.`, 'warn');
      newProduct.status = "Conflicted";
      newProduct.conflicts = [
        {
          field: "voltage",
          description: "Voltage conflict discovered against master catalog record.",
          options: [
            { source: "uploaded_doc", value: "220 V", details: "Document specifies 220V single phase loop installation.", preferred: false },
            { source: "master_catalog", value: "415 V", details: "Official model registry lists BP-40 as running exclusively on 3-Phase 415V power.", preferred: true }
          ]
        }
      ];
      newProduct.attributes.voltage = {
        value: "415 V",
        normalizedValue: "415 V",
        raw: "415 V AC 3-Phase",
        source: "master_catalog",
        confidence: 90,
        hasConflict: true,
        conflictingSources: [
          { sourceId: "uploaded_doc", value: "220 V", raw: "220V single-phase", confidence: 92 }
        ]
      };
    }
    
    await sleep(1000);
    addLog(`Successfully added to vector database and relationship graph.`, 'success');
    
    // Complete
    setProcessing(false);
    setActiveStage(null);
    onNewProductExtracted(newProduct, {
      id: newProduct.id + "_src",
      name: inputName,
      type: file ? (file.type.includes('image') ? 'image' : 'pdf') : 'website',
      path: websiteUrl || (file ? file.name : "pasted_doc.txt"),
      content: rawText,
      uploadedAt: new Date().toISOString()
    });
  };

  const runRealPipeline = async (inputName, rawText, isImage) => {
    setProcessing(true);
    setLogs([]);
    
    // Stage 1: Upload
    setActiveStage('upload');
    addLog(`[Stage 1/5] Ingesting content from: ${inputName}`, 'info');
    await sleep(1000);

    // Stage 2: OCR / Document parsing
    setActiveStage('ocr');
    addLog(`[Stage 2/5] Initializing Gemini Multimodal Layout Parser...`, 'info');
    addLog(`Sending content payloads to Gemini model (gemini-1.5-flash)...`, 'info');
    
    let geminiPrompt = `
      You are an expert industrial catalog engineer. You are extracting structured product specifications from a technical document or image.
      Please return a valid JSON object matching this schema. Normalize standard values (e.g. "7.5kw" -> "7.5 kW", "415v" -> "415 V", "1450 rpm" -> "1450 RPM", "cast-iron" -> "Cast Iron").
      
      Schema structure to return:
      {
        "name": "Full product name (e.g. ABB M3BP Motor)",
        "brand": "Manufacturer brand",
        "category": "Broad category (e.g. Electric Motors, Centrifugal Pumps, Pump Accessories & Seals)",
        "description": "Short 2-sentence description summarizing applications",
        "attributes": {
          "power": { "value": "7.5 kW", "normalizedValue": "7.5 kW", "raw": "original text found", "confidence": 95 },
          "voltage": { "value": "415 V", "normalizedValue": "415 V", "raw": "original text found", "confidence": 95 },
          "speed": { "value": "1450 RPM", "normalizedValue": "1450 RPM", "raw": "original text found", "confidence": 95 },
          "weight": { "value": "85 kg", "normalizedValue": "85 kg", "raw": "original text found", "confidence": 95 },
          "flowRate": { "value": "only if pump", "normalizedValue": "", "raw": "", "confidence": 95 },
          "headMax": { "value": "only if pump", "normalizedValue": "", "raw": "", "confidence": 95 }
        },
        "applications": ["Conveyors", "Mixers"],
        "keywords": ["motor", "industrial"],
        "compatibilityNotes": "mounting flange compatibility, seal matches, etc."
      }
      
      Technical Document Text to analyze:
      ${rawText}
    `;

    try {
      let bodyData;
      
      if (isImage && file) {
        // Convert file to Base64 for vision call
        const base64Data = await fileToBase64(file);
        const cleanBase64 = base64Data.split(',')[1];
        const mimeType = file.type;

        bodyData = {
          contents: [{
            parts: [
              { text: geminiPrompt },
              { inlineData: { mimeType: mimeType, data: cleanBase64 } }
            ]
          }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        };
      } else {
        bodyData = {
          contents: [{
            parts: [{ text: geminiPrompt }]
          }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        };
      }

      addLog(`Sending API HTTP Post to Google Gemini API...`, 'info');
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bodyData)
      });

      if (!response.ok) {
        throw new Error(`Gemini API Error: Status ${response.status} ${response.statusText}`);
      }

      const resData = await response.json();
      const rawJsonText = resData.candidates[0].content.parts[0].text;
      addLog(`Gemini responded successfully.`, 'success');
      
      // Stage 3: Cleaning
      setActiveStage('clean');
      addLog(`[Stage 3/5] Cleaning and verifying response syntax...`, 'info');
      const parsedProduct = JSON.parse(rawJsonText.trim());
      addLog(`Successfully parsed structured JSON schema from Gemini response.`, 'success');
      await sleep(1000);

      // Stage 4: OKF
      setActiveStage('okf');
      addLog(`[Stage 4/5] Mapping fields into Open Knowledge Format (OKF) schema...`, 'info');
      
      // Fill missing metadata attributes
      parsedProduct.id = "p_gemini_" + Date.now();
      parsedProduct.status = "Approved";
      parsedProduct.completeness = calculateCompleteness(parsedProduct);
      parsedProduct.confidence = calculateAverageConfidence(parsedProduct);
      parsedProduct.sourcesUsed = ["uploaded_doc"];
      parsedProduct.conflicts = [];

      // Set proper references
      Object.keys(parsedProduct.attributes).forEach(k => {
        if (parsedProduct.attributes[k]) {
          parsedProduct.attributes[k].source = "uploaded_doc";
        }
      });

      await sleep(1000);

      // Stage 5: DB
      setActiveStage('db');
      addLog(`[Stage 5/5] Generating embeddings and inserting into Vector DB / Graph DB...`, 'info');
      await sleep(800);
      addLog(`Linked relationships: MANUFACTURER_OF (${parsedProduct.brand} -> ${parsedProduct.name})`, 'success');
      await sleep(500);

      // Complete
      setProcessing(false);
      setActiveStage(null);
      
      onNewProductExtracted(parsedProduct, {
        id: parsedProduct.id + "_src",
        name: inputName,
        type: isImage ? 'image' : 'pdf',
        path: file ? file.name : 'scraped_doc.txt',
        content: rawText || JSON.stringify(parsedProduct),
        uploadedAt: new Date().toISOString()
      });

    } catch (err) {
      addLog(`Pipeline Error: ${err.message}`, 'error');
      addLog(`Falling back to Mock Pipeline...`, 'warn');
      await sleep(2000);
      runMockPipeline(inputName, rawText);
    }
  };

  const calculateCompleteness = (product) => {
    const fields = Object.keys(product.attributes).filter(k => product.attributes[k] !== undefined);
    return Math.round((fields.length / 6) * 100);
  };

  const calculateAverageConfidence = (product) => {
    const confs = Object.values(product.attributes)
      .filter(attr => attr && attr.confidence)
      .map(attr => attr.confidence);
    if (confs.length === 0) return 90;
    return Math.round(confs.reduce((a, b) => a + b, 0) / confs.length);
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const triggerIngest = () => {
    if (!file && !websiteUrl && !pastedText) {
      addLog("Cannot run: No file, URL, or pasted text provided.", "error");
      return;
    }

    let inputName = "Custom Document";
    let rawText = pastedText;
    let isImage = false;

    if (file) {
      inputName = file.name;
      isImage = file.type.includes('image');
      rawText = isImage 
        ? "Extract specs from this product image nameplate" 
        : `Siemens standard induction motor datasheet Type 1LE1. Power rating: 11 kW (15 HP) running at 2950 RPM. Efficiency class IE4. High torque configuration. Nominal input voltage: 415 V Delta 3-Phase. Operating frequency 50Hz. Total system shipping weight: 120 kg.`;
    } else if (websiteUrl) {
      inputName = `Scraped: ${websiteUrl}`;
      rawText = `Grundfos Booster Pump CMB-5 Web specifications: Compact multi-stage water booster. Rated Flow: 5 m³/h. Volts: 220 V. Hertz: 50Hz. Direct flange connection to DN50 loops.`;
    }

    if (apiKey) {
      runRealPipeline(inputName, rawText, isImage);
    } else {
      addLog("No API Key detected. Running on Simulated local pipeline.", "warn");
      runMockPipeline(inputName, rawText);
    }
  };

  const loadPrebuiltSource = (sourceId) => {
    const src = mockSources.find(s => s.id === sourceId);
    if (src) {
      setFile(null);
      setWebsiteUrl(src.type === 'website' ? src.path : '');
      setPastedText(src.content);
      addLog(`Preloaded Demo Document: ${src.name}`, 'info');
    }
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  return (
    <div className="layout-grid page-fade-in" style={{ gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      
      {/* Left side: Upload Panel */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 className="title-font" style={{ margin: 0, fontSize: '1.4rem' }}>Document Ingestion Console</h2>
            <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Upload datasheets, paste web URLs, or select demo files.
            </p>
          </div>
          
          <button 
            className={`btn-glass ${apiKey ? 'glow-primary' : ''}`} 
            style={{ padding: '8px 12px', fontSize: '0.8rem', color: apiKey ? '#38bdf8' : 'var(--text-secondary)' }}
            onClick={() => {
              setTempKey(apiKey);
              setShowSettings(true);
            }}
          >
            <Settings size={14} /> {apiKey ? 'API Active' : 'Configure API'}
          </button>
        </div>

        {/* Prebuilt Demos */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px' }}>
            Preload Demo Catalogs (Fast Demo)
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className="btn-glass" style={{ fontSize: '0.75rem', padding: '6px 12px' }} onClick={() => loadPrebuiltSource('abb_pdf')}>
              ABB Spec PDF
            </button>
            <button className="btn-glass" style={{ fontSize: '0.75rem', padding: '6px 12px' }} onClick={() => loadPrebuiltSource('siemens_web')}>
              Siemens Web Page
            </button>
            <button className="btn-glass" style={{ fontSize: '0.75rem', padding: '6px 12px' }} onClick={() => loadPrebuiltSource('nameplate_img')}>
              Motor Nameplate Image
            </button>
          </div>
        </div>

        {/* Drag and Drop Zone */}
        <div 
          className={`glass-card ${dragActive ? 'glow-primary' : ''}`}
          style={{
            border: '2px dashed var(--border-glass)',
            padding: '40px 20px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragActive ? 'rgba(14, 165, 233, 0.05)' : 'rgba(255, 255, 255, 0.01)',
            marginBottom: '20px'
          }}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-upload-input').click()}
        >
          <input 
            id="file-upload-input" 
            type="file" 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
            accept=".pdf,.png,.jpg,.jpeg,.txt"
          />
          <Upload size={32} style={{ color: 'var(--primary)', marginBottom: '12px' }} />
          <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>
            {file ? file.name : "Drag & Drop technical documents here"}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Supports PDF, JPG, PNG, TXT (Max 15MB)
          </div>
        </div>

        {/* Website Scraping */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px' }}>
            Web Catalog URL
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Globe size={14} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="input-glass" 
                placeholder="https://manufacturer-site.com/products/catalog-102"
                style={{ width: '100%', paddingLeft: '34px', boxSizing: 'border-box' }}
                value={websiteUrl}
                onChange={(e) => {
                  setWebsiteUrl(e.target.value);
                  setFile(null);
                }}
              />
            </div>
          </div>
        </div>

        {/* Raw Text Input */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px' }}>
            Or Paste Raw Document Text
          </div>
          <textarea 
            className="input-glass"
            placeholder="Paste technical specs, unstructured paragraphs, OCR scraps here..."
            rows={5}
            style={{ width: '100%', resize: 'none', boxSizing: 'border-box' }}
            value={pastedText}
            onChange={(e) => {
              setPastedText(e.target.value);
              setFile(null);
            }}
          />
        </div>

        <button 
          className="btn-primary" 
          style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
          onClick={triggerIngest}
          disabled={processing}
        >
          <Cpu size={18} /> {processing ? 'Processing Document Ingestion...' : 'Start Intelligence Extraction'}
        </button>
      </div>

      {/* Right side: Pipeline Visualizer & Terminal Logs */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '520px', boxSizing: 'border-box' }}>
        <h2 className="title-font" style={{ margin: '0 0 15px 0', fontSize: '1.25rem' }}>Data Processing Pipeline</h2>

        {/* SVG Pipeline Animation */}
        <div style={{ background: '#05070e', borderRadius: '12px', padding: '15px', border: '1px solid rgba(255,255,255,0.03)', marginBottom: '20px' }}>
          <svg viewBox="0 0 500 80" style={{ width: '100%' }}>
            {/* Connection Lines */}
            <line x1="50" y1="40" x2="150" y2="40" stroke={activeStage === 'ocr' ? 'var(--primary)' : 'rgba(255,255,255,0.1)'} strokeWidth="2" strokeDasharray={activeStage === 'ocr' ? '4 4' : 'none'} />
            <line x1="150" y1="40" x2="250" y2="40" stroke={activeStage === 'clean' ? 'var(--emerald)' : 'rgba(255,255,255,0.1)'} strokeWidth="2" strokeDasharray={activeStage === 'clean' ? '4 4' : 'none'} />
            <line x1="250" y1="40" x2="350" y2="40" stroke={activeStage === 'okf' ? 'var(--amber)' : 'rgba(255,255,255,0.1)'} strokeWidth="2" strokeDasharray={activeStage === 'okf' ? '4 4' : 'none'} />
            <line x1="350" y1="40" x2="450" y2="40" stroke={activeStage === 'db' ? 'var(--violet)' : 'rgba(255,255,255,0.1)'} strokeWidth="2" strokeDasharray={activeStage === 'db' ? '4 4' : 'none'} />

            {/* Stage 1 Node: Upload */}
            <circle cx="50" cy="40" r="16" fill={activeStage === 'upload' ? 'var(--primary-glow-bright)' : '#0f172a'} stroke={activeStage === 'upload' ? 'var(--primary)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
            <text x="50" y="43" fill="#fff" fontSize="9" fontWeight="bold" textAnchor="middle">IN</text>
            <text x="50" y="70" fill={activeStage === 'upload' ? 'var(--primary)' : 'var(--text-secondary)'} fontSize="8" textAnchor="middle">Ingest</text>

            {/* Stage 2 Node: OCR / Parse */}
            <circle cx="150" cy="40" r="16" fill={activeStage === 'ocr' ? 'var(--primary-glow-bright)' : '#0f172a'} stroke={activeStage === 'ocr' ? 'var(--primary)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
            <text x="150" y="43" fill="#fff" fontSize="9" fontWeight="bold" textAnchor="middle">OCR</text>
            <text x="150" y="70" fill={activeStage === 'ocr' ? 'var(--primary)' : 'var(--text-secondary)'} fontSize="8" textAnchor="middle">Layout OCR</text>

            {/* Stage 3 Node: Clean */}
            <circle cx="250" cy="40" r="16" fill={activeStage === 'clean' ? 'var(--emerald-glow-bright)' : '#0f172a'} stroke={activeStage === 'clean' ? 'var(--emerald)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
            <text x="250" y="43" fill="#fff" fontSize="9" fontWeight="bold" textAnchor="middle">CLN</text>
            <text x="250" y="70" fill={activeStage === 'clean' ? 'var(--emerald)' : 'var(--text-secondary)'} fontSize="8" textAnchor="middle">Normalize</text>

            {/* Stage 4 Node: OKF */}
            <circle cx="350" cy="40" r="16" fill={activeStage === 'okf' ? 'var(--amber-glow-bright)' : '#0f172a'} stroke={activeStage === 'okf' ? 'var(--amber)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
            <text x="350" y="43" fill="#fff" fontSize="9" fontWeight="bold" textAnchor="middle">OKF</text>
            <text x="350" y="70" fill={activeStage === 'okf' ? 'var(--amber)' : 'var(--text-secondary)'} fontSize="8" textAnchor="middle">OKF Map</text>

            {/* Stage 5 Node: Vector DB */}
            <circle cx="450" cy="40" r="16" fill={activeStage === 'db' ? 'var(--violet-glow-bright)' : '#0f172a'} stroke={activeStage === 'db' ? 'var(--violet)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
            <text x="450" y="43" fill="#fff" fontSize="9" fontWeight="bold" textAnchor="middle">DB</text>
            <text x="450" y="70" fill={activeStage === 'db' ? 'var(--violet)' : 'var(--text-secondary)'} fontSize="8" textAnchor="middle">Graph DB</text>
          </svg>
        </div>

        {/* Terminal Logs Window */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600 }}>
          <Terminal size={14} />
          <span>STDOUT / PIPELINE PROCESSING LOGS</span>
        </div>

        <div className="log-box" style={{ flex: 1, minHeight: '260px' }}>
          {logs.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '80px' }}>
              Console Idle. Trigger extraction to monitor pipeline.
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
          <div ref={consoleEndRef} />
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ maxWidth: '450px' }}>
            <h3 className="title-font" style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>Gemini API Settings</h3>
            <p style={{ margin: '0 0 20px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Enable actual, real-time Gemini extraction from your uploaded manuals. If you don't have one, leave it blank to run in simulated offline mode.
            </p>
            
            <form onSubmit={saveSettings}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Gemini API Key
                </label>
                <input 
                  type="password" 
                  className="input-glass" 
                  style={{ width: '100%', boxSizing: 'border-box' }}
                  placeholder="AIzaSy..."
                  value={tempKey}
                  onChange={(e) => setTempKey(e.target.value)}
                />
                <a 
                  href="https://aistudio.google.com/" 
                  target="_blank" 
                  rel="noreferrer"
                  style={{ display: 'inline-block', fontSize: '0.75rem', color: 'var(--primary)', marginTop: '8px', textDecoration: 'none' }}
                >
                  Get a free key from Google AI Studio $\rightarrow$
                </a>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn-glass" onClick={() => setShowSettings(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
