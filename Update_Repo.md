# Update_Repo - Refresh This Repository from NewSite

This file directs Claude through updating the local repository `c:\github\JimFawcett\Spec_driven_TextFinder` with whatever has changed in NewSite since the last refresh. Invoke it with a prompt such as "read Update_Repo.md and carry it out".

The update is not a plain copy. The repository stands alone: it holds adapted copies of the web pages, stylesheets, and scripts that live elsewhere in NewSite, and its project files link to those copies. A plain copy would break the adapted links, overwrite this repository's README.md, and leave the pages outdated.

`MakeRepo.md` in the source directory defines what the repository holds and how each reference is rewritten. This file defines the update procedure. Where the two differ, this file wins; Section 2 lists the differences.

## 1. Parameters

| Name | Value |
|------|-------|
| Source directory | `c:\github\JimFawcett\NewSite\Code\Projects\Spec_driven_TextFinder` |
| Source repository root | `c:\github\JimFawcett\NewSite` |
| Target repository | `c:\github\JimFawcett\Spec_driven_TextFinder` |
| Branch | `main` |
| Remote | `origin`, <https://github.com/JimFawcett/Spec_driven_TextFinder> |

## 2. Rules

- **NewSite is read-only.** Every edit happens in the target.
- **Never write these target files.** They belong to this repository:
  - `README.md`
  - `Update_Repo.md`
  - `.gitignore`
  - `.vscode/settings.json`
  - `Fixture/.gitattributes` and `Fixture/tree/.gitignore`
- **Never copy these source items:**
  - `.git`
  - `archive/`
  - `MakeRepo.md`
  - build output: C++ `build/`, Rust `target/`, C# `bin/` and `obj/`, Python `__pycache__/`
- **`Fixture/tree/build` is test data, not build output.** Copy it. Excluding directories by the name `build` would lose it.
- **Delete nothing without approval.** List files NewSite no longer produces and ask.
- **Ask before committing, and ask again before pushing.** Approval for one does not cover the other.
- **Stop on surprise.** If a check fails or finds something neither file describes, stop and ask.

These rules differ from `MakeRepo.md` in three ways: the target keeps its own README.md instead of receiving a rewritten copy, a remote is expected, and a push is allowed once approved.

## 3. Preflight

Run these checks and report the results before writing anything.

1. Read the current `MakeRepo.md` from the source directory. If its rules have changed since the baseline of Section 4, say how.
2. The target is on `main`, and `git -C c:\github\JimFawcett\Spec_driven_TextFinder status --porcelain` prints nothing. If it prints anything, stop and show it, since the update could overwrite that work.
3. Run `git fetch origin` in the target. If `origin/main` holds commits the local branch lacks, stop and ask.
4. Report uncommitted NewSite changes. This is information, not a stop, because the update copies NewSite's working tree:
   ```
   git -C c:\github\JimFawcett\NewSite status --porcelain -- Code/Projects/Spec_driven_TextFinder "Code/Spec_Driven_Design_*.html" "Code/LLM_*.html" Code/PageExample.html Code/js css js images "AI Presentation 2026" .claude/skills/render-md-details
   ```

## 4. Find the Baseline

The baseline is the NewSite commit the target was last refreshed from. Section 6 uses it to test the build.

- Look for a `NewSite baseline:` line in the message of the most recent `refreshed from NewSite` commit in the target.
- The refresh of 2026-12-26, target commit `5f211ff`, predates that line. Its baseline is NewSite commit `4d0adbbd`.

## 5. Build into a Staging Directory

Write a Python script that builds the full expected contents in a new, empty directory under `C:\Users\fawce\AppData\Local\Temp`. Give it the NewSite root, the project file list, and the output directory as arguments, so that Section 6 can run it on two versions of NewSite. It must not write to the target.

**Project files.** Take the file list from git, so ignored build output stays out and new files come along:

```
git -C c:\github\JimFawcett\NewSite ls-files --cached --others --exclude-standard -- Code/Projects/Spec_driven_TextFinder
```

Drop the exclusions of Section 2 and any path no longer on disk. Copy the rest byte for byte, then rewrite the links in `.md` files that `MakeRepo.md` Sections 6.3 and 7 name. Skip code blocks, inline code, and captured program output. Report any other link that resolves outside the project instead of changing it.

