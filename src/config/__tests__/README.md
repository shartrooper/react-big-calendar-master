# Testing the Singleton Pattern in ConfigManager

This directory contains tools to verify that the ConfigManager correctly implements the singleton pattern for token acquisition.

## What is the Singleton Pattern?

The singleton pattern ensures that only **one instance** of a resource or operation exists at any given time. In our ConfigManager, this means:

1. **Only one HTTP request** is made to fetch the token, even if multiple components request it simultaneously
2. **All components get the same token** from the single request
3. **The token is cached** after the first successful fetch
4. **Failed requests reset the state** to allow retry

## Manual Testing

### Option 1: Browser Console Testing

1. Open your browser's developer console
2. Import the demo functions:

   ```javascript
   import { demonstrateSingletonPattern, quickSingletonTest } from './singleton-demo'
   ```

3. Run the full demonstration:

   ```javascript
   demonstrateSingletonPattern()
   ```

4. Or run a quick test:
   ```javascript
   quickSingletonTest()
   ```

### Option 2: Direct Testing in Code

You can test the singleton pattern directly in your application:

```typescript
import configManager from '../config'

// Test multiple simultaneous calls
async function testSingleton() {
  // Clear any existing token
  configManager.clearToken()

  // Mock fetch to track calls
  let fetchCallCount = 0
  const originalFetch = global.fetch

  global.fetch = async (...args) => {
    fetchCallCount++
    console.log(`Fetch call #${fetchCallCount}`)
    return {
      ok: true,
      json: () => Promise.resolve({
        access_token: 'test-token-123',
        refresh_token: 'test-refresh',
        fetched_at: new Date().toISOString()
      })
    }
  } as any

  // Fire multiple simultaneous requests
  const promises = [
    configManager.getAccessToken(),
    configManager.getAccessToken(),
    configManager.getAccessToken(),
    configManager.getAccessToken(),
    configManager.getAccessToken()
  ]

  const tokens = await Promise.all(promises)

  console.log(`Fetch calls made: ${fetchCallCount} (should be 1)`)
  console.log(`All tokens identical: ${new Set(tokens).size === 1}`)
  console.log(`Singleton working: ${fetchCallCount === 1 && new Set(tokens).size === 1}`)

  // Restore original fetch
  global.fetch = originalFetch
}

testSingleton()
```

## Expected Results

When the singleton pattern is working correctly, you should see:

### ✅ Multiple Simultaneous Calls

- **1 HTTP request** made for 5 simultaneous `getAccessToken()` calls
- **All tokens identical** - same token returned to all callers
- **Console output**: "🎯 SINGLETON PATTERN WORKING: Only 1 HTTP request for 5 simultaneous calls!"

### ✅ Token Caching

- **0 additional HTTP requests** for subsequent calls
- **Same token returned** from cache
- **Console output**: "🎯 CACHING WORKING: No additional HTTP requests, using cached token!"

### ✅ Token Clearing

- **1 new HTTP request** after calling `clearToken()`
- **New token received**
- **Console output**: "🎯 TOKEN CLEARING WORKING: New HTTP request made after clearing!"

### ✅ Error Recovery

- **Failed requests reset singleton state**
- **Retry attempts work correctly**
- **Console output**: "🎯 ERROR RECOVERY WORKING: Failed request reset singleton state!"

## Key Singleton Behaviors Verified

1. **Race Condition Prevention**: Multiple simultaneous requests don't create multiple HTTP calls
2. **Efficient Caching**: Token is cached after first successful fetch
3. **Consistent State**: All components get the same token
4. **Error Recovery**: Failed requests reset the singleton state for retry
5. **Memory Management**: Proper cleanup of promises and state

## Real-World Scenario

In the calendar application:

- `TeamCalendar` component loads
- Multiple `useQuery` hooks trigger API calls
- Each API call needs a token via axios interceptor
- **Without singleton**: Could make 5+ token requests
- **With singleton**: Makes exactly 1 token request, all API calls share the same token

This ensures efficient, predictable token management across the entire application!

## Files

- `singleton-demo.ts` - Comprehensive demonstration functions
- `README.md` - This documentation file

## Running the Demo

The demo functions are automatically available in the browser console when the application loads. Look for the message:

```
🔧 Singleton demo functions available:
  - demonstrateSingletonPattern()
  - quickSingletonTest()
```
