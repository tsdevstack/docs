---
title: 'The December 2026 cryptography warnings, and what I changed in tsdevstack'
description: 'Two AI labs found weaknesses in some of the cryptography that protects the internet, and the NSA published six actions. What was actually said, what it means for a typical web stack, and what tsdevstack v0.15.0 changes.'
date: '2026-12-06'
sidebar: false
outline: false
head:
  - - link
    - rel: canonical
      href: 'https://tsdevstack.dev/blog/the-december-2026-cryptography-warnings-and-what-i-changed'
  - - meta
    - property: 'og:title'
      content: 'The December 2026 cryptography warnings, and what I changed in tsdevstack'
  - - meta
    - property: 'og:description'
      content: 'Two AI labs found weaknesses in some of the cryptography that protects the internet, and the NSA published six actions. What was actually said, what it means for a typical web stack, and what tsdevstack v0.15.0 changes.'
  - - meta
    - property: 'og:image'
      content: 'https://tsdevstack.dev/blog/post-quantum-december-2026.webp'
  - - meta
    - property: 'og:type'
      content: 'article'
  - - meta
    - property: 'article:published_time'
      content: '2026-12-06'
  - - meta
    - name: 'twitter:card'
      content: 'summary_large_image'
  - - meta
    - name: 'twitter:image'
      content: 'https://tsdevstack.dev/blog/post-quantum-december-2026.webp'
  - - script
    - type: 'application/ld+json'
      children: '{"@context":"https://schema.org","@type":"Article","headline":"The December 2026 cryptography warnings, and what I changed in tsdevstack","author":{"@type":"Person","name":"gyorgy"},"datePublished":"2026-12-06","dateModified":"2026-12-06","image":"https://tsdevstack.dev/blog/post-quantum-december-2026.webp","mainEntityOfPage":"https://tsdevstack.dev/blog/the-december-2026-cryptography-warnings-and-what-i-changed"}'
---

![The December 2026 cryptography warnings, and what I changed in tsdevstack](/blog/post-quantum-december-2026.webp)

# The December 2026 cryptography warnings, and what I changed in tsdevstack

In the first week of December, two AI labs said they had found weaknesses in some of the cryptography that protects the internet, and the NSA published concrete steps to move to post-quantum cryptography faster.

No algorithm was named. Nobody said anything is broken today. But the advice that came with it was concrete, and most of it lands on things a web stack actually uses: TLS, signing keys, certificates.

