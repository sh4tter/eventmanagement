// Excel file parsing utility for React Native
import * as XLSX from 'xlsx';
import { createAttendee } from '../types';

// Parse Excel file and extract attendees
export const parseExcelFile = async (fileUri) => {
  try {
    // For React Native, we need to read the file as base64
    const response = await fetch(fileUri);
    const arrayBuffer = await response.arrayBuffer();
    
    // Parse the Excel file
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    
    // Get the first worksheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    // Process the data
    const attendees = processExcelData(jsonData);
    
    return {
      success: true,
      attendees: attendees,
      message: `Successfully imported ${attendees.length} attendees`
    };
  } catch (error) {
    console.error('Error parsing Excel file:', error);
    return {
      success: false,
      attendees: [],
      message: 'Failed to parse Excel file. Please check the file format.'
    };
  }
};

// Process the raw Excel data and convert to attendee objects
const processExcelData = (jsonData) => {
  const attendees = [];
  
  console.log('Processing Excel data:', jsonData);
  
  if (!jsonData || jsonData.length < 2) {
    console.log('No data or insufficient rows');
    return attendees;
  }
  
  // Skip the header row (first row)
  for (let i = 1; i < jsonData.length; i++) {
    const row = jsonData[i];
    console.log(`Processing row ${i}:`, row);
    
    // Skip empty rows
    if (!row || row.length < 2) {
      console.log(`Skipping row ${i} - empty or insufficient columns`);
      continue;
    }
    
    const name = row[0] ? String(row[0]).trim() : '';
    const mobile = row[1] ? String(row[1]).trim() : '';
    
    console.log(`Row ${i} - Name: "${name}", Mobile: "${mobile}"`);
    
    // Skip rows with empty name or mobile
    if (!name || !mobile) {
      console.log(`Skipping row ${i} - empty name or mobile`);
      continue;
    }
    
    // Clean mobile number (remove spaces, dashes, etc.)
    const cleanMobile = mobile.replace(/[\s\-\(\)]/g, '');
    console.log(`Row ${i} - Cleaned mobile: "${cleanMobile}"`);
    
    // Validate mobile number (should be 8-15 digits)
    if (cleanMobile.length >= 8 && cleanMobile.length <= 15 && /^\d+$/.test(cleanMobile)) {
      console.log(`Row ${i} - Valid mobile, adding attendee`);
      attendees.push(createAttendee({
        name: name,
        mobile: cleanMobile
      }));
    } else {
      console.log(`Row ${i} - Invalid mobile number: length=${cleanMobile.length}, isDigits=${/^\d+$/.test(cleanMobile)}`);
    }
  }
  
  console.log(`Total attendees processed: ${attendees.length}`);
  return attendees;
};

// Alternative method for CSV files
export const parseCSVFile = async (fileUri) => {
  try {
    const response = await fetch(fileUri);
    const csvText = await response.text();
    
    const lines = csvText.split('\n');
    const attendees = [];
    
    // Skip header row
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Split by comma and handle quoted values
      const columns = parseCSVLine(line);
      
      if (columns.length >= 2) {
        const name = columns[0].trim();
        const mobile = columns[1].trim().replace(/[\s\-\(\)]/g, '');
        
        if (name && mobile && mobile.length >= 8 && mobile.length <= 15 && /^\d+$/.test(mobile)) {
          attendees.push(createAttendee({
            name: name,
            mobile: mobile
          }));
        }
      }
    }
    
    return {
      success: true,
      attendees: attendees,
      message: `Successfully imported ${attendees.length} attendees from CSV`
    };
  } catch (error) {
    console.error('Error parsing CSV file:', error);
    return {
      success: false,
      attendees: [],
      message: 'Failed to parse CSV file. Please check the file format.'
    };
  }
};

// Helper function to parse CSV line with proper handling of quoted values
const parseCSVLine = (line) => {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current);
  return result;
};

// Validate Excel file format
export const validateExcelFile = (fileName) => {
  const validExtensions = ['.xlsx', '.xls', '.csv'];
  const extension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
  
  return validExtensions.includes(extension);
};

// Get file type from filename
export const getFileType = (fileName) => {
  const extension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
  
  switch (extension) {
    case '.xlsx':
    case '.xls':
      return 'excel';
    case '.csv':
      return 'csv';
    default:
      return 'unknown';
  }
};

