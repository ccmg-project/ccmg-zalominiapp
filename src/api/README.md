# API Layer

This folder contains all API-related code for the application.

## Structure

```
api/
├── client.ts          # Axios HTTP client configuration
├── endpoints.ts       # API endpoint constants
├── firebase.api.ts    # Firebase Firestore wrapper
└── README.md          # This file
```

## Usage

### HTTP Client (REST API)

```typescript
import { apiClient } from '@/api/client';

// GET request
const response = await apiClient.get('/users/123');

// POST request
const response = await apiClient.post('/users', { name: 'John' });
```

### Firebase API

```typescript
import { getDocumentById, queryDocuments, where } from '@/api/firebase.api';

// Get single document
const user = await getDocumentById('users', 'user123');

// Query with conditions
const users = await queryDocuments('users', where('age', '>', 18));
```

## Best Practices

1. **Use API layer in services**: Don't call API directly from components
2. **Error handling**: All API calls should be wrapped in try-catch
3. **Type safety**: Always specify response types
4. **Logging**: API client logs all requests/responses automatically
