# ZenLight
## Local account service

Use Node 24 with MongoDB. Run `npm ci` and `npm start`. The API listens on loopback port 5500 by default. Supply MONGO_URI through the environment in production and use a TLS reverse proxy with edge request limits. Set HOST only for an intentional deployment. Do not expose MongoDB directly.

POST /login/account/create accepts username and password (15+ characters). POST /login/account checks credentials only and does not issue a session. DELETE /login/account/:id requires the same account's username and password. The static mock-up is separate.

**Upgrade note** Existing plaintext records cannot sign in. Before accepting traffic, require a verified password reset for those accounts, store a fresh passwordHash and remove the legacy password field from the private database. Treat previously stored passwords as exposed. This code does not erase historical records or backups.
