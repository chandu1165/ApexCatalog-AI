export const mockSources = [
  {
    id: "abb_pdf",
    name: "ABB M3BP Motor Datasheet (PDF)",
    type: "pdf",
    path: "ABB_Process_Motors_M3BP_EN.pdf",
    uploadedAt: "2026-08-08T02:10:00Z",
    content: "ABB Process Performance Motors Type M3BP 160. Output: 7.5 kW (10 HP), Speed: 1450 RPM, Voltage: 415 V delta, Frequency: 50 Hz. Weight: 85 kg. Protection Class: IP55. Efficiency: IE3 (90.4%). Target application: Industrial conveyor belt systems, heavy-duty ventilation fan drives, water treatment mixers."
  },
  {
    id: "siemens_web",
    name: "Siemens WP-20 Centrifugal Pump Webpage",
    type: "website",
    path: "https://mall.industry.siemens.com/pumps/wp-20",
    uploadedAt: "2026-08-08T02:15:00Z",
    content: "Siemens WP-20 Centrifugal Pump. Premium efficiency flow circulation. Operating Voltage: 220 V Single Phase. Flow Rate: 120 m³/h. Head Max: 45 m. Fluid Temp Range: -10°C to +90°C. Compatible with 3-phase ABB M3BP 160 motors running at 415V with adapter flange AF-16."
  },
  {
    id: "siemens_pdf",
    name: "Siemens WP-20 Engineering Datasheet (PDF)",
    type: "pdf",
    path: "Siemens_WP20_Technical_Specs_v2.pdf",
    uploadedAt: "2026-08-08T02:18:00Z",
    content: "SIEMENS PUMP DIVISION - Technical Catalog. Centrifugal Pump Model: WP-20. Flange Connection: DN80. Nominal Operating Voltage: 415 V AC 3-Phase. Nominal Power Input: 7.5 kW (required motor power). Flow Rate: 120 cubic meters per hour. Max Head: 45 meters. Shell Material: Cast Iron GG25. Seals: Silicon Carbide mechanical seal."
  },
  {
    id: "nameplate_img",
    name: "Motor Nameplate Photo (JPG)",
    type: "image",
    path: "motor_nameplate_160m.jpg",
    uploadedAt: "2026-08-08T03:02:00Z",
    content: "[OCR Extracted Text]: ABB 3~ Motor M3BP 160M 4. 7.5kW 1450r/min 415V 50Hz 14.1A cos phi 0.82 IP55 Ins.Cl. F IEC 60034-1."
  },
  {
    id: "seal_pdf",
    name: "Klinger Seal S-20 Technical Spec Sheet",
    type: "pdf",
    path: "Klinger_S20_Mechanical_Seals.pdf",
    uploadedAt: "2026-08-08T03:05:00Z",
    content: "Klinger Mechanical Seal Model S-20. Engineered specifically for Siemens Centrifugal Pump WP-20. Material: Viton elastomer, Silicon Carbide faces, 316 Stainless Steel spring. Operating pressure: up to 16 bar. Temp range: -20C to 120C."
  }
];

