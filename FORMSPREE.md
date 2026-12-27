# AegisKey 5.2 | Connect the contact form

The one URL to edit is in **src/pages/Contact.tsx**. Open that file and search for `action="https://formspree.io/f/YOUR_FORM_ID"`.

## 1. Set the form action

Create or select a form in [Formspree](https://formspree.io/), confirm its recipient and copy its public form endpoint. Use the HTTPS address ending in your form ID. No private key belongs in the source.

The supplied form begins with this action.

```tsx
<form
  action="https://formspree.io/f/YOUR_FORM_ID"
  method="post"
```

Replace only the quoted URL in **Contact.tsx**. For example, if the form ID were `abcd1234`, the edited line would read

```text
action="https://formspree.io/f/abcd1234"
```

The ID above illustrates the format. Use your own endpoint. Keep the double quotes and the action as the first attribute. The build reads this line to allow contact delivery only to the exact configured destination. Optional analytics use a separate permission. Leave all other files unchanged, including the placeholder check in the validator. Avoid a project-wide find and replace.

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
2. Commit the updated form action and push to your default branch. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source.
3. Open **Actions → Verify and publish AegisKey → Run workflow**. Choose the default branch and run it. Pull requests and pushes to main run checks only. The manual run publishes only after verification succeeds.
4. Check **Settings → Pages → Enforce HTTPS** and open the URL from the publish job. Visit **Contact** and submit a harmless test message to your own form. Verify the dashboard and inbox. Never include credentials.

For an existing deployment, rerun the workflow after each change. See [GitHub Pages instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and **docs/07-DEPLOYMENT-AND-MAINTENANCE.md** for the release checklist.
