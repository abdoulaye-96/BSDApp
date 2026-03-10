const axios = require('axios');
const logger = require('../utils/logger');

/**
 * Recherche de livres via Google Books API
 */
async function searchGoogleBooks(query, limit = 10) {
  try {
    console.log("Requête envoyée :", query);
    const response = await axios.get('https://www.googleapis.com/books/v1/volumes', {
      params: {
        q: query,
        maxResults: limit,
        langRestrict: 'fr', // Prioriser les livres en français
      },
      timeout: 5000,
    });

    return (response.data.items || []).map((item) => {
      const volumeInfo = item.volumeInfo || {};
      return {
        title: volumeInfo.title || 'Sans titre',
        description: volumeInfo.description || volumeInfo.subtitle || '',
        authors: volumeInfo.authors || [],
        publisher: volumeInfo.publisher || '',
        publishedDate: volumeInfo.publishedDate || '',
        pageCount: volumeInfo.pageCount || 0,
        categories: volumeInfo.categories || [],
        imageUrl: volumeInfo.imageLinks?.thumbnail || volumeInfo.imageLinks?.smallThumbnail || '',
        previewLink: volumeInfo.previewLink || '',
        infoLink: volumeInfo.infoLink || '',
        externalId: item.id,
        source: 'google_books',
        type: 'book',
        url: volumeInfo.previewLink || volumeInfo.infoLink || '',
      };
    });
  } catch (error) {
    logger.error({ err: error, source: 'google_books' }, 'Google Books search failed');
    return [];
  }
}

/**
 * Recherche via Open Library API
 */
async function searchOpenLibrary(query, limit = 10) {
  try {
    console.log("Requête envoyée :", query);
    const response = await axios.get('https://openlibrary.org/search.json', {
      params: {
        q: query,
        limit: limit,
        language: 'fre', // Français
      },
      timeout: 5000,
    });

    return (response.data.docs || []).map((doc) => {
      const coverId = doc.cover_i;
      const imageUrl = coverId
        ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
        : '';

      return {
        title: doc.title || 'Sans titre',
        description: doc.first_sentence?.[0] || '',
        authors: doc.author_name || [],
        publishedDate: doc.first_publish_year?.toString() || '',
        isbn: doc.isbn?.[0] || '',
        externalId: doc.key?.replace('/works/', '') || doc.isbn?.[0] || '',
        source: 'open_library',
        type: 'book',
        url: `https://openlibrary.org${doc.key || ''}`,
        imageUrl,
      };
    });
  } catch (error) {
    logger.error({ err: error, source: 'open_library' }, 'Open Library search failed');
    return [];
  }
}

/**
 * Recherche combinée sur plusieurs sources
 */
async function searchExternalResources(query, options = {}) {
  const { limit = 20, sources = ['google_books', 'open_library'] } = options;

  console.log("Requête envoyée :", query);
  const results = [];
  const promises = [];

  if (sources.includes('google_books')) {
    promises.push(searchGoogleBooks(query, Math.ceil(limit / 2)));
  }

  if (sources.includes('open_library')) {
    promises.push(searchOpenLibrary(query, Math.ceil(limit / 2)));
  }

  try {
    const allResults = await Promise.all(promises);
    // Combiner et dédupliquer les résultats
    const seen = new Set();
    for (const sourceResults of allResults) {
      for (const item of sourceResults) {
        // Utiliser le titre comme clé de déduplication
        const key = item.title.toLowerCase().trim();
        if (!seen.has(key) && results.length < limit) {
          seen.add(key);
          results.push(item);
        }
      }
    }

    return results;
  } catch (error) {
    logger.error({ err: error }, 'External search failed');
    return [];
  }
}

module.exports = {
  searchExternalResources,
  searchGoogleBooks,
  searchOpenLibrary,
};

