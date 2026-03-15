# Token Configuration Setup

This document explains how to configure token authentication for both development and production environments.

## Development Setup

For local development, create a `token.json` file in the `public` directory:

### 1. Create `public/token.json`

```json
{
  "access_token": "your_development_token_here",
  "refresh_token": "your_refresh_token_here", 
  "fetched_at": "2025-01-31 12:00:00"
}
```

### 2. How it works

- The ConfigManager automatically detects development mode (`import.meta.env.DEV`)
- It first tries to load from `/token.json` (served from the `public` directory)
- If that fails, it falls back to `VITE_TOKEN_URL` if configured
- No CORS issues since the file is served locally

### 3. Benefits

- ✅ No CORS issues
- ✅ Easy to update during development
- ✅ No need for environment variables in development
- ✅ Git can ignore the file for security

## Production Setup

For production deployment, use the `VITE_TOKEN_URL` environment variable:

### 1. Set Environment Variable

```bash
VITE_TOKEN_URL=https://your-server.com/api/token-endpoint
```

### 2. Server Requirements

Your token endpoint should:
- Return JSON in the format shown above
- Handle CORS if needed (since you're deploying on the same server, this shouldn't be an issue)
- Return HTTP 200 status for successful requests

### 3. How it works

- In production mode, ConfigManager only uses `VITE_TOKEN_URL`
- No local file loading in production
- Direct HTTP request to your configured endpoint

## Token Format

Both development and production should return this JSON structure:

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "fetched_at": "2025-01-31 12:17:44"
}
```

## Security Notes

### Development
- Add `public/token.json` to `.gitignore` if it contains real tokens
- Use development/test tokens only
- The sample file contains dummy tokens for reference

### Production
- Use environment variables for sensitive URLs
- Ensure your token endpoint is properly secured
- Consider token expiration and refresh mechanisms

## Example Configuration

### `.gitignore` (recommended)
```
# Local development tokens
public/token.json
```

### Production Environment
```bash
VITE_TOKEN_URL=https://api.yourdomain.com/custom/auth/api/safeguard_token.json
```

## Troubleshooting

### Development Issues
1. **File not found**: Ensure `public/token.json` exists and is valid JSON
2. **Invalid token**: Check the token format matches the required structure
3. **Console errors**: Check browser console for detailed error messages

### Production Issues
1. **Environment variable not set**: Verify `VITE_TOKEN_URL` is configured
2. **Network errors**: Check if the endpoint is accessible
3. **CORS issues**: Since you're deploying on the same server, this shouldn't occur

### Debugging
- Check console logs for token source information
- Use `configManager.getTokenSource()` to see current configuration
- Verify `configManager.isConfigured()` returns `true`

## Migration Path

When moving from development to production:

1. **Test locally** with `public/token.json`
2. **Set production environment** variable `VITE_TOKEN_URL`
3. **Deploy** - the app will automatically use the production URL
4. **Verify** token fetching works in production environment

The ConfigManager handles the environment detection automatically! 