I build [tsdevstack](https://tsdevstack.dev), an open-source full-stack framework. It comes with a login service, an API gateway and secrets handling, and it generates the production infrastructure for a whole project on GCP, AWS, and Azure.

So part of the [cryptography in every tsdevstack project](https://tsdevstack.dev/docs/security/cryptography) is my code and my settings, and I had to answer one question quickly: which part of this is my job, and which belongs to the clouds? Here's what was said, what it means in practice, and what changed in tsdevstack v0.15.0.

## What was said

**The joint statement.** On December 5, Anthropic and OpenAI published a short [joint statement](https://www.anthropic.com/news/joint-statement-cryptography):

> "while testing unreleased models, researchers at Anthropic and OpenAI separately found weaknesses in some of the cryptography that protects the internet. The weaknesses are in the underlying mathematics and have always existed."

One more sentence matters just as much:

> "These findings do not affect NIST's post-quantum standards and they aren't an immediate threat to the public."

The post-quantum standards, they add, "rely on different math principles that do not share the same weaknesses". Both labs say they're moving their own systems to post-quantum cryptography in the first half of 2027, and they point everyone to "the steps the NSA has laid out". They don't publish their methods. The statement also says the US government's announcement on December 2 referred to these findings. The NSA's part of it is its [press release](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) and the advisory below.

**The NSA advisory.** The steps are in the NSA's advisory [Immediate Actions to Push Toward Post-Quantum](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF) (PP-26-4956). It's written for national security systems, but the actions are general, and they're "ordered to emphasize quick wins with the broadest reach first":

1. **Inventory** where you use cryptography for "key establishment, signatures, and certificates", and flag what the NSA's lists don't approve, for example "elliptic curves other than P-384 or P-521 for ECDH or ECDSA, EdDSA".
2. **Move TLS to 1.3**, "Enabling PQC settings where available; otherwise configure to the strongest approved classical options", with hybrid key exchange (the advisory cites [RFC 10024](https://datatracker.ietf.org/doc/rfc10024/)). Where TLS 1.3 isn't possible, use TLS 1.2 with the interim algorithm list.
3. **Roots of trust:** "Verify the use of RSA 3K or P-384 as the base size for roots".
4. **Replace or reissue certificates** on deprecated algorithms, and re-sign software.
5. **Update software that can do post-quantum**, then: "Do not leave non-PQC defaults in place."
6. **Triage what can't be upgraded yet:** isolate it and plan its replacement.

Its appendix has two lists. The target (CNSA 2.0): ML-KEM-1024 for key exchange, ML-DSA-87 for signatures, AES-256, SHA-384 or SHA-512. The interim (CNSA 1.0): ECDH and ECDSA on P-384, RSA and Diffie-Hellman from 3072 bits, AES-256, SHA-384.

ML-KEM and ML-DSA are the [NIST post-quantum standards](https://csrc.nist.gov/projects/post-quantum-cryptography), the ones the joint statement says are not affected.

## What it means for a web stack

It helps to split cryptography into three jobs, because they don't age the same way.

**Key exchange is the urgent one.** Every HTTPS connection starts by agreeing on a key. If that agreement can be broken one day, traffic recorded today can be read then. That's why the advisory puts TLS second, right after the inventory. The fix already exists: a hybrid key exchange like `X25519MLKEM768` combines a classical method with ML-KEM, and the connection stays protected as long as either one holds.

**Signatures can wait a little.** A signature can't be attacked later on recorded traffic. To forge one, an attacker has to break the key while it's still in use. So replacing signing keys matters, but on a slower schedule, and being able to replace them easily matters most.

**Symmetric encryption and hashes are fine.** AES-256 and SHA-384 or SHA-512 are on the NSA's target list.

## Who controls what in a tsdevstack project

The inventory was the useful part. A tsdevstack project uses a handful of cryptographic pieces, and most of them aren't the framework's:

| Use | What protects it | Controlled by |
|-----|------------------|---------------|
| HTTPS from visitors | TLS at the cloud's edge, with post-quantum key exchange | The cloud; tsdevstack picks the settings |
| HTTPS certificates | Issued and renewed by the cloud | The cloud |
| Login tokens | RS512 signatures with a 3072-bit RSA key | tsdevstack (auth template) |
| Passwords, refresh tokens, API keys | bcrypt, random tokens, SHA-256 hashes | tsdevstack, nothing public-key here |
| Services' outgoing connections | Node.js 24 TLS, with post-quantum key exchange where the other side supports it | Node.js |
| Data at rest | Cloud-managed keys | The cloud |

The one piece of public-key cryptography the framework owns is the login token signing key. Everything else is either the cloud's, or not public-key at all.

A longer version of this table is on the new [Cryptography](https://tsdevstack.dev/docs/security/cryptography) page. Encryption at rest and in transit, cloud by cloud, is in [Compliance Readiness](https://tsdevstack.dev/docs/security/compliance-readiness#encryption).

## What the clouds already do

The good news: all three clouds already offer visitors a hybrid post-quantum key exchange at their edge, by default.

- **GCP:** load balancers have used `X25519MLKEM768` by default since October 2026, and it becomes always on after October 2027 ([Google's post-quantum TLS page](https://docs.cloud.google.com/load-balancing/docs/post-quantum-tls)).
- **AWS:** CloudFront offers it to visitors in all its security policies. Load balancers need an opt-in policy with "PQ" in its name, and AWS recommends `ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09` ([AWS load balancer security policies](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html)).
- **Azure:** Front Door's default key exchange policy includes the hybrid groups ([Azure Front Door TLS key exchange policy](https://learn.microsoft.com/azure/frontdoor/tls-key-exchange-policy)).

None of them issues post-quantum certificates yet, because no public certificate authority does.

I also checked the runtime. Node.js 24 ships with OpenSSL 3.5, and in the `node:24.24.0-slim` image that tsdevstack v0.15.0 builds on (OpenSSL 3.5.10) a plain TLS connection to a server that supports it negotiated `X25519MLKEM768` on its own. So services' outgoing connections are already hybrid wherever the other side is.

## What changed in tsdevstack v0.15.0

**Login tokens are signed with a 3072-bit RSA key and SHA-512 (RS512).** 3072 bits is the RSA size on the NSA's interim list, and the size the advisory names as the base for roots of trust. SHA-512 is on its target list. New projects and new environments get this key from the start. Older 2048-bit keys keep signing with RS256 until they're replaced, and the gateway accepts both.

**The key can be replaced with one command.** Being able to swap a signing key quickly matters more than its size:

```bash
npx tsdevstack infra:rotate-jwt-key --env prod   # a cloud environment
npx tsdevstack rotate-jwt-key                    # your local secrets
```

The current key becomes the previous one and stays published, so tokens it signed stay valid until they expire. Refresh tokens aren't affected, so nobody is logged out. Each new key gets a fresh ID, because the gateway caches keys by ID. Projects made before v0.15.0 deploy v0.15.0 first, so the gateway accepts RS512, then run it once per environment to get the 3072-bit key. The steps are in [Key rotation](https://tsdevstack.dev/docs/authentication/jwt-tokens#key-rotation).

**GCP requires TLS 1.2.** tsdevstack attaches an SSL policy to the load balancer, with the `MODERN` profile and TLS 1.2 as the minimum. Google's post-quantum default stays on.

**AWS uses the recommended post-quantum policy** on the load balancer behind CloudFront. Visitors already get post-quantum key exchange at CloudFront. With this policy the load balancer offers it too, ready for when CloudFront uses it on that connection.

**Azure needed no change.** Front Door's default already does this.

**A public [Cryptography](https://tsdevstack.dev/docs/security/cryptography) page** now lists every piece, what protects it, and who controls it. It's the inventory from step 1, written down.

## What comes next

**Post-quantum signatures for login tokens.** [RFC 9964](https://datatracker.ietf.org/doc/rfc9964/) (May 2026) defines ML-DSA for JSON Web Tokens, and Node.js 24 can already sign with it. The rest of the chain is catching up. Gateways and token libraries have to verify it. And an ML-DSA signature is 2.4 to 4.6 KB, which is a lot for a token that lives in a browser cookie of about 4 KB. So it's its own piece of work, and the less urgent one, for the reason above.

**Post-quantum certificates.** These wait for the certificate authorities, and then for the clouds' managed certificates.

## If you run your own stack

The NSA's order works for a small project too:

1. Write down every place you use public-key cryptography, with the algorithm and key size.
2. Make sure whatever terminates your TLS offers a hybrid key exchange and requires TLS 1.2 or newer.
3. Move signing keys you own to RSA 3072 or P-384, and make sure you can replace them without logging everyone out.
4. Run current software (OpenSSL 3.5 or newer, Node.js 24) and turn the post-quantum options on instead of trusting defaults.
5. Write down what can't be upgraded yet, and keep it behind something that can.

To check what your site negotiates, OpenSSL 3.5 or newer can ask for the hybrid group directly:

```bash
openssl s_client -connect your-domain.com:443 -groups X25519MLKEM768
```

If you're on tsdevstack, the [v0.15.0 release notes](https://tsdevstack.dev/docs/releases/v0.15.0) have the upgrade steps.

## References

- Anthropic and OpenAI, [joint statement on cryptography](https://www.anthropic.com/news/joint-statement-cryptography) (December 5, 2026)
- NSA, [press release](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) (December 2, 2026)
- NSA, [Immediate Actions to Push Toward Post-Quantum](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF), PP-26-4956 (PDF)
- NIST, [Post-quantum cryptography standards](https://csrc.nist.gov/projects/post-quantum-cryptography)
- IETF, [RFC 10024](https://datatracker.ietf.org/doc/rfc10024/), cited by the NSA advisory for hybrid key exchange
- IETF, [RFC 9964](https://datatracker.ietf.org/doc/rfc9964/), ML-DSA for JOSE and COSE
- Google Cloud, [Post-quantum TLS](https://docs.cloud.google.com/load-balancing/docs/post-quantum-tls)
- AWS, [Security policies for your Application Load Balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html)
- Microsoft, [TLS key exchange policy in Azure Front Door](https://learn.microsoft.com/azure/frontdoor/tls-key-exchange-policy)
- tsdevstack, [Cryptography](https://tsdevstack.dev/docs/security/cryptography), [Compliance Readiness](https://tsdevstack.dev/docs/security/compliance-readiness), [Key rotation](https://tsdevstack.dev/docs/authentication/jwt-tokens#key-rotation), [v0.15.0 release notes](https://tsdevstack.dev/docs/releases/v0.15.0)
