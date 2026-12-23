# Preparing an Environment

## What this demo shows

You'll build a Factory Environment that has a repository and its npm setup ready to go, then have Droid check the
repository's README from there, away from your laptop. You'll also check Droid's answer against the files yourself.

## What you need

- Git 2.28 or later
- A current version of Google Chrome
- A GitHub account. A free one is enough.
- A Factory account on a paid plan, in an organization where you're an owner or manager (or where one can connect GitHub
  for you). A free Factory account can't start a session on an Environment. The Environment's compute and Droid's model
  use both count against your plan's usage. See [Factory's pricing](https://factory.com/pricing).

You don't need Node.js or the Droid CLI on your computer. The npm commands run on Factory's machine.

## Set up

1. Copy the `files/nightly-housekeeping` folder to a place you can edit. Leave its files as they are. The README lists a
   command that `package.json` doesn't have, and that's what Droid is going to look for.

2. On GitHub, create an empty repository named `nightly-housekeeping` at <https://github.com/new>. Private is fine. Don't
   add a README, a `.gitignore` or a license.

3. Open a terminal in your copy of the folder and push it to GitHub:

   ```shell
   git init -b main
   git add .
   git commit -m "nightly-housekeeping 1.4.0"
   git remote add origin https://github.com/<your GitHub username>/nightly-housekeeping.git
   git push -u origin main
   ```

   On GitHub, you should see `README.md`, `package.json` and the `src` folder on the `main` branch.

4. Sign in to Factory at <https://app.factory.ai> and connect GitHub in both of these places. One doesn't replace the
   other.

   - **Settings > Account > General**: connect your own GitHub account under **Code providers**.
   - **Settings > Organization**: connect the organization's GitHub integration. When GitHub asks which repositories
     Factory can use, include `nightly-housekeeping`.

5. Open <https://app.factory.ai/settings/environments>. You should see the **New environment** button. If the page is
   missing, ask your organization's owner or manager whether Environments are turned on.

## Steps

### Create the Environment

1. Click **New environment**, then **Create your own**. If Factory shows **Check prerequisites** instead, click
   **Manual setup**. The New environment form opens.

2. Enter this in **Name**, and leave the authorization on **Only me**:

   ```text
   nightly-housekeeping
   ```

3. Scroll down to **Environment source**. Provider should read **Factory managed**, and Source should read **Factory
   default**.

### Give it the code

4. Under **Clone repositories**, click **Add repository**, check `<your GitHub username>/nightly-housekeeping`, and click
   **Done**. The form now shows the repository's full GitHub address.

   If the repository isn't in the list, check both GitHub connections and the repositories you let Factory use.

### Ready the tools

5. Under **Repository setup scripts**, click **Add script**, enter this command, and click **Save**:

   ```shell
   npm install
   ```

   The repository's row now shows `npm install`.

6. In **Repository checks (after build)**, enter:

   ```shell
   npm run check
   ```

7. Click **Create** and wait for the `nightly-housekeeping` card to change from **Building** to **Ready**. It took under a
   minute in the demo, and yours may take longer.

8. Open the Environment and click **Show log**. Near the end of the log, you should see your repository's own check run and
   pass:

   ```text
   > nightly-housekeeping@1.4.0 check
   > node src/run-checks.js

   orders nightly-health: ok
   billing nightly-health: ok
   search nightly-health: ok
   ```

9. Scroll down to the build steps. You should see your repository on `main`, and `npm install` under **Repository setup
   scripts**.

### Ask Droid to check the README

10. Click **Back to App** in the Settings sidebar. If the sidebar is hidden, open it first.

11. In the new session's message box, open the environment selector and pick `nightly-housekeeping`. The box should show
    **1 included repository**.

12. Send Droid this task:

    ```text
    Check that every npm command the README tells people to run, other than npm install, exists in package.json. Answer with a table with columns Command and Result, one row for each command, Result exactly Found or Missing, then state that you changed no files. Change no files.
    ```

    Factory creates a computer from your Environment, and Droid starts work there. Droid's wording can vary, but its table
    should say this:

    | Command | Result |
    |---|---|
    | `npm run check` | Found |
    | `npm run report` | Missing |
    | `npm test` | Found |

### Check the answer

13. Ask Droid for the two passages it compared:

    ```text
    Show the full Getting started list from the README and the full scripts block from package.json, exactly as written in the files, so I can compare them against your table.
    ```

14. Compare them with the table, and with your own copy of the files. The README lists `npm install`, `npm run check`,
    `npm run report` and `npm test`. The `scripts` block has `check`, `summary`, `test` and `lint`, with no `report`, so
    Droid's table is right. `npm install` is npm's own command and doesn't need a script.

## Clean up

1. In Factory, open the session's menu and click **Archive**.
2. Open <https://app.factory.ai/settings/environments>, open `nightly-housekeeping`, and choose **Delete** from its menu.
   Click **Delete** again to confirm.
3. Deleting an Environment leaves any computer already made from it. Open **Settings > Droid Computers**, and if the
   computer from your session is listed, delete it.
4. On GitHub, open your `nightly-housekeeping` repository, go to **Settings**, and click **Delete this repository** at the
   bottom of the page.
5. If you connected GitHub to Factory only for this demo, disconnect it in **Settings > Account > General** and
   **Settings > Organization**.
