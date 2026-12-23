# Scoring review findings

## What this demo shows

You'll run Droid's built-in code review on a teammate's branch, check each finding against the code, and work out how many
were real bugs. Then you'll give Droid the one fact it was missing, run the review again, and compare the two scores.

## What you need

- macOS or Linux, or Windows with WSL
- Droid CLI 1.19.0 or later
- Git 2.28 or later
- tmux 2.1 or later
- Node.js 22 or later, because Droid may run the project's code to check a finding
- A Factory account

The two reviews use an AI model, and that's the only thing that can cost money. On a paid Factory plan, they count toward
your plan's usage limits. On the Free plan, you connect your own model provider, which may charge you for the tokens the
reviews use.

## Set up

You'll work in `~/Developer/nightly-housekeeping` and `~/Developer/globomantics-ops`. If you already have either folder from
another demo, move it somewhere else first. Run these commands from the folder you downloaded, the one that holds this
README.

1. Copy the team's `main` branch from `files/nightly-housekeeping-main` and commit it:

   ```bash
   mkdir -p ~/Developer/nightly-housekeeping ~/Developer/globomantics-ops
   cp -R files/nightly-housekeeping-main/. ~/Developer/nightly-housekeeping/
   git -C ~/Developer/nightly-housekeeping init -b main
   git -C ~/Developer/nightly-housekeeping add .
   git -C ~/Developer/nightly-housekeeping commit -m "Nightly status summary"
   ```

2. Make the teammate's branch from `files/nightly-housekeeping`:

   ```bash
   git -C ~/Developer/nightly-housekeeping checkout -b nightly-fixes
   cp -R files/nightly-housekeeping/. ~/Developer/nightly-housekeeping/
   git -C ~/Developer/nightly-housekeeping add .
   git -C ~/Developer/nightly-housekeeping commit -m "Rename checks to results; add pruneOldReports job"
   ```

   Git should report 2 files changed.

3. Copy the operations repository from `files/globomantics-ops` and commit it:

   ```bash
   cp -R files/globomantics-ops/. ~/Developer/globomantics-ops/
   git -C ~/Developer/globomantics-ops init -b main
   git -C ~/Developer/globomantics-ops add .
   git -C ~/Developer/globomantics-ops commit -m "Nightly schedule"
   ```

4. Copy the empty score sheet to your home folder:

   ```bash
   cp files/review-scores.md ~/review-scores.md
   ```

5. Start tmux with two windows, `droid` and `shell`, both in the repository:

   ```bash
   tmux -L review -f /dev/null new-session -d -s review -n droid -c ~/Developer/nightly-housekeeping
   tmux -L review set -g mouse on
   tmux -L review new-window -d -n shell -c ~/Developer/nightly-housekeeping
   tmux -L review attach
   ```

   You should see `0:droid*` and `1:shell` at the bottom of the terminal.

6. Start Droid in the `droid` window:

   ```bash
   droid
   ```

   Sign in if Droid asks, and choose **Trust this folder**. Press Ctrl+L until you see `Auto (Med)`, so Droid can review
   without stopping for approvals. The video uses Claude Opus 5.5 with High reasoning, and another model may report different
   findings.

## Steps

Droid words its findings differently on every run, and it may report more or fewer than the video shows. Score each one you
get, and put your own counts in the precision lines.

1. In Droid, start a review:

   ```text
   /review
   ```

   Press Return to choose **Review against a base branch**. Check that the next screen says `nightly-fixes → main`, then
   press Return again.

2. When the review finishes, scroll up and read each finding. In the video there are three: the count in `src/status.js` is
   wrong, `pruneOldReports` crashes on a subfolder, and nothing calls `pruneOldReports`.

3. Press Ctrl+B, then 1, to open the `shell` window. Check the first finding against the code:

   ```bash
   git diff main -- src/status.js
   ```

   The comment says the line counts checks that aren't passing, but the filter lost its `!` and now keeps the passing ones.

4. Score it as a real bug:

   ```bash
   echo '| 1 | Filter counts passing checks as failing | real bug | the ! was dropped |' >> ~/review-scores.md && cat ~/review-scores.md
   ```

   You should see your first row in the score sheet.

5. Check the second finding:

   ```bash
   git diff main -- src/jobs.js
   ```

   `rmSync(path)` has no recursive option, so it throws an error when it reaches a folder.

6. Score that one as a real bug too:

   ```bash
   echo '| 1 | Cleanup job crashes on a subdirectory | real bug | rmSync has no recursive option |' >> ~/review-scores.md && cat ~/review-scores.md
   ```

7. Check the third finding against the team's scheduler, which is in the operations repository:

   ```bash
   cat ~/Developer/globomantics-ops/scheduler/nightly.yml
   ```

   The `housekeeping` job calls `pruneOldReports` every night at 02:30, so the finding is wrong.

8. Score it as a false positive:

   ```bash
   echo '| 1 | Cleanup job is never called | false positive | scheduler runs it nightly |' >> ~/review-scores.md && cat ~/review-scores.md
   ```

9. Add the precision, which is the share of findings that were real bugs:

   ```bash
   echo 'Run 1 precision: 2 real of 3 findings = 67%' >> ~/review-scores.md && cat ~/review-scores.md
   ```

10. Press Ctrl+B, then 0, to go back to Droid. If you're still scrolled up, press q to get back to the prompt. Start another
    review:

    ```text
    /review
    ```

11. Press 4 to choose **Custom review instructions**, then enter the fact Droid couldn't see:

    ```text
    Review this branch against main. The team scheduler, outside this repository, runs every function exported from src/jobs.js, so do not report those as unused.
    ```

    When the review finishes, scroll up to read it. In the video, Droid keeps the two real bugs and drops the finding that
    nothing calls `pruneOldReports`.

12. Press Ctrl+B, then 1, and score the second run:

    ```bash
    printf '%s\n' '| 2 | Filter counts passing checks as failing | real bug | the ! was dropped |' '| 2 | Cleanup job crashes on a subdirectory | real bug | rmSync has no recursive option |' >> ~/review-scores.md && cat ~/review-scores.md
    ```

13. Add the second run's precision:

    ```bash
    echo 'Run 2 precision: 2 real of 2 findings = 100%' >> ~/review-scores.md && cat ~/review-scores.md
    ```

    You should see both runs in the score sheet, 67% and then 100%.
