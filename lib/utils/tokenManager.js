const axios = require('axios');

// Azure OAuth2 configuration
const TOKEN_ENDPOINT = 'https://login.microsoftonline.com/4cc65fd6-9c76-4871-a542-eb12a5a7800c/oauth2/v2.0/token';

// Shared token cache (singleton pattern)
let tokenCache = null;

/**
 * Get Azure access token with intelligent caching
 * - Caches token for full duration (60 mins)
 * - Returns cached token if still valid (5 min buffer)
 * - Automatically refreshes when expired
 */
async function getAccessToken() {
  const now = Date.now();
  
  // Return cached token if still valid (with 5 minute buffer for safety)
  if (tokenCache && tokenCache.expiresAt > now) {
    const minutesRemaining = Math.floor((tokenCache.expiresAt - now) / 60000);
    console.log(`🔑 Using cached token (${minutesRemaining} minutes remaining)`);
    return tokenCache.token;
  }

  console.log('🔑 Fetching new Azure access token...');
  
  try {
    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.AZURE_CLIENT_ID,
      client_secret: process.env.AZURE_CLIENT_SECRET,
      scope: process.env.AZURE_SCOPE || '2ff814a6-3304-4ab8-85cb-cd0e6f879c1d/.default',
    });

    const response = await axios.post(TOKEN_ENDPOINT, params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 120000 // 2 minute timeout
    });

    const data = response.data;
    const expiresInSeconds = data.expires_in; // Usually 3600 (60 minutes)
    
    // Cache token with 5-minute safety buffer
    tokenCache = {
      token: data.access_token,
      expiresAt: now + (expiresInSeconds - 300) * 1000, // Expire 5 mins early
      actualExpiry: now + expiresInSeconds * 1000,
      fetchedAt: new Date().toISOString()
    };

    console.log(`✅ Token acquired (valid for ${Math.floor(expiresInSeconds / 60)} minutes)`);
    console.log(`   Cached until: ${new Date(tokenCache.expiresAt).toLocaleTimeString()}`);
    
    return tokenCache.token;
  } catch (error) {
    console.error('❌ Token fetch error:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw new Error(`Token fetch failed: ${error.response?.data?.error_description || error.message}`);
  }
}

/**
 * Get token cache status (for debugging)
 */
function getTokenStatus() {
  if (!tokenCache) {
    return {
      cached: false,
      message: 'No token cached'
    };
  }

  const now = Date.now();
  const isValid = tokenCache.expiresAt > now;
  const minutesRemaining = Math.floor((tokenCache.expiresAt - now) / 60000);
  const actualMinutesRemaining = Math.floor((tokenCache.actualExpiry - now) / 60000);

  return {
    cached: true,
    valid: isValid,
    minutesRemaining,
    actualMinutesRemaining,
    fetchedAt: tokenCache.fetchedAt,
    expiresAt: new Date(tokenCache.expiresAt).toISOString(),
    actualExpiresAt: new Date(tokenCache.actualExpiry).toISOString()
  };
}

/**
 * Clear token cache (force refresh on next request)
 */
function clearTokenCache() {
  console.log('🗑️  Token cache cleared');
  tokenCache = null;
}

module.exports = {
  getAccessToken,
  getTokenStatus,
  clearTokenCache
};
