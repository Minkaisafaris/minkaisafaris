# minkaisafaris.com: security review, 16 Dec 2026

**Scope:** the source in `minkai-web-v6.zip`, tested locally in a browser. The live site, DNS, the mailer Worker and the Admin API were NOT tested.

## Fixed in v7
| Severity | Hole | What an attacker or bad day could do | Fix |
|---|---|---|---|
| Critical | The Turnstile bot check never ran; no booking carried a token | Either bots can flood your mailer, or your Worker has been rejecting real bookings | Widget now sits inside the form; no token, no send |
| High | Form showed success before the mailer replied | A client believes you have their request when you do not | Success needs the mailer's OK; 20 s timeout |
| Medium | A malformed pricing reply blanked the whole homepage (reproduced) | A broken or compromised Admin API takes the public site down | Reply is checked; falls back to published prices |
| Medium | Dev/preview server was open to your whole network, with known Vite flaws | Someone on the same Wi-Fi probes your laptop | Localhost only |
| Medium | 4 vulnerable packages (3 rated high) | Mostly build/dev risk | Patched; `npm audit` shows 0 |
| Low | CSP allowed images from any https site; no `object-src` | Easier tracking or defacement if anything is injected | Tightened |
| Low | No length limits on name, email, notes | Oversized junk; long notes failed silently | Limits added |
| Low | Verify page showed a realistic booking code as the example | Hints at the code format | Now `MKS-YYYY-MMDD-XXXXXX` |

Error messages from the Worker are no longer shown to visitors; they get a plain message instead.

No API keys or passwords were found in the website files.

## Still open (not in the zip)
1. **Mailer Worker (top risk).** The form sends `minkai_whatsapp`, `minkai_phone` and `experience_name` from the browser, and anyone can forge a request. If the Worker prints these in the client email, a stranger could send Minkai-branded email with their own number to any address. The Worker must: verify the Turnstile token server-side and reject if missing; use its own contact details; validate and escape every field; rate limit per IP and per recipient.
2. **Admin API `/api/public/verify`.** Check that the rate limit cannot be dodged with a forged forwarding header, and that booking codes are random enough not to be guessed.
3. **Your accounts.** A push to `main` goes live, so turn on two-factor for GitHub, Cloudflare, the domain registrar and info@ email. If the old `minkai_ops` password is still used anywhere, change it.

## Do this in order
1. **Before deploying**, on the current live site press F12, open **Network**, send one test booking with your own email, click the request to `minkai-mailer`, open **Payload**.
   - No `cf_turnstile_response` and the email arrives: the Worker is not enforcing the bot check.
   - No token and the request fails: real website bookings have been failing. Chase any lost leads.
2. **Deploy** (PowerShell). Unzip v7 over your website repo folder, then:
   ```powershell
   npm ci
   npm run typecheck
   npm run build
   git add -A
   git commit -m "Security fixes v7"
   git push
   ```
3. **Straight after**, send a test booking on the live site. The Payload should now show `cf_turnstile_response`, and the email should arrive. If the form keeps saying the security check has not finished, roll back: Cloudflare > Workers & Pages > minkaisafaris > Deployments > previous deployment > Rollback.
4. **Only then** make the Worker require the token. Doing this first would break bookings.
5. **Check headers and email spoofing protection:**
   ```powershell
   curl.exe -sI https://minkaisafaris.com/
   Resolve-DnsName -Type TXT minkaisafaris.com
   Resolve-DnsName -Type TXT _dmarc.minkaisafaris.com
   ```
   You want `content-security-policy` and `strict-transport-security` in the first, a `v=spf1` record in the second, and `v=DMARC1` with `p=quarantine` or `p=reject` in the third (start at `p=none` if you have no record yet).

The bot check was tested with a stand-in for Turnstile, so step 3 is the real proof.
