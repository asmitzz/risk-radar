// Token Manager for Azure OAuth Authentication
// Handles token acquisition, caching, and refresh

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

class TokenManager {
  private static instance: TokenManager;
  private token: string | null = null;
  private expiresAt: number = 0;

  // Credentials (in production, use environment variables)
  private readonly TOKEN_ENDPOINT = 'https://login.microsoftonline.com/YOUR_TENANT_ID/oauth2/v2.0/token';
  private readonly CLIENT_ID = 'YOUR_CLIENT_ID';
  private readonly CLIENT_SECRET = 'YOUR_CLIENT_SECRET';
  private readonly SCOPE = 'YOUR_SCOPE/.default';

  private constructor() {}

  public static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  public async getToken(): Promise<string> {
    // Check if we have a valid cached token (with 5 minute buffer before expiry)
    if (this.token && Date.now() < this.expiresAt - 5 * 60 * 1000) {
      console.log('Using cached token, expires at:', new Date(this.expiresAt).toISOString());
      return this.token;
    }

    // Fetch fresh token
    console.log('Fetching fresh OAuth token...');
    
    try {
      const response = await fetch(this.TOKEN_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: this.CLIENT_ID,
          client_secret: this.CLIENT_SECRET,
          scope: this.SCOPE,
          grant_type: 'client_credentials'
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Token acquisition failed: ${response.status} ${errorText}`);
      }

      const data: TokenResponse = await response.json();
      
      // Cache the token
      this.token = data.access_token;
      this.expiresAt = Date.now() + data.expires_in * 1000;
      
      console.log('New token acquired, expires at:', new Date(this.expiresAt).toISOString());
      
      return this.token;
    } catch (error) {
      console.error('Error acquiring token:', error);
      throw new Error('Failed to acquire access token');
    }
  }

  public clearToken(): void {
    this.token = null;
    this.expiresAt = 0;
  }

  public getTokenExpiry(): Date | null {
    return this.expiresAt > 0 ? new Date(this.expiresAt) : null;
  }
}

export const tokenManager = TokenManager.getInstance();

