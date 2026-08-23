# ApexCatalog AI 🚀
### Industrial Product Intelligence & GraphRAG Command Center

**ApexCatalog AI** is a state-of-the-art product intelligence platform designed for the industrial supply chain. It automates the extraction, cleaning, and structuring of fragmented product information (datasheets, websites, manuals, and nameplates) into a unified **Product Knowledge Graph (PKG)**, utilizing **Hybrid GraphRAG** for hallucination-free specification queries.

---

## 📌 The Problem
Industrial manufacturers manage thousands of complex product records scattered across PDFs, websites, legacy databases, and images. 
1. **Manual Entry Errors**: Onboarding catalog data manually is slow and has a **15% average error rate**. A wrong voltage or flow rate spec can lead to equipment damage, order returns, or safety incidents.
2. **Scattered Formats**: Technical documents contain tables, drawings, and nameplates that normal text-based AI cannot extract correctly.
3. **Data Discrepancies**: Different sources (e.g., public websites vs. engineering datasheets) often contradict each other.

## 💡 The Solution: ApexCatalog AI
ApexCatalog AI implements an end-to-end pipeline to ingest raw data and deliver commerce-ready structured schemas:
*   **Multimodal Layout Parsing**: Uses Gemini 1.5 Flash to parse nameplates, schematics, and tabular PDF structures directly, bypassing traditional fragile OCR.
*   **Unit Normalization**: Standardizes mismatched units (e.g., `7.5kw` and `7.5 Kilowatt` $\rightarrow$ `7.5 kW`).
*   **Product Knowledge Graph (PKG)**: Models data as a network of nodes (Products, Brands, Specs) and relations (`COMPATIBLE_WITH`, `SPARE_PART_OF`), preventing flat table limitations.
*   **Human-in-the-Loop Validation**: Flags source conflicts (e.g., Catalog 415V vs Web 220V) and gives catalog managers a one-click override dashboard.
*   **Hybrid GraphRAG Engine**: Routes search intents to query exact numeric specs from the Graph database while parsing semantic context from vector indexes.

---

## 🏗️ System Architecture

```mermaid
graph TD
    classDef ingest fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef engine fill:#022c22,stroke:#34d399,stroke-width:2px,color:#fff;
    classDef graph fill:#451a03,stroke:#fbbf24,stroke-width:2px,color:#fff;
    classDef ui fill:#3b0764,stroke:#c084fc,stroke-width:2px,color:#fff;

    Upload["User Ingest<br>(PDF/Image/Web Text)"]:::ingest
    Multimodal["Multimodal Layout Parser<br>(Gemini Vision & Layout-Aware OCR)"]:::ingest
    Cleaning["Normalization Agent<br>(e.g. 7.5kw -> 7.5 kW)"]:::ingest

    subgraph PKG [Product Knowledge Graph PKG]
        OKFNodes["Entities & Specs<br>(Product, Brand, Specs)"]:::graph
        Relations["Relationships<br>(COMPATIBLE_WITH, SPARE_PART_OF)"]:::graph
        GraphStore["Graph Knowledge Store<br>(JSON-LD / Client Node-Link Map)"]:::graph
        VectorStore["Vector Database<br>(Semantic Embeddings)"]:::graph
    end

    subgraph RAG [Hybrid GraphRAG Engine]
        QueryRouter["LLM Query Router / Parser"]:::engine
        SemanticSearch["Vector Search<br>(Concepts & Descriptions)"]:::engine
        GraphTraversal["Graph Search & Filter<br>(Exact Specs & Compatibilities)"]:::engine
        LLMReason["LLM Synthesis & Explanation"]:::engine
    end

    ConflictVal["Entity & Spec Validator<br>(Conflict Resolution Agent)"]:::engine
    Enrich["Catalog Enrichment Agent"]:::engine

    Dashboard["Catalog Command Dashboard"]:::ui
    GraphUI["Interactive Product Graph Visualizer"]:::ui
    ExportAPI["JSON/CSV Export Engine"]:::ui

    Upload --> Multimodal
    Multimodal --> Cleaning
    Cleaning --> OKFNodes
    OKFNodes --> GraphStore
    OKFNodes --> VectorStore
    Relations --> GraphStore

    QueryRouter --> SemanticSearch
    QueryRouter --> GraphTraversal
    SemanticSearch --> GraphStore
    GraphTraversal --> GraphStore
    GraphStore --> LLMReason
    VectorStore --> LLMReason

    GraphStore --> ConflictVal
    GraphStore --> Enrich
    
    ConflictVal --> Dashboard
    Enrich --> Dashboard
    LLMReason --> Dashboard
    GraphStore --> GraphUI
    Dashboard --> ExportAPI
```

---

## ⚡ Tech Stack & Technologies Used
1. **Frontend Core**: React 18, Vite.
2. **Icons & Charts**: `lucide-react`, `recharts` for catalog data health dashboards.
3. **Graph Rendering**: Custom HTML5 Canvas physics-based spring layout engine for relationship mapping.
4. **AI Orchestrator**: Directly calls **Google Gemini 1.5 Flash** endpoint (Multimodal, Layout-Aware OCR, and JSON-schema formatting).
5. **Database / Storage**: Client-side Graph Store & Vector Chunk Index synchronized to `localStorage`.

---

## 💻 Local Setup Instructions

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/chandu1165/ApexCatalog-AI.git
   cd ApexCatalog-AI
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Boot the development server:
   ```bash
   npm run dev
   ```
4. Open **http://localhost:5173** in your browser.

---

## 📖 Step-by-Step Evaluator Demo Guide

When evaluating this prototype, follow this script to see the unique capabilities:

### Step 1: Resolve a Technical Conflict (Data Quality)
*   On the **Catalog Overview** tab, select the **Siemens WP-20 Centrifugal Pump** marked in red as **Conflicted**.
*   View the discrepancy banner: The corporate webpage lists **220 V**, while the engineering PDF specifies **415 V**.
*   Select the 415 V PDF option. The product status immediately resolves to **Approved**, correcting the master record.

### Step 2: Extract from Nameplate (Multimodal Ingestion)
*   Go to **Ingestion Pipeline**.
*   In the demo section, click **Motor Nameplate Image** (preloads nameplate OCR details) and hit **Start Intelligence Extraction**.
*   Watch the animated SVG architecture chart trace the active processing nodes, while the terminal outputs text standardization logs.
*   Once finished, it saves the new item to the database, auto-links the motor brand relationships, and opens the editor.

### Step 3: Explore relationships (Product Knowledge Graph)
*   Go to **PKG Graph Visualizer**.
*   Hover over the nodes (products/documents) to watch the compatibility linkages (`COMPATIBLE_WITH`, `SPARE_PART_OF`) glow.
*   Click nodes to filter connections and inspect specs.

### Step 4: Run a Hybrid Query (GraphRAG)
*   Go to **Semantic GraphRAG**.
*   Enter a query: *"Find motors compatible with the Siemens pump."*
*   Notice the logs: The RAG engine extracts filters, matches vector chunks, walks graph nodes, and compiles the final cited response using Gemini.
