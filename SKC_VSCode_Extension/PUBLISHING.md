# Publishing SKC Workstation Tools to the Marketplace

SKC Workstation Tools is a **public** product:

- Source: [SK-Consulting-S-A/skc-bc-vscode-tools](https://github.com/SK-Consulting-S-A/skc-bc-vscode-tools) (public)
- Marketplace: [SKConsultingSA.skc-vs-tools](https://marketplace.visualstudio.com/items?itemName=SKConsultingSA.skc-vs-tools) (public, searchable)
- Install: VS Code Extensions view, or `ext install SKConsultingSA.skc-vs-tools`

Publisher **ID** is `SKConsultingSA` (do not change; it is the extension identity). Display name on Marketplace can be **SK Consulting S.A.**

Keep visibility **Public** after each publish. A first-time `vsce publish` of a *new* extension ID defaults to private; this listing is already public and must stay that way.

## How to publish

**CI is the only publish path.** Actions → **Publish SKC VS Code Extension** → *Run workflow*
(see [.github/workflows/publish-extension.yml](.github/workflows/publish-extension.yml)). The
workflow takes an optional version bump and a pre-release flag, and authenticates with the
repository secret **`VSCE_PAT`**.

`node scripts/publish.js` refuses to run outside CI and no longer reads a `.publish-token` file.
That is deliberate. Publishing from a workstation skips the pull request, the review, and the
publish gate, and it leaves no trace in the repo — so the Marketplace can move ahead of `main`
without anyone noticing, and unreviewed files reach every installed copy. It has happened.

To build a `.vsix` locally for inspection, without publishing: `npm run package`.

BCQuality is bundled and validated offline; live upstream refresh is opt-in through
`skc.bcQualityUpdateOnApply` or the explicit update command.

PAT: [Azure DevOps → User settings → Personal access tokens](https://dev.azure.com) — scope **Marketplace (Manage)**.

### Marketplace icon: rules and change counter

**Status (3 December 2026): resolved.** After a support case, Marketplace support granted an
extra icon change and 3.4.0 was published on 3 December 2026 with the 256 × 256 icon. The
rolling-year quota is still over its limit (4/3 in `icon-changes.json`), so **no further icon
change is possible until 15 September 2027** without asking support again. Publishing new
versions with the same icon is fine.

Whoever changes the icon next: read the counter first (`npm run check:publishable`), then
"Changing the Marketplace icon" below. The history of the 2026 block is under
"The November 2026 block".

#### The rules

Since 2 October 2026 the Marketplace enforces new icon protections
([microsoft/vsmarketplace#2216](https://github.com/microsoft/vsmarketplace/discussions/2216)):

- the icon must be PNG, JPEG, BMP or ICO, 1 MB at most and 1024 × 1024 at most;
- during the first two months after publication, up to 5 icon changes; after that, up to
  3 icon changes per rolling year;
- re-uploading the same icon (the same file) does not count as a change.

A rejected upload uses nothing. A successful publish with a new icon file uses one change,
even if the image only differs by size or compression.

#### The counter: `icon-changes.json`

[icon-changes.json](icon-changes.json) lists every icon file that has been published, or is
waiting to be published, with its SHA-256, size, dimensions, version and date. It is the only
record we have: the Marketplace does not show its own counter.

`npm run check:publishable` (CI, every PR, packaging and publishing) uses it to:

- **fail** when `assets/Small_Logo.png` is not in the log, so nobody changes the icon by
  accident;
- **fail** when the icon breaks the size, dimension or format rules;
- print the counter, for example
  `Marketplace icon changes in the rolling year: 3/3 (next slot frees on 2027-08-27).`;
- **warn** when the icon on `main` is a pending change and the quota is full, because
  publishing will then be rejected.

The count only includes `published` entries dated within the last 365 days and after the
first two months (`firstPublished` + 2 months).

#### Changing the Marketplace icon

The icon can change, but each change is scarce. Plan it like a release:

1. Run `npm run check:publishable` and read the counter. Only go ahead when a slot is free,
   or when Marketplace support has confirmed in writing that they granted an extra change.
2. Get the final artwork right first: PNG, 1 MB at most, 1024 × 1024 at most (256 × 256 is
   plenty). Don't publish trial versions; every published file counts.
3. Replace `assets/Small_Logo.png` and add an entry to `icon-changes.json` with
   `"status": "pending"`, the SHA-256, bytes, width and height. Get the hash with
   `node -e "console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync('assets/Small_Logo.png')).digest('hex'))"`.
4. Merge, then publish through the workflow.
5. After the publish succeeds, change the entry to `"status": "published"` and add
   `publishedOn` and `version`. Do this in the next PR, because the publish workflow can't
   commit to the repo.

Never go back to an older icon to "save" a change: it is a different file from the live one,
so it counts too.

#### The November 2026 block (resolved)

Why it happened:

- The icon live on 3.3.1 (`888eb4b`) was accepted before the rules existed. It is
  1254 × 1254 and 1.6 MB, so it failed the new size check and couldn't be re-uploaded.
- Any icon that passes the check is a different file, so it counted as a change.
- The 3 changes of the rolling year had all been used in August and September 2026, before
  the rules were announced (see `icon-changes.json`).

What happened:

| Date | Action | Result |
|---|---|---|
| 22 Nov 2026 | Publish 3.4.0 with the live 1254 × 1254 icon | Rejected: "The provided icon image exceeds the maximum allowed file size of 1024 KB." |
| 22 Nov 2026 | Lossless recompression of the live icon | Smallest result 1.5 MB, still over the limit |
| 22 Nov 2026 | Publish with the same artwork resized to 256 × 256 (92 KB, #100) | Rejected: "The extension icon can only be changed 3 times during a rolling one-year period." |
| 22–23 Nov 2026 | Asked Marketplace support (vsmarketplace@microsoft.com) for one more change | Pointed to #2216, then declined an exception |
| 23 Nov 2026 | Asked support to escalate to the product team, since the rules left no compliant path | Support asked us to retry on 26 Nov |
| 26 Nov 2026 | Retried the publish ([run](https://github.com/SK-Consulting-S-A/skc-bc-vscode-tools/actions/runs/45803302922)) | Still rejected; reported back to support |
| 23 Nov – 3 Dec 2026 | 3.4.0 shipped as a `.vsix` on the [v3.4.0 GitHub release](https://github.com/SK-Consulting-S-A/skc-bc-vscode-tools/releases/tag/v3.4.0) | Team installed it manually |
| 3 Dec 2026 | Support asked us to retry; published from tag `v3.4.0` ([run](https://github.com/SK-Consulting-S-A/skc-bc-vscode-tools/actions/runs/47080036875)) | **Published.** It took about 10 minutes before 3.4.0 showed in the Marketplace API |

Other publishers hit the same problem, for example
[microsoft/vsmarketplace#2277](https://github.com/microsoft/vsmarketplace/issues/2277).

Lessons:

- Support first answers with a link to #2216 and declines exceptions. What worked was
  showing that the rules left **no compliant path**: the live icon couldn't be re-uploaded,
  and the quota was used before the rules existed. Quote both error messages and link the
  failed runs.
- We don't know whether support reset the counter or granted a single extra change, so
  `icon-changes.json` counts the December change as used.

#### If publishing is blocked again

1. Run `npm run check:publishable` and compare the counter with the error message.
2. Don't keep trying different icons: a rejected upload costs nothing, but every
   *successful* new icon uses a change, and changing the file again weakens a support case.
3. Write to vsmarketplace@microsoft.com with the extension ID, the exact error, the failed
   run links and the icon details (format, bytes, dimensions).
4. Meanwhile, ship a `.vsix` on GitHub releases (below), so the team isn't blocked.

#### Releasing as a `.vsix` on GitHub (when the Marketplace is blocked)

1. Merge the release changes to `main` (version bump in `package.json` and
   `package-lock.json`, CHANGELOG and NEWS) through a reviewed PR.
2. Build the VSIX the same way CI does: a `git archive` of `HEAD`, with
   `vscode:prepublish` removed, so the content sync doesn't change the package:

   ```bash
   cd SKC_VSCode_Extension
   npm ci && npm run check:publishable && npm run build
   pkg="$(mktemp -d)"
   git -C .. archive HEAD SKC_VSCode_Extension | tar -x --strip-components=1 -C "$pkg"
   rm -rf "$pkg/out" && cp -R out "$pkg/out"
   node -e "const f=process.argv[1],j=require(f);delete j.scripts['vscode:prepublish'];require('fs').writeFileSync(f,JSON.stringify(j,null,2)+'\n')" "$pkg/package.json"
   (cd "$pkg" && "$OLDPWD/node_modules/.bin/vsce" package --no-dependencies --out "$OLDPWD/skc-vs-tools-<version>.vsix")
   ```

3. Tag the merged commit, push the tag, and create the release with the `.vsix` attached:

   ```bash
   git tag v<version> && git push origin v<version>
   gh release create v<version> skc-vs-tools-<version>.vsix --verify-tag --latest \
     --title "SKC Workstation Tools <version>" --notes "..."
   ```

   Put the SHA-256 of the `.vsix` and the install steps in the release notes.
4. Publishing the release starts the publish workflow (`release: published`). If the
   Marketplace is still blocked, cancel that run (`gh run cancel <id>`).
5. Once unblocked, publish **from the release tag** (`gh workflow run publish-extension.yml
   --ref v<version> -f version_bump="Current version"`), so the Marketplace gets exactly
   what was released on GitHub, even if `main` has moved on.

Users install with **Extensions → … → Install from VSIX…** or
`code --install-extension skc-vs-tools-<version>.vsix`. VS Code keeps the local version as
long as it isn't older than the Marketplace one.
### The publish gate

`npm run check:publishable` runs in CI, on every pull request, and from `vscode:prepublish` and
`npm run package`. It fails the build when:

- a directory under `skills/` or a file under `agents/` is not on the allowlist in
  [scripts/check-publishable.js](scripts/check-publishable.js);
- a script looks like a home-folder content sync, or a `package.json` script reads `~/.copilot`
  or `~/.cursor`;
- `presets/settings.json` sets a workstation preference that Apply Presets would write globally
  on the user's machine (disabling Copilot, weakening the workspace trust prompt, and the like);
- a file matches a pattern from the optional `PUBLISH_DENY_PATTERNS` repository secret. Those
  patterns are supplied by the environment rather than committed, so the strings being screened
  for are not themselves published here. Failures report the file only, never the match;
- `assets/Small_Logo.png` is missing from [icon-changes.json](icon-changes.json) or breaks the
  Marketplace icon rules (see "Marketplace icon" above).

Adding a name to an allowlist is the moment someone confirms the bundle holds nothing internal.
Everything under `skills/` is force-included by `.vscodeignore` (`!skills/**`), so a stray
directory ships to the Marketplace.

Hub: [publisher management](https://marketplace.visualstudio.com/manage/publishers/SKConsultingSA/extensions/skc-vs-tools/hub)

---

## Installation analytics and countries

The **Visual Studio Marketplace** does **not** expose installation breakdown by country or region in its publisher reports. The [publisher management page](https://marketplace.visualstudio.com/manage) gives:

- **Acquisition trend** over time  
- **Total acquisition** count  
- **Ratings & reviews**  

To see them: open your publisher → extension → **More Actions → Reports**. There is no built-in geography/country view.

### Option: track installation countries yourself

If you need country (or region) data, you have to collect it in your own extension and backend:

1. **Opt-in only** – Respect privacy: ask for consent (e.g. a setting like “Send anonymous usage to help improve the extension”) and only send data when the user agrees.
2. **Minimal data** – Send only what you need, e.g. a one-time or rare “install/active” event with:
   - **Country or region** (e.g. from a server-side geo-by-IP or from the client using a timezone → rough region; avoid sending raw IP).
   - **Extension version** (optional).
   - No user IDs, no PII.
3. **Backend** – A small service (e.g. Azure Function, or your own API) that:
   - Receives the ping (e.g. POST with `{ "country": "LU", "version": "1.7.0" }`).
   - Derives country server-side from the request IP if you don’t send it from the client (then don’t store the IP).
   - Stores aggregated counts by country (and optionally by version) in a DB or storage.
4. **Docs** – Mention this in your privacy policy / README (what you collect, that it’s optional, and how it’s aggregated).

Implementing this would mean: a new setting (e.g. `skc.allowAnonymousUsageStats`), a one-time or low-frequency ping on activation when the setting is true, and your backend + storage to view installation countries.
