/**
 * Search and filter utility
 */
class Search {
  /**
   * Search in array of objects
   * @param {Array} data - Data to search
   * @param {String} query - Search query
   * @param {Array} fields - Fields to search in
   * @returns {Array} Filtered results
   */
  static search(data, query, fields = []) {
    if (!query || query.trim() === '') {
      return data;
    }
    
    const searchTerm = query.toLowerCase().trim();
    
    return data.filter(item => {
      return fields.some(field => {
        const value = this.getNestedValue(item, field);
        if (value === null || value === undefined) return false;
        return value.toString().toLowerCase().includes(searchTerm);
      });
    });
  }

  /**
   * Filter data by criteria
   * @param {Array} data - Data to filter
   * @param {Object} filters - Filter criteria
   * @returns {Array} Filtered results
   */
  static filter(data, filters = {}) {
    return data.filter(item => {
      return Object.keys(filters).every(key => {
        const filterValue = filters[key];
        
        // Skip empty filters
        if (filterValue === '' || filterValue === null || filterValue === undefined) {
          return true;
        }
        
        const itemValue = this.getNestedValue(item, key);
        
        // Handle array filters (multiple values)
        if (Array.isArray(filterValue)) {
          return filterValue.includes(itemValue);
        }
        
        // Handle range filters (min-max)
        if (typeof filterValue === 'object' && (filterValue.min !== undefined || filterValue.max !== undefined)) {
          const numValue = parseFloat(itemValue);
          if (filterValue.min !== undefined && numValue < filterValue.min) return false;
          if (filterValue.max !== undefined && numValue > filterValue.max) return false;
          return true;
        }
        
        // Handle date filters
        if (key.includes('date') || key.includes('sana')) {
          return this.filterByDate(itemValue, filterValue);
        }
        
        // Exact match
        return itemValue === filterValue;
      });
    });
  }

  /**
   * Sort data
   * @param {Array} data - Data to sort
   * @param {String} sortBy - Field to sort by
   * @param {String} order - Sort order (asc/desc)
   * @returns {Array} Sorted data
   */
  static sort(data, sortBy, order = 'asc') {
    if (!sortBy) return data;
    
    return [...data].sort((a, b) => {
      const aValue = this.getNestedValue(a, sortBy);
      const bValue = this.getNestedValue(b, sortBy);
      
      // Handle null/undefined
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;
      
      // Handle numbers
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return order === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      // Handle strings
      const comparison = aValue.toString().localeCompare(bValue.toString());
      return order === 'asc' ? comparison : -comparison;
    });
  }

  /**
   * Filter by date range
   * @param {String} itemDate - Item date
   * @param {Object} filterDate - Filter date object
   * @returns {Boolean} Match result
   */
  static filterByDate(itemDate, filterDate) {
    if (typeof filterDate === 'string') {
      return itemDate.includes(filterDate);
    }
    
    if (typeof filterDate === 'object') {
      const date = this.parseDate(itemDate);
      if (!date) return false;
      
      if (filterDate.from) {
        const fromDate = new Date(filterDate.from);
        if (date < fromDate) return false;
      }
      
      if (filterDate.to) {
        const toDate = new Date(filterDate.to);
        if (date > toDate) return false;
      }
      
      return true;
    }
    
    return false;
  }

  /**
   * Parse date from various formats
   * @param {String} dateStr - Date string
   * @returns {Date|null} Parsed date
   */
  static parseDate(dateStr) {
    if (!dateStr) return null;
    
    // Try parsing DD/MM/YYYY, HH:MM:SS format
    const parts = dateStr.split(',')[0].split('/');
    if (parts.length === 3) {
      const [day, month, year] = parts;
      return new Date(year, month - 1, day);
    }
    
    return new Date(dateStr);
  }

  /**
   * Get nested object value by path
   * @param {Object} obj - Object
   * @param {String} path - Path (e.g., 'user.name')
   * @returns {*} Value
   */
  static getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Advanced search with filters, sort, and pagination
   * @param {Array} data - Data to process
   * @param {Object} options - Search options
   * @returns {Object} Processed result
   */
  static advancedSearch(data, options = {}) {
    const {
      query = '',
      searchFields = [],
      filters = {},
      sortBy = '',
      sortOrder = 'asc',
      page = 1,
      limit = 10
    } = options;
    
    // Search
    let result = this.search(data, query, searchFields);
    
    // Filter
    result = this.filter(result, filters);
    
    // Sort
    result = this.sort(result, sortBy, sortOrder);
    
    // Pagination
    const Pagination = require('./pagination');
    return Pagination.paginate(result, page, limit);
  }
}

module.exports = Search;
