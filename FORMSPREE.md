# AegisKey 5.3 | Contact delivery

## 1. Confirm the configured destination

The hosted form in **src/pages/Contact.tsx** already uses the supplied public Formspree endpoint.

```tsx
<form
  action="https://formspree.io/f/mnpvdnvd"
  method="post"
```

The [direct email link](mailto:iubaidahmad303@gmail.com) opens the visitor’s email application. The [developer portfolio](https://stackiid.github.io/portfolio/) opens in a separate tab. Both public values live in **src/app/contactDetails.ts**.

Formspree controls the actual destination inbox separately. In the Formspree dashboard, confirm that form **mnpvdnvd** routes mail to **iubaidahmad303@gmail.com** if this is the intended inbox. The release test intercepted delivery and checked the request destination without contacting the provider.

To change the form later, replace only the quoted URL in **src/pages/Contact.tsx**. Keep the double quotes and the action as the first attribute. The build reads the URL and updates the allowed contact destination in its content security policy. Update the expected public endpoint in **tests/e2e/loading.spec.ts** after a deliberate change. Never embed private credentials.

## 2. Check the hosted form

With Node.js 24 installed, run these commands from the folder containing **package.json**.

```sh
npm ci
npm run build
npm run preview
```

Open the local URL printed by Vite. Choose **Contact**. You should see **Send message**. The packaged HTML file always shows **Review draft**, even after you configure a hosted build. Opening the HTML file cannot test message delivery.

| What appears      | What to check                                                                                                                                                                    |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Review draft      | Use the hosted build, confirm the public URL and rebuild. The unconfigured form only reviews and copies a local draft.                                                           |
| Send message      | This version can contact the configured Formspree endpoint after explicit submission.                                                                                            |
| Message submitted | Formspree accepted the request. Check the provider dashboard and the recipient inbox separately.                                                                                 |
| An error          | Your draft remains in the tab. Check the ID, allowed domains, account limits, email verification and network. After a timeout, check for an existing submission before retrying. |

The form sends `name`, `email`, `category`, `subject`, `message`, the optional reply preference `consent` as Yes or No, and an empty `_gotcha` spam field. It attaches no generator output, checker input, files, analytics or page state. The reply preference is for follow-up only. Confirm it before replying.

Configure validation and spam filtering in Formspree. The browser checks improve feedback, but a public endpoint can also receive direct requests. Review the [honeypot setup](https://help.formspree.io/articles/building-your-form/honeypot-spam-filtering), [submission limits](https://help.formspree.io/articles/form-and-project-settings/system-limits) and [privacy policy](https://formspree.io/legal/privacy-policy/). Define how long submissions and email copies are kept and update the site's privacy notice for your operation.

## 3. Publish with GitHub Pages

1. In the **project** repository, keep **package.json**, **src**, **public** and **.github/workflows/pages.yml** at the repository root. If you extracted the ZIP, use the contents of its AegisKey folder. Include the dotfiles. The workflow builds its own copy of **dist**.
2. Commit the project files and push to your default branch. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source.
3. Open **Actions → Verify and publish AegisKey → Run workflow**. Choose the default branch and run it. Pull requests and pushes to main run checks only. The manual run publishes only after verification succeeds.
4. Check **Settings → Pages → Enforce HTTPS** and open the URL from the publish job. Visit **Contact** and submit a harmless test message to your own form. Verify the dashboard and inbox. Never include credentials.

For an existing deployment, rerun the workflow after each change. See [GitHub Pages instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and **docs/07-DEPLOYMENT-AND-MAINTENANCE.md** for the release checklist.