**Pages and assets.** Follow `MakeRepo.md` Sections 6 and 7:

- Derive the page list from the seven page-list scripts in `Code/js/`, and add `PageExample.html`.
- Rewrite page references and add the redirect line to every page except `ExploreCode.html`.
- Take `ExploreCode.html` from the listing in `MakeRepo.md` Section 6.4.
- Copy each asset the pages load, and apply the edits to `Content.js` and `ProjectStoryPages.js`.
- Copy `SKILL.md` into `Resources/`.

Two details are easy to miss:

- Three LLM pages load their images through `<photosizer-block src="...">`, not `<img>`. Collect and rewrite references in that tag too.
- `contentElements.js` exists in both `js/` and `Code/js/`, with different contents. The pages load `../js/contentElements.js`, so copy the one in `js/`. Only the `js/<name>.js` page-list references come from `Code/js/`.

Read and write files as bytes, or with newline translation turned off, so line endings survive.

## 6. Test the Build against the Baseline

This test shows that the script reproduces the repository before it changes anything.

1. Export the baseline commit's version of every path the build reads into a staging directory with `git archive`. Do not check it out in NewSite.
2. Run the script on that export, using the baseline's own `MakeRepo.md` and a file list from `git ls-tree -r --name-only` at the baseline commit.
3. Compare the result with the target, ignoring line-ending differences, `.git`, build output, and the protected files of Section 2.

They should match exactly. For each difference, find the cause:

- **A script error:** fix the script and repeat the test.
- **A file someone edited directly in the target:** `git log` in the target shows it. The update would overwrite that edit, so stop, show it to the user, and ask whether to keep it.
- **Uncommitted NewSite work at the last refresh:** report it and ask.

## 7. Apply the Update

1. Run the script on NewSite's current working tree.
2. Confirm that the target is still clean, then copy the staged files over it.
3. List every file git tracks in the target that the build did not produce, leaving out the protected files of Section 2. NewSite has deleted or renamed these. Ask before deleting any.
4. Compare NewSite's `README.md` at the baseline with its current version. Show the user any change, and edit the target's README.md only if asked.

## 8. Verify

1. **Page links:** every relative `href` and `src` in `Pages/` resolves to a file, matching case. Two known exceptions name files NewSite does not hold either:
   - `CSharp_Spec_driven_TextFinder/Demo_9-16-2026.md`
   - `Cpp_Spec_driven_TextFinder/Spec_Cpp_Output.md`
2. **Rewritten project links:** each one resolves to a file in the target.
3. **NewSite references:** search `Pages/`, `js/`, `css/`, and the `.md` files for `github.com/JimFawcett/NewSite`, `../Site/`, and `Explore` followed by a track name. Only comments, prose, and captured output may match. The commented-out block in `Content.js` is expected.
4. **Project files:** every copied file without a rewritten link is byte-identical to its source.
5. **Exclusions:** `archive/` and `MakeRepo.md` are absent, git shows no build output, and the protected files are unchanged.

If a page, stylesheet, or script changed, run a server from the target's root:

```
python -m http.server 8000 --bind 127.0.0.1
```

Ask the user to open <http://localhost:8000/Pages/Spec_Driven_Design_Introduction.html>, press Ctrl+F5, and confirm that:

- the page is styled and has the bottom button row
- the Sections and Pages menus open
- Next reaches the Constitution page
- Rust in the header row reaches the Rust Process page

Stop the server when the user finishes.

The update does not build the code or run its tests. If source or test files changed, say so in the report.

## 9. Commit and Push

1. Show `git status --short` and `git diff --stat`, then ask to commit. If nothing changed, say so and stop.
2. After approval, stage the changes and commit to `main`. Record the new baseline in the message body, using the hash `git -C c:\github\JimFawcett\NewSite rev-parse --short HEAD` prints:
   ```
   refreshed from NewSite - <one-line summary of what changed>

   NewSite baseline: <hash>
   ```
   If preflight found uncommitted NewSite changes, add `plus uncommitted changes` after the hash.
3. Ask to push. After approval, run `git push origin main` and confirm that `origin/main` matches local `main`. Never force-push.
4. Delete the staging directories and the script.

## 10. Report

Close with a short summary:

- files added, changed, and deleted
- README.md differences left for the user
- unresolved links
- surprises
- whether source or test files changed without being built or run
- the commit, and whether it was pushed
