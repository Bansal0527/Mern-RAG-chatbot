#!/bin/bash
set -e
# Add comment above the csrf import
sed -i.bak '1a\
// CSRF (Cross-Site Request Forgery) protection middleware\
' backend/index.js && rm backend/index.js.bak

# Add comment above the csrf middleware usage
sed -i.bak '/^app.use(csrf({ cookie: true }));$/i\
// Enable CSRF protection using cookie-based tokens to prevent forged requests\
' backend/index.js && rm backend/index.js.bak