export const mockProducts = [
  {
    id: "p1",
    name: "ABB M3BP 160M Process Motor",
    brand: "ABB",
    category: "Electric Motors",
    status: "Approved",
    completeness: 100,
    confidence: 96,
    description: "Premium industrial 3-phase electric motor designed for high efficiency and extreme durability in process industries like water management, mining, and conveyor systems.",
    attributes: {
      power: { value: "7.5 kW", normalizedValue: "7.5 kW", raw: "7.5kW (10 HP)", source: "abb_pdf", confidence: 98 },
      voltage: { value: "415 V", normalizedValue: "415 V", raw: "415 V delta", source: "abb_pdf", confidence: 99 },
      speed: { value: "1450 RPM", normalizedValue: "1450 RPM", raw: "1450 RPM", source: "abb_pdf", confidence: 95 },
      weight: { value: "85 kg", normalizedValue: "85 kg", raw: "85 kg", source: "abb_pdf", confidence: 97 },
      efficiency: { value: "IE3 (90.4%)", normalizedValue: "90.4%", raw: "IE3 (90.4%)", source: "abb_pdf", confidence: 93 },
      protection: { value: "IP55", normalizedValue: "IP55", raw: "IP55", source: "abb_pdf", confidence: 98 },
      material: { value: "Cast Iron", normalizedValue: "Cast Iron", raw: "Inferred from M3BP series", source: "abb_pdf", confidence: 85 }
    },
    applications: ["Conveyor Belt Drives", "Heavy-Duty Ventilation Fans", "Industrial Mixers"],
    keywords: ["3-phase motor", "IE3 efficiency", "cast iron motor", "ABB process performance"],
    compatibilityNotes: "Compatible with standard DN80 couplings, Siemens WP-20 pumps, and VFD controller type ACS580.",
    conflicts: [],
    sourcesUsed: ["abb_pdf", "nameplate_img"]
  },
  {
    id: "p2",
    name: "Siemens WP-20 Centrifugal Pump",
    brand: "Siemens",
    category: "Centrifugal Pumps",
    status: "Conflicted",
    completeness: 85,
    confidence: 68,
    description: "High-performance centrifugal water circulation pump suitable for municipal water treatment, industrial cooling circuits, and agriculture systems.",
    attributes: {
      flowRate: { value: "120 m³/h", normalizedValue: "120 m³/h", raw: "120 cubic meters per hour", source: "siemens_pdf", confidence: 98 },
      headMax: { value: "45 m", normalizedValue: "45 m", raw: "45 meters", source: "siemens_pdf", confidence: 98 },
      powerRequired: { value: "7.5 kW", normalizedValue: "7.5 kW", raw: "7.5 kW (required motor power)", source: "siemens_pdf", confidence: 92 },
      material: { value: "Cast Iron GG25", normalizedValue: "Cast Iron", raw: "Cast Iron GG25", source: "siemens_pdf", confidence: 95 },
      flangeSize: { value: "DN80", normalizedValue: "DN80", raw: "DN80", source: "siemens_pdf", confidence: 96 },
      voltage: { 
        value: "415 V", 
        normalizedValue: "415 V", 
        raw: "415 V AC 3-Phase", 
        source: "siemens_pdf", 
        confidence: 90, 
        hasConflict: true,
        conflictingSources: [
          { sourceId: "siemens_web", value: "220 V", raw: "220 V Single Phase", confidence: 85 }
        ]
      }
    },
    applications: ["Municipal Water Treatment", "Cooling Circuits", "Irrigation System"],
    keywords: ["water pump", "DN80 centrifugal", "industrial water circulation"],
    compatibilityNotes: "Directly compatible with Klinger S-20 Shaft Seals and matches mounting dimensions of 7.5 kW motors.",
    conflicts: [
      {
        field: "voltage",
        description: "Voltage mismatch detected between corporate webpage and engineering catalog.",
        options: [
          { source: "siemens_pdf", value: "415 V (3-Phase)", details: "Engineering datasheet states 415 V AC 3-phase required for the 7.5 kW mechanical load.", preferred: true },
          { source: "siemens_web", value: "220 V (Single Phase)", details: "Public website lists 220 V single-phase, which may refer to a low-power domestic variant or be an input typo." }
        ]
      }
    ],
    sourcesUsed: ["siemens_pdf", "siemens_web"]
  },
  {
    id: "p3",
    name: "Klinger S-20 Mechanical Shaft Seal",
    brand: "Klinger",
    category: "Pump Accessories & Seals",
    status: "Approved",
    completeness: 90,
    confidence: 94,
    description: "High-temperature mechanical shaft seal designed specifically for slurry and clean water centrifugal pumps to prevent leakage.",
    attributes: {
      material: { value: "Silicon Carbide / Viton", normalizedValue: "Viton / SiC", raw: "Viton elastomer, Silicon Carbide faces", source: "seal_pdf", confidence: 98 },
      maxPressure: { value: "16 bar", normalizedValue: "16 bar", raw: "up to 16 bar", source: "seal_pdf", confidence: 95 },
      tempRange: { value: "-20°C to 120°C", normalizedValue: "-20°C to 120°C", raw: "-20C to 120C", source: "seal_pdf", confidence: 97 }
    },
    applications: ["Pump Leak Protection", "High Pressure Flow Circuits"],
    keywords: ["shaft seal", "silicon carbide seal", "viton mechanical seal", "Klinger"],
    compatibilityNotes: "Specifically engineered for Siemens WP-20 Centrifugal Pumps.",
    conflicts: [],
    sourcesUsed: ["seal_pdf"]
  }
];

export const mockRelations = [
  { id: "r1", source: "p1", target: "p2", type: "COMPATIBLE_WITH", label: "Drives" },
  { id: "r2", source: "p3", target: "p2", type: "SPARE_PART_OF", label: "Seals" },
  { id: "r3", source: "abb_pdf", target: "p1", type: "DOCUMENT_FOR", label: "Specifies" },
  { id: "r4", source: "siemens_pdf", target: "p2", type: "DOCUMENT_FOR", label: "Specifies" },
  { id: "r5", source: "siemens_web", target: "p2", type: "DOCUMENT_FOR", label: "Advertises" },
  { id: "r6", source: "nameplate_img", target: "p1", type: "PHYSICAL_PROOF", label: "Nameplate" },
  { id: "r7", source: "seal_pdf", target: "p3", type: "DOCUMENT_FOR", label: "Specifies" }
];

export const mockEmbeddingKnowledge = [
  {
    id: "k1",
    productId: "p1",
    text: "ABB M3BP 160M Process Motor operates at 7.5 kW (10 HP), has 1450 RPM speed, and runs on 415V delta frequency 50Hz. Weighs 85kg and features IP55 water protection.",
    metadata: { voltage: "415V", brand: "ABB", type: "Motor" }
  },
  {
    id: "k2",
    productId: "p1",
    text: "ABB M3BP 160M motor is built for industrial conveyor belt systems, heavy ventilation fan drives, and industrial mixers.",
    metadata: { applications: "Conveyors, Mixers", brand: "ABB" }
  },
  {
    id: "k3",
    productId: "p2",
    text: "Siemens WP-20 Centrifugal Pump flow rate is 120 m³/h, max head is 45 meters, requires 7.5 kW power, and runs on 415 V (engineering datasheet spec). Made of Cast Iron GG25.",
    metadata: { voltage: "415V", flow: "120 m³/h", brand: "Siemens" }
  },
  {
    id: "k4",
    productId: "p2",
    text: "Siemens WP-20 is compatible with ABB M3BP motors running at 415V using adapter flange connection AF-16.",
    metadata: { compatibility: "ABB Motors", adapter: "AF-16" }
  },
  {
    id: "k5",
    productId: "p3",
    text: "Klinger S-20 Shaft Seal features Silicon Carbide mechanical seal faces, Viton elastomer, and operates up to 16 bar pressure between -20C and 120C.",
    metadata: { pressure: "16 bar", materials: "Viton, SiC" }
  }
];
