# Cryptography

Where a tsdevstack project uses cryptography, what protects each part, and who controls it: the framework, your cloud provider, or Node.js.

## At a glance

| Use | What protects it | Controlled by |
|-----|------------------|---------------|
| Login tokens (access JWT) | RS512 signatures with a 3072-bit RSA key | tsdevstack (auth template) |
| Refresh tokens | 64 random bytes, stored as a SHA-256 hash | tsdevstack (auth template) |
| Passwords | bcrypt, 12 rounds by default | tsdevstack (auth template) |
| API keys | Stored and checked as SHA-256 hashes | tsdevstack |
| Gateway to service | A shared random token Kong adds to every request (`X-Kong-Trust`) | tsdevstack |
| HTTPS from visitors | TLS at the cloud's edge, with post-quantum key exchange | Your cloud provider; tsdevstack picks the settings |
| HTTPS certificates | Issued and renewed by the cloud | Your cloud provider |
| Services' outgoing connections (cloud APIs, database, Redis) | Node.js 24 TLS (OpenSSL 3.5), with post-quantum key exchange where the other side supports it | Node.js |
| Data at rest | Cloud-managed encryption keys | Your cloud provider |

## Post-quantum key exchange

Every HTTPS connection starts with a key exchange. A hybrid post-quantum key exchange (for example `X25519MLKEM768`) combines a classical method with ML-KEM, the key exchange NIST standardized for post-quantum cryptography. The connection stays protected as long as either of the two holds. Browsers and clients that offer it get it; others fall back to a classical key exchange.

| | GCP | AWS | Azure |
|---|-----|-----|-------|
| Visitor to the cloud's edge | Load balancer: on by default since October 2026 | CloudFront: on by default | Front Door: on by default (the "Standard" key exchange policy) |
| TLS versions accepted | 1.2 and 1.3 (SSL policy `MODERN`, minimum TLS 1.2) | 1.2 and 1.3 (`TLSv1.2_2021`) | 1.2 and 1.3 (minimum TLS 1.2) |

Each cloud's post-quantum setting covers the connection from the visitor to its edge. The connection from the edge to your services is the cloud's own. On AWS, the load balancer behind CloudFront uses `ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09`, AWS's recommended policy, which offers post-quantum key exchange; CloudFront connects to it with TLS 1.2 today, so that connection uses a classical key exchange until CloudFront supports more.

Your services' own outgoing connections use Node.js 24, whose OpenSSL 3.5 offers `X25519MLKEM768` by default.

## Login token keys

The auth service signs login tokens with RS512 (RSA with SHA-512) and a 3072-bit key. Kong checks every token against the public keys the auth service publishes (JWKS), and accepts RS512 and RS256.

- New projects and new environments get a 3072-bit key.
- Projects made before v0.15.0 have a 2048-bit key, which signs RS256, until you replace it with `infra:rotate-jwt-key` (`rotate-jwt-key` for your local secrets). See [Key rotation](/docs/authentication/jwt-tokens#key-rotation).
- Post-quantum signatures (ML-DSA) for tokens need support in the token libraries and in the gateway's token check, which isn't available yet. The framework will add them when it is.

## Certificates

Your cloud provider issues and renews the HTTPS certificates: AWS Certificate Manager, Google Certificate Manager, and Azure Front Door managed certificates. No public certificate authority issues post-quantum certificates yet. When they do, the clouds' managed certificates will follow.

## Further reading

- [NIST post-quantum cryptography standards](https://csrc.nist.gov/projects/post-quantum-cryptography)
- NSA, [Immediate Actions to Push Toward Post-Quantum](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) (December 2026)
- Google Cloud, [Post-quantum TLS](https://docs.cloud.google.com/load-balancing/docs/post-quantum-tls)
- AWS, [Security policies for your Application Load Balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html)
- Microsoft, [TLS key exchange policy in Azure Front Door](https://learn.microsoft.com/azure/frontdoor/tls-key-exchange-policy)
