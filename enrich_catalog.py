#!/usr/bin/env python3
import os
import sys
import csv
import json
import ssl
import time
import urllib.request
import urllib.error

# Expected CSV Column Headers (198 columns)
HEADERS = [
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
]

# Add ATTRIBUTE columns dynamically
for i in range(1, 51):
    HEADERS.append(f'ATTRIBUTE_LABEL {i}')
    HEADERS.append(f'ATTRIBUTE_VALUE {i}')
    HEADERS.append(f'ATTRIBUTE_UOM {i}')

# Add remaining meta-columns
HEADERS.extend([
    'UPC', 'EAN', 'GTIN', 'UNSPSC', 'Warranty', 'List Price', 'Selling Qty', 'Selling UOM', 
    'Standard Packaging Information', 'LENGTH', 'LENGTH_UOM', 'HEIGHT', 'HEIGHT_UOM', 'WIDTH', 
    'WIDTH_UOM', 'WEIGHT', 'WEIGHT_UOM', 'VOLUME', 'VOLUME_UOM', 'Product Image', 
    'Alternate Image 1', 'Alternate Image 2', 'Alternate Image 3', 'Alternate Image 4', 
    'SDS', 'SDS_1', 'Warranty Information', 'Catalog', 'Specification Sheet', 
    'Instruction/Installation Manual', 'Service Manual', 'Owners/User Manual', 'Line Drawing', 
    'MTR', 'RoHS', 'Full Engineering Drawing', 'Energy Star Guide', 'Technical Bulletin', 
    'Submittal', 'Compatibility Chart', 'Size Chart', 'Product Label/Insert', 'Video Link', 
    'Video Link 1', 'Country Of Origin', 'Discontinued', 'Actual Image (Yes/No)'
])

def call_gemini(api_key, part_num, desc, manuf):
    url = f"https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash:generateContent?key={api_key}"
    headers = {"Content-Type": "application/json"}
    
    prompt = f"""
    You are an expert industrial product data steward. Given this product row:
    Manufacturer Part Number (Mfg_Part_Num): {part_num}
    Description: {desc}
    Manufacturer listed: {manuf}
    
    Research or use your extensive database knowledge to enrich this product's catalog details.
    Please output a valid JSON object matching this schema:
    {{
      "MFR_URL": "Manufacturer official product page URL or null",
      "Ref_URL_1": "Owner manual, catalog or spec sheet PDF link or null",
      "Dept": "Broad department (e.g. Appliances, Tools, Building Materials, Electrical, Safety, Hardware)",
      "Class": "Class of product (e.g. Large Appliances, Abrasives, Ceiling Fans, Measuring Tools, Safety Glasses, Heated Gear, Decking, Fasteners, Wiring Devices, Grinding Wheels)",
      "Fine": "Fine categorisation (e.g. Dishwashers, Sanding Belts, Cut-Off Discs, Dimmer Switches, Flashlights, Deck Board, Framing Nailers, Heated Gloves, Wall Lights)",
      "MANUFACTURER_NAME": "Full official manufacturer name",
      "BRAND_NAME": "Brand name (e.g. FRIGIDAIRE®, WHIRLPOOL®, MILWAUKEE®, DEWALT®, VESSEL®, MIRKA®, TREX®, TIMBERTECH®)",
      "TRADE_NAME": "Trademark series if any (e.g. Cubitron II, Steel Demon, Transcend, Harvest, Starfish, Atomic)",
      "Classpath": "Dept > Class > Fine classification string",
      "MOBILE_DESC": "Clean readable short name for mobile apps",
      "INVOICE_DESC": "All-caps invoice description (e.g. 'DISHWASHER LEG 5 WASH SS')",
      "SHORT_DESC": "Clean, brief product summary",
      "LONG_DESC1": "Detailed product description paragraph",
      "RETAIL_DESC": "Marketing/Retail description of the product",
      "MARKETING_DESCRIPTION": "Engaging marketing description paragraph",
      "ITEM_FEATURES": ["Feature 1", "Feature 2", ... up to 10 key features],
      "With": "Special key tech included (e.g. CleanBoost, Quick Wash, Brushless, Torsion)",
      "Standard_Approvals": "Standards (e.g. cULus Listed | ENERGY STAR | NSF Certified) or null",
      "Prop_65": "Yes/No",
      "Application": "Primary application or usage environment",
      "Includes": "What is in the box or bundle",
      "Product_Name": "Clean Title of the product",
      "ATTRIBUTES": [
        {{"label": "Voltage Rating", "value": "120", "uom": "V"}},
        {{"label": "Amperage Rating", "value": "15", "uom": "A"}},
        {{"label": "Grit", "value": "150", "uom": "Grit"}},
        {{"label": "Width", "value": "0.5", "uom": "in"}},
        {{"label": "Length", "value": "18", "uom": "in"}},
        {{"label": "Color", "value": "Stainless Steel", "uom": ""}}
        ... list up to 15 key technical specifications. Always split label, value, and UOM.
      ],
      "UPC": "UPC string or null",
      "EAN": "EAN string or null",
      "GTIN": "GTIN string or null",
      "UNSPSC": "UNSPSC code or null",
      "Warranty": "Warranty details (e.g. '1 Year Manufacturer Warranty')",
      "List_Price": "Estimated list price or null",
      "Selling_Qty": "1",
      "Selling_UOM": "EA (or PK/Box as applicable)",
      "Standard_Packaging_Information": "Packaging info (e.g. '50 Disc/Box' or '10pc' or 'Single Unit')",
      "LENGTH": "Product length numeric value or null",
      "LENGTH_UOM": "in/ft or null",
      "HEIGHT": "Product height numeric value or null",
      "HEIGHT_UOM": "in/ft or null",
      "WIDTH": "Product width numeric value or null",
      "WIDTH_UOM": "in/ft or null",
      "WEIGHT": "Product weight numeric value or null",
      "WEIGHT_UOM": "lbs/oz/kg or null",
      "Product_Image": "filename of main image in format BRAND_PARTNUMBER.jpg",
      "Alternate_Images": ["alt_image_1.jpg", "alt_image_2.jpg"],
      "Specification_Sheet": "URL or filename of spec sheet or null",
      "Owners_Manual": "URL or filename of owner user manual or null",
      "Country_Of_Origin": "Country of origin (e.g. USA, Germany, China, Japan)",
      "Discontinued": "No",
      "Actual_Image": "Yes"
    }}
    
    Ensure the response is ONLY a JSON object and nothing else. Follow the rules strictly.
    """
    
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json"
        }
    }
    
    req = urllib.request.Request(
        url, 
        data=json.dumps(payload).encode('utf-8'), 
        headers=headers, 
        method="POST"
    )
    
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    
    try:
        with urllib.request.urlopen(req, context=ctx) as response:
            res = json.loads(response.read().decode('utf-8'))
            text = res['candidates'][0]['content']['parts'][0]['text']
            return json.loads(text.strip())
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code} - {e.reason}", file=sys.stderr)
        raise e
    except Exception as e:
        print(f"Error calling Gemini API: {str(e)}", file=sys.stderr)
        raise e

