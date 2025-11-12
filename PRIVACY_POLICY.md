# Privacy Policy

**Last Updated: November 2025**

## Overview

This Privacy Policy describes how the "Hugging Face — Download Repo as ZIP" Chrome extension (the "Extension") handles information. We are committed to protecting your privacy and being transparent about our practices.

## Data Collection

**We do not collect, store, transmit, or process any user data.**

This extension operates entirely within your browser and does not:

- Collect personally identifiable information (name, email, address, etc.)
- Track your browsing history or activity
- Monitor your interactions with websites
- Store any data on external servers
- Use analytics or tracking services
- Access your authentication credentials or account information
- Share data with third parties

## How the Extension Works

The Extension adds a "Download as ZIP" option to Hugging Face repository pages. When you use this feature:

1. **Content Script Injection**: The Extension injects a script into Hugging Face pages to add the download option to the existing menu.

2. **File Enumeration**: The Extension accesses Hugging Face's public API to list files in the repository. This uses only public, unauthenticated endpoints.

3. **File Downloading**: The Extension downloads files directly from Hugging Face's public resolve endpoints to your browser's memory.

4. **ZIP Creation**: All file processing and ZIP creation happens entirely within your browser using the JSZip library, which is bundled with the Extension.

5. **File Download**: The completed ZIP file is downloaded to your device through your browser's standard download mechanism.

## Data Processing

All operations are performed **locally in your browser**:

- No data is sent to external servers (except to Hugging Face's public APIs for file access)
- No data is stored on our servers (we don't have any servers)
- No data is transmitted to third parties
- All ZIP creation happens client-side using locally bundled code

## Permissions

The Extension requires the following permissions:

- **Host Permission for `https://huggingface.co/*`**: This permission is required to:
  - Inject content scripts on Hugging Face pages
  - Access Hugging Face's public API endpoints
  - Download repository files through Hugging Face's resolve endpoints

This permission only allows the Extension to function on Hugging Face domains. The Extension does not access any other websites or domains.

## Third-Party Services

The Extension only interacts with:

- **Hugging Face**: The Extension accesses publicly available repository data through Hugging Face's public API endpoints. This is the same data you can access by visiting Hugging Face in your browser.

The Extension does not use any analytics services, advertising networks, or other third-party tracking services.

## Children's Privacy

The Extension does not knowingly collect any information from anyone, including children. Since we do not collect any data, this is not applicable.

## Changes to This Privacy Policy

We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated "Last Updated" date. We encourage you to review this Privacy Policy periodically.

## Your Rights

Since we do not collect any data, there is no data to access, modify, or delete. However, you can:

- Uninstall the Extension at any time through Chrome's extension management page
- Review this Privacy Policy at any time

## Contact

If you have any questions about this Privacy Policy or the Extension's privacy practices, please contact us through the Chrome Web Store listing or your preferred method of communication.

## Compliance

This Extension complies with:

- Chrome Web Store Developer Program Policies
- General Data Protection Regulation (GDPR) - Not applicable as no data is collected
- California Consumer Privacy Act (CCPA) - Not applicable as no data is collected

---

**Summary**: This Extension does not collect, store, or transmit any user data. All operations are performed locally in your browser. Your privacy is protected by design.

