# Fixing lint in a pipeline

## What this demo shows

You'll run Droid with nobody at the keyboard, find the lowest autonomy level that lets it fix two lint failures, and add
that command to a nightly GitHub Actions workflow. The workflow checks Droid's result, runs the project's own lint check,
and pushes the fix to a separate branch.

## What you need

- A Mac or Linux computer. It also acts as the runner, the machine that runs the workflow's job.
- Droid CLI 1.19.0 or later
- Node.js 20 or later, with npm 9 or later
- Git 2.23 or later
- GitHub CLI (`gh`) 2.40 or later
- jq 1.6 or later
- A GitHub account. The private repository and a runner on your own computer are free.
- A Factory account and an API key from <https://app.factory.ai/settings/api-keys>. You'll run Droid three times, and each
  run counts against the usage in your Factory plan. On the Free plan you connect your own model provider, and that
  provider may charge you for the runs.

## Set up

1. In a terminal, go to the folder that holds this README and copy the project to your home folder:

   ```bash
   cp -R files/nightly-housekeeping ~/nightly-housekeeping
   cd ~/nightly-housekeeping
   ```

2. Tell Git who you are, if you haven't already. The workflow's commit uses this name too.

   ```bash
   git config --global user.name "<your name>"
   git config --global user.email "<your email>"
   ```

3. Make the project a Git repository:

   ```bash
   git init
   git add .
   git commit -m "nightly-housekeeping with two lint failures"
   git branch -M main
   ```

4. Sign in to GitHub. The `workflow` scope lets you push a workflow file.

   ```bash
   gh auth login --hostname github.com --git-protocol https --web --scopes workflow
   gh auth setup-git
   ```

5. Create the repository on GitHub and push `main`. Keep it private, because a public repository could let a stranger's
   pull request run code on your computer.

   ```bash
   gh repo create nightly-housekeeping --private --source . --remote origin --push
   ```

6. Set your Factory API key in this terminal:

   ```bash
   export FACTORY_API_KEY="<your key>"
   ```

7. Open a second terminal for the runner, and set the key there too, so the workflow's job can use it:

   ```bash
   export FACTORY_API_KEY="<your key>"
   mkdir ~/nightly-runner
   cd ~/nightly-runner
   ```

8. On GitHub, open your `nightly-housekeeping` repository and go to **Settings > Actions > Runners > New self-hosted
   runner**. Pick your operating system and architecture, then run the page's **Download** and **Configure** commands in
   the second terminal. Press Return at each question to accept the default. The last command, `./run.sh`, starts the
   runner.

   You should see `Listening for Jobs`. Leave this terminal open.

## Steps

Run these in the first terminal, in `~/nightly-housekeeping`. Droid's wording will differ a little from run to run.

1. Run the project's lint check:

   ```bash
   npm run lint
   ```

   You should see two failures on line 2 of `src/label.js`: trailing whitespace, and `var` instead of `let` or `const`.

2. Ask Droid to fix them, with no autonomy level:

   ```bash
   droid exec -o json "Fix every failure that npm run lint reports in src/. Change nothing else."
   ```

   The JSON shows `"subtype":"failure"`, `"is_error":true` and a message about insufficient permission.

3. Check whether Droid changed anything:

   ```bash
   git status --short
   ```

   It prints nothing, so no file changed.

4. Run the same request at `low`, which allows file edits, and save the result to a file:

   ```bash
   droid exec --auto low -o json "Fix every failure that npm run lint reports in src/. Change nothing else." > droid-result.json
   ```

   It prints nothing, and takes about half a minute.

5. Read the result:

   ```bash
   jq '{subtype, is_error, result}' droid-result.json
   ```

   You should see `"subtype": "success"`, `"is_error": false` and Droid's summary of the fix.

6. Check the files themselves:

   ```bash
   npm run lint
   ```

   You should see `lint clean`.

7. Open the workflow with the cursor on its Lint step:

   ```bash
   nano +11 .github/workflows/nightly.yml
   ```

8. Add these two steps above `- name: Lint`. Keep the spaces at the start of each line, and make sure `- name: Lint` still
   starts on its own line.

   ```yaml
         - name: Droid fixes lint failures
           env:
             TASK: Fix every failure that npm run lint reports in src/. Change nothing else.
           run: droid exec --auto low -o json "$TASK" > droid-result.json
         - name: Check Droid's result
           run: |
             jq '{subtype, is_error, result}' droid-result.json
             jq -e '.is_error == false' droid-result.json
   ```

9. Press Control-V to move to the empty last line, and add the step that publishes the fix. `permissions:` starts at the
   left edge.

   ```yaml
         - name: Push the fix to a branch
           run: |
             git switch -c droid/lint-fixes
             git commit -am "Fix lint failures found by the nightly run"
             git push origin droid/lint-fixes
   permissions:
     contents: write
   ```

10. Press Control-X, then Y, then Return to save the file and close the editor.

11. Commit only the workflow, so `main` keeps the lint failures for the nightly job to fix:

    ```bash
    git commit -m "Nightly workflow: Droid fixes lint failures" .github/workflows/nightly.yml
    ```

    You should see `1 file changed`.

12. Confirm that Droid's local fix stayed out of the commit:

    ```bash
    git status --short
    ```

    You should see `M src/label.js`.

13. Push the workflow:

    ```bash
    git push
    ```

    The last line shows `main -> main`.

14. Start the nightly job now:

    ```bash
    gh workflow run nightly.yml
    ```

    It prints the new run's address, and the number at the end is the run ID. If your version of `gh` prints no address,
    `gh run list --workflow nightly.yml` shows the ID.

15. Look at that run:

    ```bash
    gh run view <run ID> --verbose
    ```

    If it's still running, wait a few seconds and run the command again. When it finishes, the `housekeeping` job and all
    its steps have a check mark.

16. Get the new branch:

    ```bash
    git fetch
    ```

    You should see `[new branch]` and `droid/lint-fixes`.

17. Compare the branch with `main`:

    ```bash
    git diff origin/main origin/droid/lint-fixes
    ```

    Only `src/label.js` differs: `var` is now `const`, and the trailing spaces are gone.

## Clean up

1. Press Control-C in the second terminal to stop the runner.
2. Delete the GitHub repository, which also removes its runner registration and the `droid/lint-fixes` branch:

   ```bash
   gh auth refresh --hostname github.com --scopes delete_repo
   gh repo delete <your GitHub username>/nightly-housekeeping --yes
   ```

3. Delete the project and the runner from your computer:

   ```bash
   rm -rf ~/nightly-housekeeping ~/nightly-runner
   ```

4. If you made the API key only for this demo, delete it at <https://app.factory.ai/settings/api-keys>.
