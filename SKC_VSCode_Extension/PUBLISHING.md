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

### Known issue: Marketplace updates blocked by the icon quota

**Status (29 November 2026):** blocked. The Marketplace listing is stuck at **3.3.1**. Version
3.4.0 and later ship as a `.vsix` on [GitHub releases](https://github.com/SK-Consulting-S-A/skc-bc-vscode-tools/releases).
Unless Microsoft lifts the block, it ends around **27 August 2027**.

#### The rules

Since 2 October 2026 the Marketplace enforces new icon protections
([microsoft/vsmarketplace#2216](https://github.com/microsoft/vsmarketplace/discussions/2216)):

- the icon must be PNG, JPEG, BMP or ICO, 1 MB at most and 1024 × 1024 at most;
- after the first two months, an extension's icon can change at most 3 times per rolling year;
- re-uploading the same icon does not count as a change.

#### Why this extension is blocked

- The icon live on 3.3.1 was accepted before the rules existed. It is 1254 × 1254 and
  1.6 MB, so it now fails the size check and can't be re-uploaded.
- Any icon that passes the check is a different file, so it counts as a change.
- The 3 changes of the rolling year were all used before the rules were announced:

  | Icon | Commit | First published in |
  |---|---|---|
  | 512 × 512 | `d480dc1` (27 Aug 2026) | 2.4.2 |
  | 256 × 256 | `b40e6c3` (28 Aug 2026) | 3.0.15 |
  | 1254 × 1254, 1.6 MB | `888eb4b` (19 Sep 2026) | 3.0.16 |

  The oldest change expires from the rolling year around 27 August 2027.

#### What has been tried

| Date | Action | Result |
|---|---|---|
| 22 Nov 2026 | Publish 3.4.0 with the live 1254 × 1254 icon | Rejected: "The provided icon image exceeds the maximum allowed file size of 1024 KB." |
| 22 Nov 2026 | Lossless recompression of the live icon | Smallest result 1.5 MB, still over the limit |
| 22 Nov 2026 | Publish with the same artwork resized to 256 × 256 (92 KB, #100) | Rejected: "The extension icon can only be changed 3 times during a rolling one-year period." |
| 22–23 Nov 2026 | Asked Marketplace support (vsmarketplace@microsoft.com) for one more change | Pointed to #2216, then declined an exception |
| 23 Nov 2026 | Asked support to escalate to the product team, since the rules leave no compliant path | Support asked us to retry on 26 Nov |
| 26 Nov 2026 | Retried the publish | Still rejected by the quota |

Other publishers hit the same problem, for example
[microsoft/vsmarketplace#2277](https://github.com/microsoft/vsmarketplace/issues/2277)
(also a 1254 × 1254 live icon).

Re-publishing one of the older icons was ruled out: they are older, visibly different
artwork, and the Marketplace most likely counts them as a change too.

#### Rules while the block lasts

- **Don't change `assets/Small_Logo.png`.** It is the compliant 256 × 256 PNG (92 KB) that will
  be published once the block ends. Every new file uses up a change in the quota.
- Don't run the publish workflow expecting it to succeed. It fails before anything is
  uploaded, so a failed run is harmless, but it tells you nothing new.
- Don't work around the block by publishing under a new extension ID unless the
  maintainers decide to. Install counts and reviews would start from zero, and every
  user would have to switch once.

#### Releasing while blocked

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
4. Publishing the release starts the publish workflow (`release: published`). Cancel
   that run (`gh run cancel <id>`), because it can only fail on the icon quota.

Users install with **Extensions → … → Install from VSIX…** or
`code --install-extension skc-vs-tools-<version>.vsix`. VS Code keeps the newer local
version, because it is newer than the Marketplace's 3.3.1.

#### When the block ends

1. Run the publish workflow with **Current version**. It publishes the version on `main`
   with the 256 × 256 icon. That icon change uses one slot of the new year's quota.
2. Check that the version is listed on the Marketplace and that the listing is still
   **Public**.
3. Remove this section and the note at the top of `README.md`.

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
  for are not themselves published here. Failures report the file only, never the match.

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
