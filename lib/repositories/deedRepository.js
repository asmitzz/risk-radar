const fs = require('fs').promises;
const path = require('path');
const { PDFParse } = require('pdf-parse');
const deedHistory = require('../deed_history');

class DeedRepository {
  constructor() {
    this.deedDocsPath = path.join(process.cwd(), 'app/data/deed_history_docs');
  }

  /**
   * Normalize address for matching - removes all special chars and spaces
   * @param {string} address - Raw address string
   * @returns {string} - Normalized address
   */
  normalizeAddress(address) {
    return address
      .toLowerCase()
      .replace(/[^\w\s]/g, '') // Remove special characters
      .replace(/\s+/g, '') // Remove all spaces completely
      .trim();
  }

  /**
   * Extract key address components for flexible matching
   * @param {string} address - Raw address string
   * @returns {Array} - Array of key terms (street number, street name, city, zip)
   */
  extractAddressComponents(address) {
    const normalized = address.toLowerCase().replace(/[^\w\s]/g, ' ').trim();
    const words = normalized.split(/\s+/).filter(w => w.length > 0);
    return words;
  }

  /**
   * Normalize street type abbreviations for better matching
   * @param {string} text - Text to normalize
   * @returns {string} - Normalized text
   */
  normalizeStreetTypes(text) {
    const replacements = {
      'court': 'ct',
      'street': 'st',
      'drive': 'dr',
      'avenue': 'ave',
      'road': 'rd',
      'lane': 'ln',
      'boulevard': 'blvd',
      'circle': 'cir',
      'place': 'pl',
      'way': 'way',
      'parkway': 'pkwy',
      'terrace': 'ter',
      'trail': 'trl'
    };

    let normalized = text.toLowerCase();
    for (const [full, abbr] of Object.entries(replacements)) {
      normalized = normalized.replace(new RegExp(`\\b${full}\\b`, 'g'), abbr);
      normalized = normalized.replace(new RegExp(`\\b${abbr}\\b`, 'g'), abbr);
    }
    
    return normalized;
  }

  /**
   * Check if two addresses match using flexible partial matching
   * @param {string} searchAddress - Address being searched
   * @param {string} storedAddress - Address from lookup table
   * @returns {number} - Match score (0-1, higher is better)
   */
  calculateAddressMatchScore(searchAddress, storedAddress) {
    // Normalize both addresses
    const search = this.normalizeStreetTypes(searchAddress.toLowerCase().replace(/[^\w\s]/g, ' '));
    const stored = this.normalizeStreetTypes(storedAddress.toLowerCase().replace(/[^\w\s]/g, ' '));

    // Extract components
    const searchComponents = search.split(/\s+/).filter(w => w.length > 1);
    const storedComponents = stored.split(/\s+/).filter(w => w.length > 1);

    if (searchComponents.length === 0) return 0;

    // Count matching components
    let matches = 0;
    for (const searchComp of searchComponents) {
      if (storedComponents.some(storedComp => 
        storedComp === searchComp || 
        storedComp.includes(searchComp) || 
        searchComp.includes(storedComp)
      )) {
        matches++;
      }
    }

    // Calculate score: percentage of search components that matched
    const score = matches / searchComponents.length;
    
    // Bonus if street number matches (usually first component)
    if (searchComponents[0] && storedComponents[0] && searchComponents[0] === storedComponents[0]) {
      return Math.min(1.0, score + 0.2);
    }

    return score;
  }

