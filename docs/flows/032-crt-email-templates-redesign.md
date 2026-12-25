# 032 — FX-01 CRT / Terminal Heavy Email Templates Redesign

## Entry Points
- `components/machine/box-computer-engine.ts` — `wireContactForm()` (Contact app form submission handler and EmailJS payload builder).
- `portfolio_data/content/contact.json` — `form.emailJs` config (`serviceId`, `publicKey`, `templates.notification: "template_4fsca3d"`, `templates.confirmation: "template_i0a3otb"`).
- `email_templates/to_me.html` — owner notification template source (`template_4fsca3d`).
- `email_templates/to_user.html` — visitor auto-confirmation template source (`template_i0a3otb`).

## Execution Flow (Contact Form → EmailJS → Rendered Email)

1. **Form Submission (`components/machine/box-computer-engine.ts`)**
   - User opens the **Contact** app inside the FX-01 Desktop (`openApp('contact')` → `wireContactForm(body, null)`).
   - On `#contactForm` `submit`, `wireContactForm()` validates `user_name`, `email`, and `message`, builds:
     ```js
     payload = {
       user_name: name,
       email: email,
       subject: subject || 'Portfolio Contact',
       message: message,
       timestamp: new Date().toLocaleString(),
     }
     ```
   - Dispatches two parallel EmailJS requests via `Promise.all(...)`:
     - `emailjs.send(cfg.serviceId, cfg.templates.notification, payload, opts)` → renders `template_4fsca3d` (`email_templates/to_me.html`) to the site owner.
     - `emailjs.send(cfg.serviceId, cfg.templates.confirmation, payload, opts)` → renders `template_i0a3otb` (`email_templates/to_user.html`) to the visitor.

2. **Owner Notification Template (`email_templates/to_me.html`)**
   - Standalone HTML5 email (`<!DOCTYPE html>`) with hidden inbox preheader (`New contact request from {{user_name}} ({{email}}) — {{subject}}`).
   - Nested `role="presentation"` table hierarchy replicating the FX-01 hardware frame:
     - Outer backdrop (`#06040d`) → FX-01 Monitor Chassis (`#1f1838`, border `#3d3068`, nameplate `FX SYSTEMS` | `FX-01 / MAIL DAEMON`) → Recessed Bezel (`#0a0812`) → CRT Screen (`#080510`, `2px` `#a78bfa`→`#3cf28a` accent line) → Phosphor-bordered Terminal Card (`#0b0a14`, `1px solid #184f34`).
   - Inside the terminal card:
     - Top status bar (`● INBOUND DISPATCH` + `fedxd.net // contact`).
     - Command prompt (`$ cat /var/mail/inbound.msg`) + `New Contact Request` heading.
     - Responsive 2-column sender metadata grid (`FROM`: `{{user_name}}`, `RETURN-PATH`: clickable `mailto:{{email}}`), stacking cleanly at `≤620px`.
     - Left-accented message payload buffer (`#060a0e`, `border-left: 3px solid #3cf28a`) separating `SUBJECT` (`{{subject}}`) and `PAYLOAD // MESSAGE` (`{{message}}` with `white-space: pre-wrap; word-break: break-word;`).
     - Phosphor quick-reply CTA (`● Reply to {{user_name}} →` via `mailto:{{email}}?subject=Re:%20{{subject}}`).
     - Aligned 2-column telemetry table (`TIMESTAMP`: `{{timestamp}}`, `SOURCE`: `fedxd.net // Website Contact Form`).
     - CRT footer (`[Fx] Kazim Abbas (FedxD)` · `© 2026 · fedxd.net`).

3. **Visitor Confirmation Template (`email_templates/to_user.html`)**
   - Upgraded from a bare table fragment to a standalone HTML5 email matching `to_me.html`'s FX-01 CRT chassis (`FX SYSTEMS` | `FX-01 / FEDXD WORKSTATION`), recessed bezel, and phosphor terminal card.
   - Inside the terminal card:
     - Top status bar (`● TRANSMISSION RECEIVED` + `ETA: 24-48H · PKT UTC+5`).
     - Command prompt (`~ kazim@fedxd $ ack --status 200`), `Hello, {{user_name}}` heading, and concise personal confirmation copy.
     - Left-accented `TRANSMISSION RECEIPT` buffer displaying `{{timestamp}}`, `{{subject}}`, and `{{message}}` (`white-space: pre-wrap; word-break: break-word;`).
     - Violet-accented `CERTIFIED REPLY EMAIL` callout (`#130e24`, border `#3a2d66`) specifying `official@fedxd.net` only.
     - Primary phosphor CTA (`● Visit fedxd.net →` → `https://fedxd.net`) and `.boot-hub-nav`-style slash links (`Projects / About / GitHub / LinkedIn`).
     - CRT footer (`[Fx] Kazim Abbas (FedxD)` · `Backend & Applied-AI Engineer · Karachi, Pakistan` · `© 2026 · fedxd.net`).

## What Was Modified in This Change Cycle
- `email_templates/to_me.html` — full FX-01 CRT / Terminal Heavy redesign; fixed mismatched `<h2>...</h3>`, replaced `Your Company` / `2025`, made sender email clickable, added quick-reply CTA, preserved all 5 EmailJS placeholders, added responsive mobile stacking.
- `email_templates/to_user.html` — upgraded to full HTML5 document in matching FX-01 CRT / Terminal Heavy design; fixed missing `https://` and legacy domain link (`KazimFedxD.github.io` → `https://fedxd.net`); updated copy to first-person; narrowed Certified Reply Email to `official@fedxd.net` only; added responsive mobile stacking and slash-separated portfolio links.
- `decisions.md` — logged architectural decision entry for the CRT email redesign.
- `docs/flows/032-crt-email-templates-redesign.md` — this execution flow document.
