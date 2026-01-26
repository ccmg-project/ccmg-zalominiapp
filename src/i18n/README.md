# i18n (Internationalization)

This folder contains all translation files and i18n configuration.

## Structure

```
i18n/
├── index.ts           # i18n configuration and helper functions
├── vi.json            # Vietnamese translations
├── en.json            # English translations
└── README.md          # This file
```

## Usage

### Basic Translation

```typescript
import { t } from '@/i18n';

// Simple translation
const text = t('common.loading'); // "Đang tải..."

// Nested keys
const greeting = t('home.greeting'); // "Xin chào"
```

### Change Language

```typescript
import { setLanguage } from '@/i18n';

// Switch to English
setLanguage('en');
```

### Get Current Language

```typescript
import { getCurrentLanguage } from '@/i18n';

const lang = getCurrentLanguage(); // 'vi' or 'en'
```

## Adding New Translations

1. Add key to `vi.json` and `en.json`
2. Use `t('your.new.key')` in components

## Best Practices

1. **Use dot notation**: `category.subcategory.key`
2. **Keep keys lowercase**: `common.loading` not `Common.Loading`
3. **Group by feature**: `auth.*`, `home.*`, `topics.*`
4. **No hardcoded text**: Always use `t()` function
