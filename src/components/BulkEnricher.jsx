import React, { useState, useEffect, useRef } from 'react';
import { Upload, CheckCircle, Database, Play, AlertCircle, RefreshCw, Download, FileText } from 'lucide-react';

export default function BulkEnricher({ apiKey }) {
  const [file, setFile] = useState(null);
  const [csvData, setCsvData] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, loaded, processing, done, error
  const [progress, setProgress] = useState(0);
  const [currentRow, setCurrentRow] = useState(0);
  const [logs, setLogs] = useState([]);
  const [enrichedRows, setEnrichedRows] = useState([]);
  const [csvDownloadUrl, setCsvDownloadUrl] = useState(null);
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

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      addLog(`File uploaded: ${selectedFile.name}`, 'info');
      parseCSV(selectedFile);
    }
  };

  // Simple CSV parser
  const parseCSV = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        if (lines.length < 2) {
          throw new Error("CSV file must contain a header row and at least one data row.");
        }
        
        // Parse headers (handling simple quotes)
        const headers = parseCSVLine(lines[0]);
        const rows = [];
        
        for (let i = 1; i < lines.length; i++) {
          const values = parseCSVLine(lines[i]);
          if (values.length === headers.length) {
            const rowObj = {};
            headers.forEach((h, idx) => {
              rowObj[h.trim()] = values[idx];
            });
            rows.push(rowObj);
          }
        }
        
        setCsvData(rows);
        setStatus('loaded');
        addLog(`Successfully parsed CSV. Found ${rows.length} valid product rows.`, 'success');
      } catch (err) {
        addLog(`Error parsing CSV: ${err.message}`, 'error');
        setStatus('error');
      }
    };
    reader.readAsText(file);
  };

  const parseCSVLine = (text) => {
    const result = [];
    let insideQuote = false;
    let entry = '';
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if (char === ',' && !insideQuote) {
        result.push(entry.replace(/^"|"$/g, '').trim());
        entry = '';
      } else {
        entry += char;
      }
    }
    result.push(entry.replace(/^"|"$/g, '').trim());
    return result;
  };

  const startEnrichment = async () => {
    if (csvData.length === 0) return;
    setStatus('processing');
    setProgress(0);
    setCurrentRow(0);
    setEnrichedRows([]);
    setLogs([]);
    
    addLog(`Starting batch enrichment of ${csvData.length} records...`, 'info');
    if (!apiKey) {
      addLog("No Gemini API key supplied in sidebar. Running in simulated demo mode...", "warn");
    } else {
      addLog("Active Gemini API Key detected. Performing real LLM data extraction...", "success");
    }

    const processed = [];
    
    for (let i = 0; i < csvData.length; i++) {
      setCurrentRow(i + 1);
      const row = csvData[i];
      const partNum = row.Mfg_Part_Num || row.PART_NUMBER || 'UNKNOWN';
      const desc = row.Part_Desc || row.Part_Description || '';
      const manuf = row.Part_Manuf || row.Manufacturer || '';

      addLog(`[${i+1}/${csvData.length}] Enquiring details for: ${partNum} - ${desc.substring(0, 30)}...`, 'info');
      
      let result = null;
      try {
        if (apiKey) {
          result = await callGeminiApi(partNum, desc, manuf);
          addLog(`  --> Successful extraction from Gemini API.`, 'success');
        } else {
          // Simulate latency
          await sleep(1000 + Math.random() * 800);
          result = generateMockDetails(partNum, desc, manuf);
          addLog(`  --> Simulated extraction successful.`, 'success');
        }
      } catch (err) {
        addLog(`  --> Error enriching row: ${err.message}. Saving baseline.`, 'error');
        result = createBaselineRow(row);
      }

      processed.push(mapJsonToCsvHeaders(result, row));
      setEnrichedRows([...processed]);
      setProgress(Math.round(((i + 1) / csvData.length) * 100));
      
      // Delay to avoid API rate limits
      await sleep(apiKey ? 2500 : 200);
    }
    
    // Compile Final CSV Output
    const csvContent = compileCsvOutput(processed);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    setCsvDownloadUrl(url);
    
    setStatus('done');
    addLog("Batch processing complete! Your enriched catalog CSV is ready for download.", "success");
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const callGeminiApi = async (partNum, desc, manuf) => {
    const prompt = `
      You are an expert industrial product specification scraper. Given this item:
      Part Number: ${partNum}
      Description: ${desc}
      Manufacturer: ${manuf}

      Fill out the detailed catalog details and specifications. Respond ONLY with a valid JSON object:
      {
        "MFR_URL": "Manufacturer official site link or null",
        "Dept": "Appliances/Tools/Building Materials/Electrical/Safety/Hardware",
        "Class": "Product class category",
        "Fine": "Subclass type",
        "MANUFACTURER_NAME": "Standard manufacturer name",
        "BRAND_NAME": "Brand name, e.g. FRIGIDAIRE®, DEWALT®",
        "Classpath": "Dept > Class > Fine path string",
        "SHORT_DESC": "Clean 1-sentence description",
        "LONG_DESC1": "Detailed specifications paragraph",
        "FEATURES": ["Feature 1", "Feature 2", "Feature 3"],
        "ATTRIBUTES": [
          {"label": "Voltage Rating", "value": "120", "uom": "V"},
          {"label": "Amperage Rating", "value": "15", "uom": "A"},
          {"label": "Grit", "value": "220", "uom": "Grit"}
        ]
      }
    `;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!response.ok) throw new Error(`Gemini API responded with status ${response.status}`);
    const data = await response.json();
    return JSON.parse(data.candidates[0].content.parts[0].text.trim());
  };

  const generateMockDetails = (partNum, desc, manuf) => {
    // Generate intelligent mock information based on product type
    const lowerDesc = desc.toLowerCase();
    let dept = 'Tools';
    let pClass = 'Abrasives';
    let fine = 'Sanding Belts';
    let brand = 'Diablo';
    
    if (lowerDesc.includes('dishwasher')) {
      dept = 'Appliances';
      pClass = 'Large Appliances';
      fine = 'Dishwashers';
      brand = lowerDesc.includes('frigidaire') ? 'FRIGIDAIRE®' : (lowerDesc.includes('ge') ? 'GE®' : 'Whirlpool®');
    } else if (lowerDesc.includes('dryer')) {
      dept = 'Appliances';
      pClass = 'Large Appliances';
      fine = 'Dryers';
      brand = 'Speed Queen®';
    } else if (lowerDesc.includes('laser')) {
      dept = 'Tools';
      pClass = 'Measuring Tools';
      fine = 'Lasers';
      brand = 'DEWALT®';
    } else if (lowerDesc.includes('deck') || lowerDesc.includes('decking')) {
      dept = 'Building Materials';
      pClass = 'Decking';
      fine = 'PVC Decking';
      brand = lowerDesc.includes('trex') ? 'Trex®' : 'TimberTech®';
    }

    return {
      MFR_URL: `https://www.google.com/search?q=${partNum}`,
      Dept: dept,
      Class: pClass,
      Fine: fine,
      MANUFACTURER_NAME: brand.replace('®', '') + ' Industries',
      BRAND_NAME: brand,
      Classpath: `${dept} > ${pClass} > ${fine}`,
      SHORT_DESC: `Premium quality ${desc} designed for trade professionals.`,
      LONG_DESC1: `Heavy-duty ${desc} built to last and engineered for maximum durability under continuous load.`,
      FEATURES: [
        "Superior build quality for long-lasting usage",
        "Standard dimensions for direct drop-in replacement",
        "Engineered using high-strength composite materials"
      ],
      ATTRIBUTES: [
        { label: "Voltage Rating", value: "120", uom: "V" },
        { label: "Country Of Origin", value: "USA", uom: "" }
      ]
    };
  };

  const createBaselineRow = (row) => {
    return {
      MFR_URL: '',
      Dept: 'Catalog',
      Class: 'General',
      Fine: 'Unclassified',
      MANUFACTURER_NAME: row.Part_Manuf || 'Unknown',
      BRAND_NAME: row.E1_Brand || 'Unbranded',
      Classpath: 'Catalog > General > Unclassified',
      SHORT_DESC: row.Part_Desc,
      LONG_DESC1: row.Part_Desc,
      FEATURES: [],
      ATTRIBUTES: []
    };
  };

  const mapJsonToCsvHeaders = (jsonDetails, originalRow) => {
    const row = {};
    
    // Fill all output headers empty initially
    getExpectedHeaders().forEach(h => {
      row[h] = '';
    });

    // Populate original columns
    row['Mfg_Part_Num'] = originalRow.Mfg_Part_Num || '';
    row['Part_Desc'] = originalRow.Part_Desc || '';
    row['E1_Brand'] = originalRow.E1_Brand || '';
    row['Unilog_Brand'] = originalRow.Unilog_Brand || '';
    row['DIB_Brand'] = originalRow.DIB_Brand || '';
    row['Part_Manuf'] = originalRow.Part_Manuf || '';

    if (!jsonDetails) return row;

    // Populate enriched columns
    row['MFR URL'] = jsonDetails.MFR_URL || '';
    row['Dept'] = jsonDetails.Dept || '';
    row['Class'] = jsonDetails.Class || '';
    row['Fine'] = jsonDetails.Fine || '';
    row['MANUFACTURER_NAME'] = jsonDetails.MANUFACTURER_NAME || '';
    row['BRAND_NAME'] = jsonDetails.BRAND_NAME || '';
    row['TRADE_NAME'] = jsonDetails.TRADE_NAME || '';
    row['MANUFACTURER_PART_NUMBER'] = originalRow.Mfg_Part_Num || '';
    row['Classpath'] = jsonDetails.Classpath || '';
    row['SHORT_DESC'] = jsonDetails.SHORT_DESC || '';
    row['LONG_DESC1'] = jsonDetails.LONG_DESC1 || '';
    row['MOBILE_DESC'] = originalRow.Part_Desc || '';
    row['INVOICE_DESC'] = originalRow.Part_Desc ? originalRow.Part_Desc.toUpperCase() : '';
    
    // Features
    const features = jsonDetails.FEATURES || [];
    features.forEach((feat, idx) => {
      if (idx < 20) {
        row[`ITEM_FEATURES_${idx+1}`] = feat;
      }
    });

    // Attributes
    const attributes = jsonDetails.ATTRIBUTES || [];
    attributes.forEach((attr, idx) => {
      if (idx < 50) {
        row[`ATTRIBUTE_LABEL ${idx+1}`] = attr.label || '';
        row[`ATTRIBUTE_VALUE ${idx+1}`] = attr.value || '';
        row[`ATTRIBUTE_UOM ${idx+1}`] = attr.uom || '';
      }
    });

    row['Selling Qty'] = '1';
    row['Selling UOM'] = 'EA';
    row['Discontinued'] = 'No';
    row['Actual Image (Yes/No)'] = 'Yes';
    
    return row;
  };

  const getExpectedHeaders = () => {
    const headers = [
      'MFR URL', 'Ref URL 1', 'Ref URL 2', 'Ref URL 3', 'Ref URL 4', 'Ref URL 5', 'PART_NUMBER', 
      'Dept', 'Class', 'Fine', 'SKU - MY_PART_NUMBER', 'Mfg_Part_Num', 'Part_Desc', 'E1_Brand', 
      'Unilog_Brand', 'DIB_Brand', 'Part_Manuf', 'MANUFACTURER_NAME', 'BRAND_NAME', 'TRADE_NAME', 
      'MANUFACTURER_PART_NUMBER', 'ALTERNATE_PART_NUMBER', 'Classpath', 'MOBILE_DESC', 'INVOICE_DESC', 
      'SHORT_DESC', 'LONG_DESC1', 'RETAIL_DESC', 'MARKETING_DESCRIPTION',
      'ITEM_FEATURES_1', 'ITEM_FEATURES_2', 'ITEM_FEATURES_3', 'ITEM_FEATURES_4', 'ITEM_FEATURES_5', 
      'ITEM_FEATURES_6', 'ITEM_FEATURES_7', 'ITEM_FEATURES_8', 'ITEM_FEATURES_9', 'ITEM_FEATURES_10', 
      'ITEM_FEATURES_11', 'ITEM_FEATURES_12', 'ITEM_FEATURES_13', 'ITEM_FEATURES_14', 'ITEM_FEATURES_15', 
      'ITEM_FEATURES_16', 'ITEM_FEATURES_17', 'ITEM_FEATURES_18', 'ITEM_FEATURES_19', 'ITEM_FEATURES_20', 
      'With', 'Standard/Approvals', 'Prop 65', 'Application', 'Includes', 'Product Name'
    ];
    
    for (let i = 1; i <= 50; i++) {
      headers.push(`ATTRIBUTE_LABEL ${i}`);
      headers.push(`ATTRIBUTE_VALUE ${i}`);
      headers.push(`ATTRIBUTE_UOM ${i}`);
    }

    headers.push(
      'UPC', 'EAN', 'GTIN', 'UNSPSC', 'Warranty', 'List Price', 'Selling Qty', 'Selling UOM', 
      'Standard Packaging Information', 'LENGTH', 'LENGTH_UOM', 'HEIGHT', 'HEIGHT_UOM', 'WIDTH', 
      'WIDTH_UOM', 'WEIGHT', 'WEIGHT_UOM', 'VOLUME', 'VOLUME_UOM', 'Product Image', 
      'Alternate Image 1', 'Alternate Image 2', 'Alternate Image 3', 'Alternate Image 4', 
      'SDS', 'SDS_1', 'Warranty Information', 'Catalog', 'Specification Sheet', 
      'Instruction/Installation Manual', 'Service Manual', 'Owners/User Manual', 'Line Drawing', 
      'MTR', 'RoHS', 'Full Engineering Drawing', 'Energy Star Guide', 'Technical Bulletin', 
      'Submittal', 'Compatibility Chart', 'Size Chart', 'Product Label/Insert', 'Video Link', 
      'Video Link 1', 'Country Of Origin', 'Discontinued', 'Actual Image (Yes/No)'
    );
    
    return headers;
  };

  const compileCsvOutput = (rows) => {
    const headers = getExpectedHeaders();
    let csv = headers.map(h => `"${h}"`).join(',') + '\n';
    
    rows.forEach(row => {
      const line = headers.map(h => {
        const val = row[h] ? row[h].toString().replace(/"/g, '""') : '';
        return `"${val}"`;
      });
      csv += line.join(',') + '\n';
    });
    
    return csv;
  };

  return (
    <div className="layout-grid page-fade-in" style={{ gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      
      {/* File Upload & Control Panel */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h2 className="title-font" style={{ margin: '0 0 8px 0', fontSize: '1.4rem' }}>Bulk CSV Product Enricher</h2>
        <p style={{ margin: '0 0 24px 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Upload a raw catalog CSV containing manufacturing part numbers. The engine will query Gemini to fill standard attributes, dimensions, and marketing details matching your Hackathon target schema.
        </p>

        {/* Drag and Drop Zone */}
        <div 
          className="glass-card"
          style={{
            border: '2px dashed var(--border-glass)',
            padding: '30px 20px',
            textAlign: 'center',
            cursor: 'pointer',
            background: 'rgba(255, 255, 255, 0.01)',
            marginBottom: '24px'
          }}
          onClick={() => document.getElementById('csv-upload-input').click()}
        >
          <input 
            id="csv-upload-input" 
            type="file" 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
            accept=".csv"
          />
          <Upload size={32} style={{ color: 'var(--primary)', marginBottom: '12px' }} />
          <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>
            {file ? file.name : "Choose or drag CSV file"}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Expects columns: Mfg_Part_Num, Part_Desc, Part_Manuf
          </div>
        </div>

        {/* Loaded Stats */}
        {status !== 'idle' && csvData.length > 0 && (
          <div className="glass-card" style={{ padding: '16px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>Total Loaded Rows</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>{csvData.length} items</div>
            </div>
            
            {status === 'loaded' && (
              <button className="btn-primary" onClick={startEnrichment}>
                <Play size={16} /> Run Bulk Enrichment
              </button>
            )}

            {status === 'processing' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 600 }}>
                <RefreshCw className="node-pulse" size={16} /> Processing row {currentRow}/{csvData.length}
              </div>
            )}

            {status === 'done' && (
              <a href={csvDownloadUrl} download="actual_output.csv" className="btn-primary" style={{ textDecoration: 'none', background: 'var(--emerald)' }}>
                <Download size={16} /> Download Enriched CSV
              </a>
            )}
          </div>
        )}

        {/* Progress Bar */}
        {status === 'processing' && (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
              <span>Progress Bar</span>
              <span>{progress}%</span>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', background: 'linear-gradient(to right, var(--primary), var(--violet))', width: `${progress}%` }} />
            </div>
          </div>
        )}
        
        {/* Sample output preview */}
        {enrichedRows.length > 0 && (
          <div>
            <h4 className="title-font" style={{ margin: '0 0 10px 0', fontSize: '0.95rem' }}>Output Preview ({enrichedRows.length} processed)</h4>
            <div style={{ maxHeight: '160px', overflowY: 'auto', border: '1px solid var(--border-glass)', borderRadius: '8px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-glass)' }}>
                    <th style={{ padding: '8px' }}>Part Num</th>
                    <th style={{ padding: '8px' }}>Brand</th>
                    <th style={{ padding: '8px' }}>Dept</th>
                    <th style={{ padding: '8px' }}>Class</th>
                  </tr>
                </thead>
                <tbody>
                  {enrichedRows.slice(-3).map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <td style={{ padding: '8px', color: '#fff' }}>{row.Mfg_Part_Num}</td>
                      <td style={{ padding: '8px', color: 'var(--primary)' }}>{row.BRAND_NAME}</td>
                      <td style={{ padding: '8px', color: 'var(--text-secondary)' }}>{row.Dept}</td>
                      <td style={{ padding: '8px', color: 'var(--text-muted)' }}>{row.Class}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Terminal Log Console */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '480px', boxSizing: 'border-box' }}>
        <h2 className="title-font" style={{ margin: '0 0 15px 0', fontSize: '1.25rem' }}>Process Output & Logs</h2>
        
        <div className="log-box" style={{ flex: 1, minHeight: '350px' }}>
          {logs.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '130px' }}>
              Upload CSV file and execute run to monitor batch execution logs.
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

    </div>
  );
}
