/**
 * Pagination utility
 */
class Pagination {
  /**
   * Paginate array data
   * @param {Array} data - Data to paginate
   * @param {Number} page - Current page (1-indexed)
   * @param {Number} limit - Items per page
   * @returns {Object} Paginated result
   */
  static paginate(data, page = 1, limit = 10) {
    const totalItems = data.length;
    const totalPages = Math.ceil(totalItems / limit);
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * limit;
    const endIndex = startIndex + limit;
    
    const items = data.slice(startIndex, endIndex);
    
    return {
      items,
      pagination: {
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null,
        startIndex: startIndex + 1,
        endIndex: Math.min(endIndex, totalItems)
      }
    };
  }

  /**
   * Generate pagination links
   * @param {Object} pagination - Pagination object
   * @param {String} baseUrl - Base URL for links
   * @returns {Object} Pagination links
   */
  static generateLinks(pagination, baseUrl) {
    const { currentPage, totalPages } = pagination;
    const links = [];
    
    // Previous
    if (pagination.hasPrevPage) {
      links.push({
        label: 'Oldingi',
        page: currentPage - 1,
        url: `${baseUrl}?page=${currentPage - 1}`,
        active: false
      });
    }
    
    // Page numbers
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      links.push({
        label: i.toString(),
        page: i,
        url: `${baseUrl}?page=${i}`,
        active: i === currentPage
      });
    }
    
    // Next
    if (pagination.hasNextPage) {
      links.push({
        label: 'Keyingi',
        page: currentPage + 1,
        url: `${baseUrl}?page=${currentPage + 1}`,
        active: false
      });
    }
    
    return links;
  }
}

module.exports = Pagination;