  /**
   * Find PDF document matching the address
   * First checks the deed_history lookup table, then falls back to file system search
   * @param {string} address - Address to search for
   * @returns {Promise<string|null>} - Path to matching PDF or null
   */
  async findDeedDocument(address) {
    try {
      console.log('🔍 Searching for address:', address);

      // STEP 1: Check the deed_history lookup table with partial matching
      let bestMatch = null;
      let bestScore = 0;
      const MATCH_THRESHOLD = 0.6; // Require 60% component match

      for (const entry of deedHistory) {
        const score = this.calculateAddressMatchScore(address, entry.address);
        console.log(`Match score for "${entry.address}": ${score.toFixed(2)}`);
        
        if (score > bestScore && score >= MATCH_THRESHOLD) {
          bestScore = score;
          bestMatch = entry;
        }
      }

      if (bestMatch && bestMatch.document_path) {
        const filePath = path.join(this.deedDocsPath, bestMatch.document_path);
        
        // Verify the file exists
        try {
          await fs.access(filePath);
          console.log(`✅ Found document via lookup table (${(bestScore * 100).toFixed(0)}% match):`, bestMatch.document_path);
          console.log(`   Searched: "${address}"`);
          console.log(`   Matched:  "${bestMatch.address}"`);
          return filePath;
        } catch (err) {
          console.warn(`⚠️ Lookup table entry found but file doesn't exist: ${bestMatch.document_path}`);
          // Fall through to file system search
        }
      } else if (bestScore > 0) {
        console.log(`⚠️ Best match score ${(bestScore * 100).toFixed(0)}% is below threshold of ${MATCH_THRESHOLD * 100}%`);
      }

      // STEP 2: Fall back to file system search if not found in lookup table
      console.log('📂 Not found in lookup table, searching file system...');
      const files = await fs.readdir(this.deedDocsPath);
      const pdfFiles = files.filter(f => f.endsWith('.pdf'));
      
      console.log('Available PDF files:', pdfFiles);

      // Strategy 1: Try exact normalized match
      const normalized = this.normalizeAddress(address);
      console.log('Normalized search term:', normalized);
      
      let matchingFile = pdfFiles.find(file => {
        const fileNormalized = this.normalizeAddress(file);
        console.log(`Comparing "${normalized}" with "${fileNormalized}"`);
        return fileNormalized.includes(normalized);
      });

      // Strategy 2: If no match, try component matching (street number + street name + zip)
      if (!matchingFile) {
        console.log('Exact match failed, trying component matching...');
        const components = this.extractAddressComponents(address);
        console.log('Address components:', components);
        
        matchingFile = pdfFiles.find(file => {
          const fileNormalized = this.normalizeAddress(file);
          // Check if file contains the key components
          const hasAllComponents = components.every(component => {
            const comp = component.replace(/[^\w]/g, '').toLowerCase();
            return comp.length < 2 || fileNormalized.includes(comp);
          });
          if (hasAllComponents) {
            console.log(`Component match found: ${file}`);
          }
          return hasAllComponents;
        });
      }

      if (!matchingFile) {
        console.log('❌ No matching deed document found for:', address);
        console.log('Tried normalized:', normalized);
        return null;
      }

      const filePath = path.join(this.deedDocsPath, matchingFile);
      console.log('✅ Found matching document via file system:', matchingFile);
      
      return filePath;
    } catch (error) {
      console.error('Error finding deed document:', error);
      throw error;
    }
  }

  /**
   * Extract text from PDF document
   * @param {string} filePath - Path to PDF file
   * @returns {Promise<string>} - Extracted text content
   */
  async extractPdfText(filePath) {
    try {
      const dataBuffer = await fs.readFile(filePath);
      const parser = new PDFParse({ data: dataBuffer });
      const result = await parser.getText();
      
      console.log('PDF parsed successfully');
      console.log('Text length:', result.text.length);
      
      return result.text;
    } catch (error) {
      console.error('Error extracting PDF text:', error);
      throw new Error(`Failed to parse PDF: ${error.message}`);
    }
  }

  /**
   * Get deed history text for an address
   * @param {string} address - Address to search for
   * @returns {Promise<Object>} - Object with text and metadata
   */
  async getDeedHistoryText(address) {
    const filePath = await this.findDeedDocument(address);
    
    if (!filePath) {
      return {
        found: false,
        address,
        text: null,
        fileName: null
      };
    }

    const text = await this.extractPdfText(filePath);
    const fileName = path.basename(filePath);

    return {
      found: true,
      address,
      text,
      fileName,
      filePath
    };
  }
}

module.exports = new DeedRepository();
