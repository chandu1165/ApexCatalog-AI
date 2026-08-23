import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def create_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.33)  # 16:9 ratio width
    prs.slide_height = Inches(7.5)   # 16:9 ratio height

    # Colors
    bg_color = RGBColor(10, 25, 47)       # Deep Slate Blue
    title_color = RGBColor(100, 255, 218) # Teal / Cyan Accent
    body_color = RGBColor(240, 240, 240)  # Light Silver White
    sub_color = RGBColor(136, 146, 176)   # Muted Blue-Gray

    blank_layout = prs.slide_layouts[6]   # blank layout to customize shapes manually

    def apply_slide_theme(slide, title_text, subtitle_text=None):
        # Set solid color background
        background = slide.background
        fill = background.fill
        fill.solid()
        fill.fore_color.rgb = bg_color

        # Add Title Box
        title_box = slide.shapes.add_textbox(Inches(0.75), Inches(0.5), Inches(11.83), Inches(1.2))
        tf = title_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title_text
        p.font.name = 'Calibri'
        p.font.size = Pt(36)
        p.font.bold = True
        p.font.color.rgb = title_color

        if subtitle_text:
            p2 = tf.add_paragraph()
            p2.text = subtitle_text
            p2.font.name = 'Calibri'
            p2.font.size = Pt(16)
            p2.font.italic = True
            p2.font.color.rgb = sub_color

    # SLIDE 1: TITLE SLIDE
    slide = prs.slides.add_slide(blank_layout)
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = bg_color

    title_box = slide.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(11.33), Inches(3.0))
    tf = title_box.text_frame
    tf.word_wrap = True
    
    p = tf.paragraphs[0]
    p.text = "ApexCatalog AI"
    p.font.name = 'Calibri'
    p.font.size = Pt(64)
    p.font.bold = True
    p.font.color.rgb = title_color
    p.alignment = PP_ALIGN.CENTER

    p2 = tf.add_paragraph()
    p2.text = "AI-Powered Product Intelligence for Industrial Commerce"
    p2.font.name = 'Calibri'
    p2.font.size = Pt(24)
    p2.font.color.rgb = body_color
    p2.alignment = PP_ALIGN.CENTER

    p3 = tf.add_paragraph()
    p3.text = "\nUniHack 2026 Submission"
    p3.font.name = 'Calibri'
    p3.font.size = Pt(16)
    p3.font.color.rgb = sub_color
    p3.alignment = PP_ALIGN.CENTER

    # SLIDE 2: TEAM DETAILS
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Team Details", "UniHack Hackathon Team Registration")
    
    body_box = slide.shapes.add_textbox(Inches(1.5), Inches(2.5), Inches(10.33), Inches(4.0))
    tf = body_box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "• Team Name: [Enter Team Name Here]"
    p.font.name = 'Calibri'
    p.font.size = Pt(28)
    p.font.color.rgb = body_color

    p2 = tf.add_paragraph()
    p2.text = "• Team Leader Name: [Enter Leader Name Here]"
    p2.font.name = 'Calibri'
    p2.font.size = Pt(28)
    p2.font.color.rgb = body_color

    p3 = tf.add_paragraph()
    p3.text = "• Members: [Enter Member Names Here]"
    p3.font.name = 'Calibri'
    p3.font.size = Pt(24)
    p3.font.color.rgb = sub_color

    # SLIDE 3: BRIEF ABOUT YOUR SOLUTION
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Brief About Your Solution", "Redefining Industrial Commerce Operations")

    body_box = slide.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(11.33), Inches(4.5))
    tf = body_box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "What is ApexCatalog AI?"
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = title_color

    bullets = [
        "ApexCatalog AI is a next-generation Product Information Management (PIM) system designed to solve the critical data gaps in industrial B2B commerce.",
        "It converts raw, sparse, and inconsistent spreadsheet lists from manufacturers into clean, fully-enriched, and structured specification databases.",
        "Utilizing a custom-built spring physics engine, it generates a visual Product Knowledge Graph (PKG) mapping compatibilities, replacements, and accessories.",
        "Integrates a semantic GraphRAG model, combining structured relational database models with unstructured user manuals to handle contextual Q&A."
    ]

    for bullet in bullets:
        p_b = tf.add_paragraph()
        p_b.text = "• " + bullet
        p_b.font.size = Pt(20)
        p_b.font.color.rgb = body_color
        p_b.space_after = Pt(12)

    # SLIDE 4: THE CORE PROBLEM QUESTIONS
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Enrichment, Accuracy & Scalability", "Responding to Core Product Challenges")

    # Column 1: Enrichment & Accuracy
    col1 = slide.shapes.add_textbox(Inches(0.75), Inches(2.0), Inches(5.6), Inches(4.8))
    tf1 = col1.text_frame
    tf1.word_wrap = True

    p = tf1.paragraphs[0]
    p.text = "1. Information Enrichment"
    p.font.size = Pt(20)
    p.font.bold = True
    p.font.color.rgb = title_color

    p_body = tf1.add_paragraph()
    p_body.text = "Transforms sparse manufacturer listings (e.g., MPN + brief description) into a standard 100+ column schema (specifications, dimensions, UOM mapping, and assets) through Gemini 3.5 layout-aware model."
    p_body.font.size = Pt(15)
    p_body.font.color.rgb = body_color
    p_body.space_after = Pt(14)

    p_a = tf1.add_paragraph()
    p_a.text = "2. Ensuring Trust & Accuracy"
    p_a.font.size = Pt(20)
    p_a.font.bold = True
    p_a.font.color.rgb = title_color

    p_a_body = tf1.add_paragraph()
    p_a_body.text = "Features confidence scoring (AI self-evaluations), multimodal cross-verification (cross-checking manuals vs images), and an interactive conflict-resolution modal letting human operators override conflicting specs."
    p_a_body.font.size = Pt(15)
    p_a_body.font.color.rgb = body_color

    # Column 2: Scalability
    col2 = slide.shapes.add_textbox(Inches(6.98), Inches(2.0), Inches(5.6), Inches(4.8))
    tf2 = col2.text_frame
    tf2.word_wrap = True

    p_s = tf2.paragraphs[0]
    p_s.text = "3. Enterprise-Scale Cataloging"
    p_s.font.size = Pt(20)
    p_s.font.bold = True
    p_s.font.color.rgb = title_color

    bullets_s = [
        "Local Python Processor: A zero-dependency script designed to process 1,000+ rows offline utilizing safe, rate-controlled API batch pacing.",
        "Dynamic Client UI: Frontend progress bar tracker allowing users to run bulk conversions in their browser tab with live debug logging and CSV export.",
        "Layout-Aware Ingestion: Handles technical catalog PDFs, brochures, manuals, and line drawings out-of-the-box."
    ]

    for b in bullets_s:
        p_b = tf2.add_paragraph()
        p_b.text = "• " + b
        p_b.font.size = Pt(15)
        p_b.font.color.rgb = body_color
        p_b.space_after = Pt(10)

    # SLIDE 5: OPPORTUNITIES & USP
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Market Opportunities & USP", "Positioning and Differentiation")

    col1 = slide.shapes.add_textbox(Inches(0.75), Inches(2.0), Inches(5.6), Inches(4.8))
    tf1 = col1.text_frame
    tf1.word_wrap = True

    p = tf1.paragraphs[0]
    p.text = "Solving the B2B Commerce Gap"
    p.font.size = Pt(22)
    p.font.bold = True
    p.font.color.rgb = title_color
    p.space_after = Pt(10)

    bullets_o = [
        "In B2B industrial commerce, search is broken because specifications are inconsistent across brands.",
        "ApexCatalog AI bridges this by translating chaotic specifications into standard units (e.g. converting 1/2 in and 0.5 in, matching V and Voltage Rating).",
        "It solves product discovery for procurement agents, shortening long sales cycles."
    ]

    for b in bullets_o:
        p_b = tf1.add_paragraph()
        p_b.text = "• " + b
        p_b.font.size = Pt(16)
        p_b.font.color.rgb = body_color
        p_b.space_after = Pt(8)

    col2 = slide.shapes.add_textbox(Inches(6.98), Inches(2.0), Inches(5.6), Inches(4.8))
    tf2 = col2.text_frame
    tf2.word_wrap = True

    p_u = tf2.paragraphs[0]
    p_u.text = "Unique Selling Propositions (USPs)"
    p_u.font.size = Pt(22)
    p_u.font.bold = True
    p_u.font.color.rgb = title_color
    p_u.space_after = Pt(10)

    usps = [
        "Multimodal PDF & Image Parser: Zero-shot ingestion extracting exact schema parameters from visual layouts.",
        "Interactive Canvas Knowledge Graph: Visualizes and resolves compatibility links (accessories/replacements) using spring-mass physics layout.",
        "Hybrid GraphRAG Intelligence: Walk relationships in the graph while querying detailed technical texts from manuals."
    ]

    for u in usps:
        p_u_bullet = tf2.add_paragraph()
        p_u_bullet.text = "✓ " + u
        p_u_bullet.font.size = Pt(16)
        p_u_bullet.font.color.rgb = body_color
        p_u_bullet.space_after = Pt(8)

    # SLIDE 6: LIST OF FEATURES OFFERED
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Core Features Offered", "Technical Capabilities at a Glance")

    col1 = slide.shapes.add_textbox(Inches(0.75), Inches(2.2), Inches(5.6), Inches(4.5))
    tf1 = col1.text_frame
    tf1.word_wrap = True

    feats_1 = [
        ("Multimodal Ingestion Pipeline", "Upload PDF spec sheets and product drawings. The system automatically reads OCR tables and extracts key value parameters."),
        ("Interactive Relationship Visualizer", "Visualize parts connections on a custom Canvas-based force-directed graph. Hover on nodes to see parent-child structures.")
    ]

    for f_t, f_d in feats_1:
        p_t = tf1.add_paragraph()
        p_t.text = "🔹 " + f_t
        p_t.font.size = Pt(18)
        p_t.font.bold = True
        p_t.font.color.rgb = title_color
        
        p_d = tf1.add_paragraph()
        p_d.text = f_d
        p_d.font.size = Pt(15)
        p_d.font.color.rgb = body_color
        p_d.space_after = Pt(14)

    col2 = slide.shapes.add_textbox(Inches(6.98), Inches(2.2), Inches(5.6), Inches(4.5))
    tf2 = col2.text_frame
    tf2.word_wrap = True

    feats_2 = [
        ("Semantic GraphRAG Studio", "Ask complex questions like 'Is Whirlpool WDTS7024RZ compatible with a 15A fuse?'. It retrieves answer citing specific pages of the manual."),
        ("Bulk CSV Catalog Enricher", "Process raw catalog files of 1,000+ items directly from the UI or command line. Auto-generates clean, structured specifications CSV.")
    ]

    for f_t, f_d in feats_2:
        p_t = tf2.add_paragraph()
        p_t.text = "🔹 " + f_t
        p_t.font.size = Pt(18)
        p_t.font.bold = True
        p_t.font.color.rgb = title_color
        
        p_d = tf2.add_paragraph()
        p_d.text = f_d
        p_d.font.size = Pt(15)
        p_d.font.color.rgb = body_color
        p_d.space_after = Pt(14)

    # SLIDE 7: PROCESS FLOW DIAGRAM
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Process Flow Diagram", "Data Ingestion and Enrichment Lifecycle")

    # Add a nice text-based flow diagram using shapes
    box_width = Inches(2.2)
    box_height = Inches(1.2)
    y_pos = Inches(3.2)
    
    stages = [
        ("Raw Input Data", "CSV Lists / PDFs / Image drawings"),
        ("Ingestion Pipeline", "Gemini Multimodal parser extracts schema"),
        ("Conflict Resolver", "Validation checks & UI manual override"),
        ("Knowledge Graph", "Spring physics maps part connections"),
        ("GraphRAG Engine", "Combines manual content with the graph")
    ]

    for idx, (stage_t, stage_d) in enumerate(stages):
        x_pos = Inches(0.75 + idx * 2.45)
        
        # Add box
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, y_pos, box_width, box_height)
        shape.fill.solid()
        shape.fill.fore_color.rgb = RGBColor(23, 42, 69)
        shape.line.color.rgb = title_color
        shape.line.width = Pt(1.5)
        
        tf_s = shape.text_frame
        tf_s.word_wrap = True
        p_t = tf_s.paragraphs[0]
        p_t.text = stage_t
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = title_color
        p_t.alignment = PP_ALIGN.CENTER
        
        p_d = tf_s.add_paragraph()
        p_d.text = stage_d
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = body_color
        p_d.alignment = PP_ALIGN.CENTER
        
        # Add arrow except for the last stage
        if idx < len(stages) - 1:
            arrow_x = x_pos + box_width + Inches(0.05)
            arrow_y = y_pos + Inches(0.4)
            arrow = slide.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, arrow_x, arrow_y, Inches(0.15), Inches(0.4))
            arrow.fill.solid()
            arrow.fill.fore_color.rgb = title_color
            arrow.line.fill.background()

    # SLIDE 8: WIREFRAMES / MOCK DIAGRAMS
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "System Interface Wireframes", "Interactive Frontend Architecture")

    col1 = slide.shapes.add_textbox(Inches(0.75), Inches(2.2), Inches(5.6), Inches(4.5))
    tf1 = col1.text_frame
    tf1.word_wrap = True

    p = tf1.paragraphs[0]
    p.text = "Dashboard Sidebar & Tab Views"
    p.font.size = Pt(20)
    p.font.bold = True
    p.font.color.rgb = title_color
    
    wireframe_points_1 = [
      "Navigation Menu: Direct tab toggles (Catalog Overview, Ingestion Pipeline, PKG Graph Visualizer, GraphRAG Search, Bulk CSV Processor).",
      "API Config Widget: Input box in the lower sidebar allowing users to securely enter and apply their Google Gemini API Key."
    ]

    for p_text in wireframe_points_1:
        p_b = tf1.add_paragraph()
        p_b.text = "• " + p_text
        p_b.font.size = Pt(16)
        p_b.font.color.rgb = body_color
        p_b.space_after = Pt(10)

    col2 = slide.shapes.add_textbox(Inches(6.98), Inches(2.2), Inches(5.6), Inches(4.5))
    tf2 = col2.text_frame
    tf2.word_wrap = True

    p_c2 = tf2.paragraphs[0]
    p_c2.text = "Knowledge Canvas & Detail Panels"
    p_c2.font.size = Pt(20)
    p_c2.font.bold = True
    p_c2.font.color.rgb = title_color
    
    wireframe_points_2 = [
      "HTML5 Force Canvas: Interactive physics node view mapping catalog relationships (Accessories, Alternatives, Parent Groups).",
      "Dynamic Detail Drawer: Pops out upon clicking any graph node, showing full catalog specification fields and confidence logs."
    ]

    for p_text in wireframe_points_2:
        p_b = tf2.add_paragraph()
        p_b.text = "• " + p_text
        p_b.font.size = Pt(16)
        p_b.font.color.rgb = body_color
        p_b.space_after = Pt(10)

    # SLIDE 9: ARCHITECTURE DIAGRAM
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Proposed Architecture Diagram", "Structured Schema Mapping & RAG Flows")

    # Draw boxes representing Layer Architecture
    y_starts = [2.2, 3.6, 5.0]
    layers = [
        ("Data Source Ingestion Layer", "CSV Catalog Lists | PDFs Spec Sheets | Manuals | Line Drawings"),
        ("Enrichment & Reasoning Engine (Google Gemini 3.5 Flash)", "Zero-Shot Specification Mapping | Auto-Categorisation | Vector Embeddings Generator"),
        ("Delivery & Discovery Layer", "Force-Directed PKG Canvas (React) | GraphRAG Studio Q&A | Enriched CSV Download")
    ]

    for idx, (l_t, l_d) in enumerate(layers):
        y_pos = Inches(y_starts[idx])
        
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.5), y_pos, Inches(10.33), Inches(1.0))
        shape.fill.solid()
        shape.fill.fore_color.rgb = RGBColor(23, 42, 69)
        shape.line.color.rgb = title_color
        shape.line.width = Pt(1.5)
        
        tf_l = shape.text_frame
        tf_l.word_wrap = True
        p_t = tf_l.paragraphs[0]
        p_t.text = l_t
        p_t.font.size = Pt(18)
        p_t.font.bold = True
        p_t.font.color.rgb = title_color
        p_t.alignment = PP_ALIGN.CENTER
        
        p_d = tf_l.add_paragraph()
        p_d.text = l_d
        p_d.font.size = Pt(13)
        p_d.font.color.rgb = body_color
        p_d.alignment = PP_ALIGN.CENTER

        # Down arrow except last
        if idx < len(layers) - 1:
            arrow_y = y_pos + Inches(1.0)
            arrow = slide.shapes.add_shape(MSO_SHAPE.DOWN_ARROW, Inches(6.41), arrow_y, Inches(0.4), Inches(0.35))
            arrow.fill.solid()
            arrow.fill.fore_color.rgb = title_color
            arrow.line.fill.background()

    # SLIDE 10: TECHNOLOGIES USED
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Technologies Used in the Solution", "Open-Source & Native-AI Integrations")

    col1 = slide.shapes.add_textbox(Inches(0.75), Inches(2.2), Inches(5.6), Inches(4.5))
    tf1 = col1.text_frame
    tf1.word_wrap = True

    p = tf1.paragraphs[0]
    p.text = "Frontend Interface Stack"
    p.font.size = Pt(20)
    p.font.bold = True
    p.font.color.rgb = title_color
    
    front_techs = [
        "React 18 & Vite: High-performance single page application layout.",
        "HTML5 Canvas: Physics-based drawing loop for force visualizer.",
        "Tailwind-Glassmorphism CSS: Responsive modern UI designed for desk operators.",
        "Lucide React Icons & Recharts: Statistics dashboards and visual queues."
    ]

    for t in front_techs:
        p_b = tf1.add_paragraph()
        p_b.text = "• " + t
        p_b.font.size = Pt(16)
        p_b.font.color.rgb = body_color
        p_b.space_after = Pt(10)

    col2 = slide.shapes.add_textbox(Inches(6.98), Inches(2.2), Inches(5.6), Inches(4.5))
    tf2 = col2.text_frame
    tf2.word_wrap = True

    p_c2 = tf2.paragraphs[0]
    p_c2.text = "AI & Backend Core"
    p_c2.font.size = Pt(20)
    p_c2.font.bold = True
    p_c2.font.color.rgb = title_color
    
    back_techs = [
        "Google Gemini API: Utilizing gemini-3.5-flash for layout processing and structured specification output.",
        "Python 3 standard libraries: Zero-dependency background script for high-throughput batch conversions.",
        "Open Knowledge Format (OKF): Schema blueprints for structured attributes, catalogs, and categories."
    ]

    for t in back_techs:
        p_b = tf2.add_paragraph()
        p_b.text = "• " + t
        p_b.font.size = Pt(16)
        p_b.font.color.rgb = body_color
        p_b.space_after = Pt(10)

    # SLIDE 11: ESTIMATED IMPLEMENTATION COST
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Estimated Implementation Cost", "Highly Cost-Efficient Cloud Footprint")

    body_box = slide.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(11.33), Inches(4.5))
    tf = body_box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Why ApexCatalog AI is Extremely Cost-Effective"
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = title_color
    p.space_after = Pt(10)

    costs = [
        "Serverless Frontend Hosting: The React app can be hosted completely static on Cloudflare Pages, Vercel, or AWS S3 (Free Tier / <$5 per month).",
        "API Execution Cost: Gemini 3.5 Flash charges $0.075 per 1M input tokens and $0.30 per 1M output tokens. Processing 1,000 products costs less than $1.00 total.",
        "No Expensive Database Footprint: Lightweight vector index and relationship definitions can reside directly in client memory or low-cost SQLite/Postgres instances (<$15/month).",
        "Zero-dependency Python execution: CLI runs completely locally on local machines without requiring cloud compute."
    ]

    for c in costs:
        p_b = tf.add_paragraph()
        p_b.text = "• " + c
        p_b.font.size = Pt(18)
        p_b.font.color.rgb = body_color
        p_b.space_after = Pt(12)

    # SLIDE 12: SNAPSHOTS OF MVP
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Snapshots of the MVP", "Live Prototypes and Sub-Modules")

    col1 = slide.shapes.add_textbox(Inches(0.75), Inches(2.2), Inches(5.6), Inches(4.5))
    tf1 = col1.text_frame
    tf1.word_wrap = True

    p = tf1.paragraphs[0]
    p.text = "Module 1: Catalog Command Hub"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = title_color
    
    p_b = tf1.add_paragraph()
    p_b.text = "Review catalog completeness, check validation alerts, and inspect attribute consistency (e.g. tracking missing descriptions)."
    p_b.font.size = Pt(15)
    p_b.font.color.rgb = body_color
    p_b.space_after = Pt(10)

    p_t2 = tf1.add_paragraph()
    p_t2.text = "Module 2: Multimodal Ingestion Pipeline"
    p_t2.font.size = Pt(18)
    p_t2.font.bold = True
    p_t2.font.color.rgb = title_color
    
    p_b2 = tf1.add_paragraph()
    p_b2.text = "Drag-and-drop document files. Monitor active processing logs as Gemini extracts tabular and layout specs."
    p_b2.font.size = Pt(15)
    p_b2.font.color.rgb = body_color

    col2 = slide.shapes.add_textbox(Inches(6.98), Inches(2.2), Inches(5.6), Inches(4.5))
    tf2 = col2.text_frame
    tf2.word_wrap = True

    p_c2 = tf2.paragraphs[0]
    p_c2.text = "Module 3: Knowledge Relationship Graph"
    p_c2.font.size = Pt(18)
    p_c2.font.bold = True
    p_c2.font.color.rgb = title_color
    
    p_bc2 = tf2.add_paragraph()
    p_bc2.text = "An interactive force-directed canvas displaying connected accessories, alternatives, and compatibility models."
    p_bc2.font.size = Pt(15)
    p_bc2.font.color.rgb = body_color
    p_bc2.space_after = Pt(10)

    p_c3 = tf2.add_paragraph()
    p_c3.text = "Module 4: Bulk CSV Processor & GraphRAG"
    p_c3.font.size = Pt(18)
    p_c3.font.bold = True
    p_c3.font.color.rgb = title_color
    
    p_bc3 = tf2.add_paragraph()
    p_bc3.text = "Command-line and UI processor to batch-enrich raw lists and query manuals dynamically with semantic vector retrieval."
    p_bc3.font.size = Pt(15)
    p_bc3.font.color.rgb = body_color

    # SLIDE 13: ADDITIONAL DETAILS / FUTURE DEVELOPMENT
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Future Development Roadmap", "Scaling to Enterprise Requirements")

    body_box = slide.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(11.33), Inches(4.5))
    tf = body_box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Next Phase Features"
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = title_color
    p.space_after = Pt(10)

    roadmaps = [
        "Automatic Cross-Merchant SKU Reconciliation: Using embedding distance to detect when two merchants list the exact same physical product under different titles.",
        "Enterprise Vector Index Backends: Integrate hosted Chroma or Pinecone instances rather than client-side indexing for handling 100,000+ items.",
        "Automatic Feed Sync: Hook directly into Shopify, BigCommerce, or Salesforce Commerce Cloud APIs to push enriched catalogs automatically.",
        "Multi-lingual Spec Mapping: Automatically translate foreign language datasheets (e.g. German, Japanese, Chinese) into English spec standards."
    ]

    for r in roadmaps:
        p_b = tf.add_paragraph()
        p_b.text = "• " + r
        p_b.font.size = Pt(18)
        p_b.font.color.rgb = body_color
        p_b.space_after = Pt(12)

    # SLIDE 14: LINKS
    slide = prs.slides.add_slide(blank_layout)
    apply_slide_theme(slide, "Project Deliverables & Repository", "Access Links and Resources")

    body_box = slide.shapes.add_textbox(Inches(1.5), Inches(2.5), Inches(10.33), Inches(4.0))
    tf = body_box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "🔗 GitHub Repository Link"
    p.font.name = 'Calibri'
    p.font.size = Pt(26)
    p.font.bold = True
    p.font.color.rgb = title_color

    p_link = tf.add_paragraph()
    p_link.text = "https://github.com/chandu1165/ApexCatalog-AI"
    p_link.font.name = 'Calibri'
    p_link.font.size = Pt(22)
    p_link.font.color.rgb = body_color
    p_link.space_after = Pt(20)

    p_v = tf.add_paragraph()
    p_v.text = "📹 Demo Video Link (3 Minutes)"
    p_v.font.name = 'Calibri'
    p_v.font.size = Pt(26)
    p_v.font.bold = True
    p_v.font.color.rgb = title_color

    p_v_link = tf.add_paragraph()
    p_v_link.text = "[Enter Video Link Here]"
    p_v_link.font.name = 'Calibri'
    p_v_link.font.size = Pt(22)
    p_v_link.font.color.rgb = body_color
    p_v_link.space_after = Pt(20)

    p_w = tf.add_paragraph()
    p_w.text = "💻 Working Prototype Link"
    p_w.font.name = 'Calibri'
    p_w.font.size = Pt(26)
    p_w.font.bold = True
    p_w.font.color.rgb = title_color

    p_w_link = tf.add_paragraph()
    p_w_link.text = "[Enter Live Deployment Link Here]"
    p_w_link.font.name = 'Calibri'
    p_w_link.font.size = Pt(22)
    p_w_link.font.color.rgb = body_color

    # SLIDE 15: THANK YOU
    slide = prs.slides.add_slide(blank_layout)
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = bg_color

    title_box = slide.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(11.33), Inches(3.0))
    tf = title_box.text_frame
    tf.word_wrap = True
    
    p = tf.paragraphs[0]
    p.text = "Thank You!"
    p.font.name = 'Calibri'
    p.font.size = Pt(64)
    p.font.bold = True
    p.font.color.rgb = title_color
    p.alignment = PP_ALIGN.CENTER

    p2 = tf.add_paragraph()
    p2.text = "Questions & Answers"
    p2.font.name = 'Calibri'
    p2.font.size = Pt(24)
    p2.font.color.rgb = body_color
    p2.alignment = PP_ALIGN.CENTER

    p3 = tf.add_paragraph()
    p3.text = "\nApexCatalog AI: AI-Powered Product Intelligence for Industrial Commerce"
    p3.font.name = 'Calibri'
    p3.font.size = Pt(16)
    p3.font.color.rgb = sub_color
    p3.alignment = PP_ALIGN.CENTER

    # Save
    output_path = "C:/Users/adity/.gemini/antigravity/scratch/ApexCatalog-AI/ApexCatalog_AI_UniHack.pptx"
    prs.save(output_path)
    print(f"Presentation saved successfully to: {output_path}")

if __name__ == "__main__":
    create_presentation()
