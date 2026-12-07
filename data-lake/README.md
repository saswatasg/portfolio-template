# data-lake/

Drop your own career material here (or upload it in the setup wizard at `/setup`):

- Resume or CV (PDF)
- LinkedIn profile export (Profile → More → Save to PDF, or the CSV files from a data export)
- Performance reviews, project write-ups, launch notes, case-study drafts (PDF, Markdown, text)
- Recommendations you have permission to quote

The wizard sends these files to Claude or GPT (your choice, your API key) to draft the
pages in `src/content/`. Everything in this folder except this README is gitignored, so
it never reaches your repository.

Supported: PDF, Markdown, text, CSV, JSON, HTML, PNG/JPG/WebP. Word files: export to PDF first.
