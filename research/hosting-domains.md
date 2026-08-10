<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# Yeah, I remembered one very important question, basically about domains.

I have a close client, and we paid for hosting on cyberfolks.hr (that's the hosting provider). We have a cPanel platform for managing everything, like emails and domains.

I need to research two main questions regarding this setup:

1. Would I be able to create two totally different domains on that single hosting plan?
One would be my landing page to hook the testers (and maybe add some blogs in the future), and the other would be for the application itself, since we won't have a mobile app during the testing phase.
2. If they do allow multiple domains, is there a way to run the application through them?
I know they don't support hosting the application codebase directly on their cPanel platform, but would I be able to connect some APIs or use another method so I can store the application elsewhere while still using my domain and hosting on their platform?

Yes—this setup can work, but there are **two separate questions: how many domains your particular CyberFolks plan allows, and where the actual app is deployed.** CyberFolks confirms that additional domains and subdomains can be added in the control panel, each with its own directory; however, the exact number depends on the hosting package’s limits, so check the plan details or the cPanel **Domains** screen before buying anything.[^1][^2]

## Two domains on one plan

CyberFolks’ documentation says that you can add additional domains/subdomains through the hosting control panel and choose a separate directory for each site’s files.[^1]

That means a shared-hosting structure can look like:

```text
Main hosting account
├── landing-domain.com
│   └── /public_html/landing-domain/
│       └── Landing page, blog, waitlist
│
└── app-domain.com
    └── /public_html/app-domain/
        └── App placeholder, redirect, or static files
```

But whether you can add **two fully separate root domains** depends on the particular CyberFolks package. In cPanel, open **Domains** and look for:

- **Create A New Domain**
- A list of existing domains
- A quota or “Domains” limit such as `1 / 5`, `2 / unlimited`, etc.

If you see an option to create a new domain and your quota allows it, you can place both on the same account. CyberFolks uses cPanel and provides the panel through its client area under **Hosting Packages → select package → More Options → cPanel**.[^2]

## Better domain structure

For your MVP, I would **not buy two separate domains yet** unless the Croatian-facing concept and business concept genuinely need different brands.

Use one primary brand domain and split the product by subdomain:

```text
yourbrand.com        → landing page / blog / waitlist
app.yourbrand.com    → the actual web app
admin.yourbrand.com  → optional internal/admin dashboard
```

This is cleaner for users, cheaper, easier to manage, and easier to move later. CyberFolks explicitly supports subdomains as well as additional domains.[^1]

For example:

```text
energo.hr       → Croatian landing page
app.energo.hr   → tester web app
business.energo.hr → English business landing page later
```

This lets you retain one identity and one SEO domain authority as the concept evolves.

## You do not need to host code in cPanel

Your intuition is correct: the app does **not** have to run on CyberFolks hosting simply because the domain is there.

Think of it this way:

- **CyberFolks/cPanel:** domain registration, DNS records, e-mail, optionally landing-page hosting.
- **Vercel / Cloudflare Pages / Netlify:** deploy the web app front end.
- **Supabase:** authentication, PostgreSQL database, storage, server functions.
- **Google Calendar:** schedule context via OAuth/API.
- **Your domain:** points visitors to whichever platform actually hosts the app.

DNS translates a human-readable domain name into the address of the server that serves the website; it does not require the domain and application to physically live on the same hosting account.[^3][^4][^5]

## Recommended architecture for you

For your thesis MVP, I’d use this:


| Part | Recommended place | Why |
| :-- | :-- | :-- |
| `yourbrand.com` | CyberFolks cPanel or Vercel | Landing page, blog, recruitment page |
| `app.yourbrand.com` | Vercel | Deploy your React/Next.js-style app from GitHub |
| Database + auth | Supabase | Fast user authentication, PostgreSQL, row-level security |
| Calendar integration | Server-side functions / API routes | Protect Google OAuth secrets and tokens |
| E-mail | CyberFolks mail, Resend, or Brevo | Participant invite, verification, reminders |
| DNS | CyberFolks Zone Editor | Connect root domain/subdomain to Vercel/Supabase/etc. |

This means you can retain your familiar CyberFolks cPanel account while using a modern app stack. You do **not** need a VPS or terminal-heavy server administration for the first version.

## How you connect the app domain

If you deploy the web application on Vercel, the rough flow is:

1. Buy or use one domain through CyberFolks.
2. Create `app.yourbrand.com` in the CyberFolks cPanel **Domains** area if needed.
3. Deploy your code repository to Vercel.
4. Add `app.yourbrand.com` as a custom domain inside Vercel.
5. Vercel shows you a DNS record—usually a **CNAME** for a subdomain.
6. In CyberFolks cPanel, open **Zone Editor** and add the CNAME record Vercel gives you.
7. Wait for DNS to update, then Vercel provisions HTTPS/SSL automatically.

CyberFolks’ DNS infrastructure uses `dns1.cdn.hr` and `dns2.cdn.hr` when domains are delegated to its nameservers; their documentation also explains that DNS configuration is what routes a domain to the relevant server/service.[^6][^4]

A typical record looks conceptually like this:

```text
Type: CNAME
Name: app
Target: cname.vercel-dns.com
TTL: default
```

Do not copy that target blindly: use the exact DNS record Vercel gives you when you connect your real domain.

## Where APIs fit in

APIs do not “run through” your CyberFolks hosting in the same way DNS does. Your deployed app calls the APIs.

```text
User opens app.yourbrand.com
        ↓
Vercel-hosted web application loads
        ↓
User signs in with Supabase
        ↓
Secure server-side API route connects to Google Calendar
        ↓
App receives only the data it needs
        ↓
Recommendation logic returns an energy-aware suggestion
```

For Google Calendar OAuth, never put the client secret or refresh tokens in front-end JavaScript or in a public GitHub repository. Store secrets in Vercel/Supabase environment variables and encrypt or securely store user tokens server-side.

## The simplest sensible setup

For the next month, I would do exactly this:

```text
One domain: yourbrand.com
One landing page: yourbrand.com
One app subdomain: app.yourbrand.com
One codebase: app + landing page, if possible
One database: Supabase
One deployment: Vercel
One integration: Google Calendar, after manual energy check-ins work
```

You can even keep both the landing page and the web app in the **same Vercel project** and route them like:

```text
yourbrand.com       → public marketing pages
yourbrand.com/app   → authenticated web app
```

That is the lowest-complexity option. Only create `app.yourbrand.com` if you prefer a cleaner separation or expect the app and public site to become independently managed later.

## Before you decide

Open the CyberFolks client panel and check the exact hosting package name and its domain quota. The practical decision depends on one thing: **does the plan include additional domains, or only the primary domain plus unlimited subdomains?** CyberFolks clearly supports adding additional domains through cPanel, but its public documentation does not prove your specific package’s quota.[^1]

For your thesis, I’d choose **one domain + `app.` subdomain**, rather than two separate domains.
<span style="display:none">[^10][^11][^12][^13][^14][^15][^7][^8][^9]</span>

<div align="center">⁂</div>

[^1]: https://cyberfolks.hr/podrska/web-u-koji-direktorij-trebam-postaviti-web-stranice/

[^2]: https://cyberfolks.hr/podrska/prijava-u-cpanel/

[^3]: https://cyberfolks.hr/blog/sto-je-dns-propagacija/

[^4]: https://cyberfolks.hr/rjecnik/dns-server/

[^5]: https://cyberfolks.hr/rjecnik/dns/

[^6]: https://cyberfolks.hr/podrska/sto-trebam-podesiti-kako-bi-moja-domena-bila-preusmjerena-na-vase-dns-servere/

[^7]: https://cyberfolks.hr/podrska/

[^8]: https://cyberfolks.hr/

[^9]: https://cyberfolks.hr/en/rjecnik/dm/

[^10]: https://cyberfolks.hr/blog/vrste-ssl-certifika-2/

[^11]: https://cyberfolks.hr/blog/tag/cpanel/

[^12]: https://cyberfolks.hr/blog/kako-radi-dns-i-zasto-je-toliko-vazan/

[^13]: https://cyberfolks.hr/blog/kreiranje-e-mail-racuna/

[^14]: https://cyberfolks.hr/blog/prestanite-cekati-na-propagaciju-dns-zapisa/

[^15]: https://cyberfolks.hr/blog/kako-izabrati-naziv-domene-za-web-ili-blog/

