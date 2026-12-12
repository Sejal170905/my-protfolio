# Minimal Professional Full-Stack Portfolio

Responsive portfolio website using **HTML, CSS, vanilla JavaScript, Node.js and Express**.

## Included
- Professional home/intro section
- About, skills, projects, resume/education and contact sections
- Responsive desktop and mobile layouts
- Mobile navigation
- Node.js + Express backend
- Contact API with input validation and rate limiting
- Optional email delivery using Nodemailer and SMTP
- Helmet security headers and JSON request size limit

## Requirements
- Node.js 18 or newer
- npm

## Run locally
1. Extract the ZIP and open the project folder in VS Code.
2. Open a terminal in the project folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create your local environment file:
   - Windows PowerShell: `Copy-Item .env.example .env`
   - macOS/Linux: `cp .env.example .env`
5. Start the server:
   ```bash
   npm start
   ```
6. Visit `http://localhost:3000`.

The website is served by Express, so do not open `public/index.html` directly from the file system.

## Enable contact form email
The API endpoint is `POST /api/contact`. To send messages to your inbox, configure the SMTP values in `.env`:
- `SMTP_HOST`: your email provider's SMTP server
- `SMTP_PORT`: commonly 587 (STARTTLS) or 465 (SSL)
- `SMTP_USER` and `SMTP_PASS`: SMTP credentials (use an app password where your provider requires one)
- `CONTACT_TO`: the inbox that receives messages
- `CONTACT_FROM`: a sender address permitted by your SMTP provider

Never commit `.env` or expose SMTP credentials in frontend JavaScript. If SMTP is not configured, the form returns a clear setup message and the rest of the site continues to work.

## Personalise before submitting
Search for and replace:
- `Your Name` and `YN` with your name/initials.
- `your.email@example.com` with your actual email.
- LinkedIn and GitHub URLs with your profiles.
- Add your institute name, course dates and accurate education details.
- Confirm every skill is one you can discuss confidently.
- Replace sample project descriptions with your actual Future Interns tasks and add repository/live-demo links.
- Add your real PDF resume and link the button to it.

## Deploy
Deploy the Node.js app to a host that supports persistent Node processes (for example Render, Railway or a VPS). Set the environment variables in the host dashboard. Do not upload `.env`. Configure the production start command as `npm start`.

For production, also configure HTTPS, a suitable SMTP provider, and a persistent hosting platform. The project does not include a database because contact submissions are emailed rather than stored.