def map_json_to_row(data, input_row):
    # Base dictionary initialized with empty strings
    row = {h: '' for h in HEADERS}
    
    # Map input fields
    row['Mfg_Part_Num'] = input_row.get('Mfg_Part_Num', '')
    row['Part_Desc'] = input_row.get('Part_Desc', '')
    row['E1_Brand'] = input_row.get('E1_Brand', '')
    row['Unilog_Brand'] = input_row.get('Unilog_Brand', '')
    row['DIB_Brand'] = input_row.get('DIB_Brand', '')
    row['Part_Manuf'] = input_row.get('Part_Manuf', '')
    
    if not data:
        return row
        
    # Map direct fields
    row['MFR URL'] = data.get('MFR_URL', '')
    row['Ref URL 1'] = data.get('Ref_URL_1', '')
    row['Dept'] = data.get('Dept', '')
    row['Class'] = data.get('Class', '')
    row['Fine'] = data.get('Fine', '')
    row['MANUFACTURER_NAME'] = data.get('MANUFACTURER_NAME', '')
    row['BRAND_NAME'] = data.get('BRAND_NAME', '')
    row['TRADE_NAME'] = data.get('TRADE_NAME', '')
    row['MANUFACTURER_PART_NUMBER'] = row['Mfg_Part_Num']
    row['ALTERNATE_PART_NUMBER'] = data.get('ALTERNATE_PART_NUMBER', '')
    row['Classpath'] = data.get('Classpath', '')
    row['MOBILE_DESC'] = data.get('MOBILE_DESC', '')
    row['INVOICE_DESC'] = data.get('INVOICE_DESC', '')
    row['SHORT_DESC'] = data.get('SHORT_DESC', '')
    row['LONG_DESC1'] = data.get('LONG_DESC1', '')
    row['RETAIL_DESC'] = data.get('RETAIL_DESC', '')
    row['MARKETING_DESCRIPTION'] = data.get('MARKETING_DESCRIPTION', '')
    row['With'] = data.get('With', '')
    row['Standard/Approvals'] = data.get('Standard_Approvals', '')
    row['Prop 65'] = data.get('Prop_65', '')
    row['Application'] = data.get('Application', '')
    row['Includes'] = data.get('Includes', '')
    row['Product Name'] = data.get('Product_Name', '')
    
    # Item Features (up to 20)
    features = data.get('ITEM_FEATURES', [])
    for idx, feat in enumerate(features[:20]):
        row[f'ITEM_FEATURES_{idx+1}'] = feat
        
    # Technical Attributes (up to 50)
    attrs = data.get('ATTRIBUTES', [])
    for idx, attr in enumerate(attrs[:50]):
        row[f'ATTRIBUTE_LABEL {idx+1}'] = attr.get('label', '')
        row[f'ATTRIBUTE_VALUE {idx+1}'] = attr.get('value', '')
        row[f'ATTRIBUTE_UOM {idx+1}'] = attr.get('uom', '')
        
    # Additional Meta Fields
    row['UPC'] = data.get('UPC', '')
    row['EAN'] = data.get('EAN', '')
    row['GTIN'] = data.get('GTIN', '')
    row['UNSPSC'] = data.get('UNSPSC', '')
    row['Warranty'] = data.get('Warranty', '')
    row['List Price'] = data.get('List_Price', '')
    row['Selling Qty'] = data.get('Selling_Qty', '1')
    row['Selling UOM'] = data.get('Selling_UOM', 'EA')
    row['Standard Packaging Information'] = data.get('Standard_Packaging_Information', '')
    
    # Dimensions & Weight
    row['LENGTH'] = data.get('LENGTH', '')
    row['LENGTH_UOM'] = data.get('LENGTH_UOM', '')
    row['HEIGHT'] = data.get('HEIGHT', '')
    row['HEIGHT_UOM'] = data.get('HEIGHT_UOM', '')
    row['WIDTH'] = data.get('WIDTH', '')
    row['WIDTH_UOM'] = data.get('WIDTH_UOM', '')
    row['WEIGHT'] = data.get('WEIGHT', '')
    row['WEIGHT_UOM'] = data.get('WEIGHT_UOM', '')
    row['VOLUME'] = data.get('VOLUME', '')
    row['VOLUME_UOM'] = data.get('VOLUME_UOM', '')
    
    # Media and Manual links
    row['Product Image'] = data.get('Product_Image', '')
    alt_imgs = data.get('Alternate_Images', [])
    for idx, img in enumerate(alt_imgs[:4]):
        row[f'Alternate Image {idx+1}'] = img
        
    row['Specification Sheet'] = data.get('Specification_Sheet', '')
    row['Owners/User Manual'] = data.get('Owners_Manual', '')
    row['Country Of Origin'] = data.get('Country_Of_Origin', '')
    row['Discontinued'] = data.get('Discontinued', 'No')
    row['Actual Image (Yes/No)'] = data.get('Actual_Image', 'Yes')
    
    return row

