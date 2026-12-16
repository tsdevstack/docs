# JWT Tokens

tsdevstack uses [JSON Web Tokens (JWT)](https://jwt.io/) for stateless authentication. Tokens are issued by the auth service and validated by [Kong](https://konghq.com/) before requests reach your backend services.

## Token types

### Access tokens

Short-lived tokens used for API authentication:

- **Lifetime**: Configurable via `ACCESS_TOKEN_TTL`
- **Usage**: Sent in Authorization header
- **Algorithm**: RS512 with a 3072-bit RSA key. Keys made before v0.15.0 are 2048-bit and sign RS256 until they're replaced. Kong accepts both.

```typescript
// Access token payload
{
  sub: 'user-123',           // User ID
  email: 'user@example.com',
  systemRole: 'USER',        // System role: USER or ADMIN
  roles: [],                 // Custom roles (see Roles)
  confirmed: true,           // Email confirmation status
  status: 'ACTIVE',          // Account status
  iss: 'auth-service',       // Issuer
  aud: 'kong',               // Audience (Kong validates this)
  iat: 1234567890,           // Issued at
  exp: 1234568790            // Expiration
}
```

### Refresh tokens

Longer-lived tokens used to obtain new access tokens:

- **Lifetime**: Configurable via `REFRESH_TOKEN_TTL`
- **Format**: Random 64-byte hex string (not a JWT)
- **Storage**: SHA-256 hashed before storing in database
- **Usage**: Exchanged for new access tokens via refresh endpoint
- **Rotation**: Each refresh issues a new token and invalidates the old one
- **Fresh claims**: A refresh reads the user from the database again, so changes to roles or confirmation status reach the access token at the next refresh ([Roles](/docs/authentication/roles#when-role-changes-take-effect))

## Token validation flow

1. Client sends request with `Authorization: Bearer <token>`
2. Kong validates JWT signature against JWKS endpoint
3. Kong extracts claims and passes user info to backend
4. Backend AuthGuard verifies the Kong trust token, then makes user info available via `req.user`

**Note:** JWT validation only happens for routes with `@ApiBearerAuth()`. See [Two-layer authentication](/docs/authentication/protected-routes#two-layer-authentication) for how Kong and AuthGuard work together.

## JWKS endpoint

The auth service exposes a JWKS (JSON Web Key Set) endpoint for public key discovery:

```
GET /auth/.well-known/jwks.json
```

Note: Route prefixes use the short service name (e.g., `/auth/`) not the full package name.

Kong fetches the keys from here, so replacing the key needs no Kong redeploy.

## Configuration

JWT keys are managed through the secrets system. The framework generates a 3072-bit RSA key pair automatically. Projects made before v0.15.0 have a 2048-bit key until you replace it (see [Key rotation](#key-rotation)).

| Secret | Description |
|--------|-------------|
| `JWT_PRIVATE_KEY_CURRENT` | RSA private key for signing |
| `JWT_PUBLIC_KEY_CURRENT` | RSA public key for verification |
| `JWT_KEY_ID_CURRENT` | Key ID (kid) for JWKS: the date and a random part, never the same twice |
| `JWT_*_PREVIOUS` | The key before the last rotation, published so tokens it signed stay valid |
| `ACCESS_TOKEN_TTL` | Access token lifetime in seconds |
| `REFRESH_TOKEN_TTL` | Refresh token lifetime in seconds |

To customize token expiry, add to `.secrets.user.json`:

```json
{
  "secrets": {
    "ACCESS_TOKEN_TTL": "1800",
    "REFRESH_TOKEN_TTL": "1209600"
  }
}
```

## OWASP alignment

The auth service template implements cryptographic best practices aligned with OWASP guidelines:

| Practice | Implementation | OWASP Reference |
|----------|---------------|-----------------|
| Asymmetric signing | RS512 (RSA-SHA512, 3072-bit key; RS256 for keys made before v0.15.0), preferred over symmetric HS256 | [JWT Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html) |
| Key rotation | Current + previous key pairs with `kid` headers | [Key Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html) |
| Short-lived access tokens | Configurable TTL (default 15 min) | [JWT Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html) |
| Refresh token hashing | SHA-256 hash stored in database, never plain text | [Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) |
| Refresh token rotation | Each refresh issues a new token and invalidates the old one | [Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) |
| CSPRNG token generation | `crypto.randomBytes` (64 bytes for refresh tokens) | [Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html) |
| Password hashing | bcrypt with configurable rounds (default 12) | [Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) |
| Timing-safe comparison | `crypto.timingSafeEqual` for token/key validation | [Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) |

## Key rotation

Two commands replace the signing key:

```bash
npx tsdevstack infra:rotate-jwt-key --env prod   # a cloud environment
npx tsdevstack rotate-jwt-key                    # your local secrets
```

It asks before replacing the key; `--yes` skips the question (needed in CI). Then:

1. The current key becomes the previous key (`JWT_*_PREVIOUS`), and a new 3072-bit key with a new key ID becomes the current one (`JWT_*_CURRENT`). It signs RS512.
2. Deploy the auth service (locally, restart it). It reads its keys at start, signs with the new key from then on, and keeps publishing the previous key in the JWKS.
3. Tokens signed with the previous key stay valid until they expire. Refresh tokens are not JWTs, so nobody is logged out.
4. Kong fetches the JWKS again the first time it sees a token with the new key ID.

Run `infra:rotate-jwt-key` once on every environment made before v0.15.0, to replace its 2048-bit key. Deploy the environment with v0.15.0 first (`infra:deploy`, Kong included): Kong accepts RS512 tokens from v0.15.0 on, and a token from the new key is RS512. Locally, run `npx tsdevstack sync` and restart the gateway container before `rotate-jwt-key`. The next rotation replaces the previous key.

Change the keys only with these commands. Kong keeps every key it has seen for 24 hours under its ID, so a new key with an ID that was used before would make Kong check new tokens against the old key, and logins would fail.

