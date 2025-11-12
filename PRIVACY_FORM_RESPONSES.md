# Chrome Web Store Privacy Form Responses

## Single Purpose Description

This extension adds a "Download as ZIP" option to Hugging Face repository pages, allowing users to download entire repositories as ZIP files directly from their browser. The extension integrates seamlessly into the existing Hugging Face UI by adding a menu item that triggers client-side file downloading and ZIP creation.

## Host Permission Justification

The extension requires access to `https://huggingface.co/*` to:

1. **Inject content scripts** on Hugging Face repository pages to add the "Download as ZIP" menu option
2. **Access Hugging Face public APIs** to enumerate repository files via `https://huggingface.co/api/models/{owner}/{repo}/tree/{branch}`
3. **Download repository files** through Hugging Face's resolve endpoints at `https://huggingface.co/{owner}/{repo}/resolve/{branch}/{path}`

All API access uses only public, unauthenticated endpoints. The extension does not access user accounts, private repositories, or any authenticated content. It only works with publicly available repository data that any user can access through a web browser.

## Remote Code

**Answer: No, I am not using Remote code**

**Justification:**

This extension does not use remote code. All JavaScript is bundled within the extension package:

- Content scripts are included in the extension bundle
- JSZip library (`jszip.min.js`) is included as a local file in the extension package
- All code execution happens from files included in the extension's `web_accessible_resources`
- No external script tags, no eval(), no dynamic code loading from remote sources
- The extension only makes standard HTTP requests to Hugging Face APIs to fetch file data, which is then processed by locally bundled code

## Data Usage

**What user data do you plan to collect?**

**Answer: None of the above**

This extension does not collect, store, transmit, or process any user data. Specifically:

- **No personally identifiable information** - The extension does not access user accounts or personal information
- **No health information** - Not applicable
- **No financial information** - Not applicable
- **No authentication information** - The extension does not access user credentials or authentication tokens
- **No personal communications** - Not applicable
- **No location data** - The extension does not track or collect location information
- **No web history** - The extension does not track browsing history beyond the current Hugging Face page
- **No user activity** - The extension does not monitor clicks, keystrokes, or other user activity
- **No website content** - While the extension accesses Hugging Face repository content, it does not collect, store, or transmit this content. Files are downloaded directly to the user's device via the browser's download mechanism, and ZIP creation happens entirely client-side.

**Certifications:**

✅ I do not sell or transfer user data to third parties, outside of the approved use cases
✅ I do not use or transfer user data for purposes that are unrelated to my item's single purpose
✅ I do not use or transfer user data to determine creditworthiness or for lending purposes

## Privacy Policy

**Note:** Since this extension does not collect any user data, a privacy policy is technically not required. However, if you want to provide one for transparency, you can use:

**Privacy Policy URL (if hosting one):**
[Your privacy policy URL here]

**Or use this simple privacy policy text:**

"This extension does not collect, store, transmit, or process any user data. All operations are performed locally in the user's browser. The extension only accesses publicly available Hugging Face repository data through their public APIs. No information is sent to external servers, and no tracking or analytics are performed."

