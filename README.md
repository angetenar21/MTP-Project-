# ISRM Rock Laboratory Testing System

A digital platform for standardized rock mechanics laboratory testing, data entry, automated calculations, and ISRM-compliant electronic reporting. Based on Zheng et al. (2014) — Rock Mechanics and Rock Engineering.

## Features
- **Test Methods Overview:** Supports 10 ISRM Suggested Methods including UCS, Triaxial, Tensile, Point Load, etc.
- **Automated Calculations:** Real-time formula engine for processing raw testing machine data.
- **Data Export:** Export reports in CSV, XML, Excel, and AGS4NZ formats.
- **Project Information:** Capture essential project and apparatus metadata.

## Setup
1. Clone the repository.
2. Install dependencies for the server and client:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
3. Run the development server and client:
   ```bash
   npm run server
   npm run client
   ```

**MTP Project — Department of Mining Engineering, IIT Kharagpur.**
Developed by Manish Yadav (21MI31041).