def main():
    print("====================================================")
    print("          ApexCatalog AI: CSV Batch Processor")
    print("====================================================")
    
    input_file = 'C:/Users/adity/.gemini/antigravity/brain/e1b9eb38-7459-44cb-88f0-d03d1e8ff6fa/input_dataset.csv'
    output_file = 'C:/Users/adity/.gemini/antigravity/brain/e1b9eb38-7459-44cb-88f0-d03d1e8ff6fa/actual_output.csv'
    
    if not os.path.exists(input_file):
        print(f"Error: Input file '{input_file}' not found.")
        sys.exit(1)
        
    # Get Gemini API key
    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        print("Please enter your Gemini API Key to start processing.")
        api_key = input("API Key: ").strip()
        if not api_key:
            print("API Key required. Exiting.")
            sys.exit(1)
            
    # Load input rows
    with open(input_file, mode='r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        input_rows = list(reader)
        
    total_records = len(input_rows)
    print(f"Loaded {total_records} rows from input dataset.")
    print(f"Output will be saved incrementally to: {output_file}\n")
    
    # Initialize output file (overwrite if starts new run, otherwise append)
    processed_count = 0
    
    # Open output file
    with open(output_file, mode='w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=HEADERS)
        writer.writeheader()
        
        for idx, row in enumerate(input_rows):
            part_num = row.get('Mfg_Part_Num')
            desc = row.get('Part_Desc')
            manuf = row.get('Part_Manuf')
            
            print(f"[{idx+1}/{total_records}] Processing: {part_num} - {desc[:35]}...")
            
            # Retrieve from Gemini with retry logic
            success = False
            retries = 3
            enriched_data = None
            
            while retries > 0 and not success:
                try:
                    enriched_data = call_gemini(api_key, part_num, desc, manuf)
                    success = True
                except Exception as e:
                    retries -= 1
                    print(f"  Attempt failed ({3-retries}/3). Error: {str(e)}")
                    if retries > 0:
                        print("  Waiting 5 seconds before retrying...")
                        time.sleep(5)
            
            # Map values
            mapped_row = map_json_to_row(enriched_data, row)
            writer.writerow(mapped_row)
            f.flush() # ensure written to disk
            
            if success:
                processed_count += 1
                print(f"  --> Success! Brand: {mapped_row['BRAND_NAME']}, Category: {mapped_row['Classpath']}")
            else:
                print(f"  --> Failed to enrich {part_num}. Saved with base values.")
                
            # Rate limiting safety: 4 seconds sleep between calls (15 requests/minute max for free tier)
            time.sleep(4)
            
    print("\n====================================================")
    print(f"Processing Complete! Enriched {processed_count}/{total_records} rows successfully.")
    print(f"Output file: {output_file}")
    print("====================================================")

if __name__ == '__main__':
    main()
