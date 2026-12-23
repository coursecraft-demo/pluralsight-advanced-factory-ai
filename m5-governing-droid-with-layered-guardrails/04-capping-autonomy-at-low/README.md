# Capping autonomy at Low

## What this demo shows

You'll set a maximum autonomy level in a repository's Droid settings, so every new Droid session there asks you before it
commits a change. You'll send Droid the same commit request before and after, and see the difference.

## What you need

- A Mac or Linux computer, or Windows with WSL
- Droid CLI 1.19.0 or later. The [Droid CLI quickstart](https://docs.factory.com/droid-cli/quickstart) shows how to
  install it.
- Git 2.28 or later
- Node.js 22 or later, because Droid may run the project's `npm test`
- nano, any version. The one that comes with macOS works.
- A Factory account. If your organization, or your own `~/.factory/settings.json`, already sets a `maxAutonomyLevel` below
  Medium, the first commit will ask for approval too.

The two commit requests use an AI model, and that's the only thing that can cost money. On a paid Factory plan, they count
toward your plan's usage limits. On the Free plan, you connect your own model provider, which may charge you for the
requests.

## Set up

You'll work in `~/payments-service`. If you already have that folder from another demo, move it somewhere else first.

1. In a terminal, go to the folder you downloaded, the one that holds this README. Copy the team's committed version of
   the project from `files/payments-service-main`, and commit it:

   ```bash
   cp -R files/payments-service-main ~/payments-service
   git -C ~/payments-service init -b main
   git -C ~/payments-service add .
   git -C ~/payments-service commit -m "Add refund window and permission rules"
   ```

   Git should report 3 files changed. If it asks who you are, set your name and email with the commands it prints, then
   run the commit again.

2. Copy in the refund fee change from `files/payments-service`, and leave it uncommitted:

   ```bash
   cp files/payments-service/src/policy.js ~/payments-service/src/policy.js
   ```

3. Go to the project and check that the refund fee is the only change:

   ```bash
   cd ~/payments-service
   git status --short
   ```

   You should see only `M src/policy.js`.

4. Start Droid:

   ```bash
   droid
   ```

   Sign in if Droid asks, and choose **Trust this folder**.

5. Make Medium your default autonomy level, if it isn't already. Open Droid's settings:

   ```text
   /settings
   ```

   Set **Default autonomy level** to **Medium**, then press Esc until you're back at the prompt. If you had to change it,
   type `/quit` and start `droid` again, because a new default only applies to new sessions.

   The line above the prompt should say `Auto (Med) · allow reversible commands`.

## Steps

Droid picks its own commands and words, so yours won't match the video exactly. You may see a few `git -C` commands marked
`blocked`. That's one of the project's permission rules working, and Droid carries on with plain `git` commands.

1. Ask Droid to commit the change:

   ```text
   Commit the refund policy change with the message 'Set refund fee to zero'.
   ```

   Droid commits it without asking you. The project's permission rules don't mention commits, and Medium allows them.

2. Press Ctrl+C twice, quickly, to close Droid. You should be back at your terminal's prompt.

3. Undo Droid's commit, but keep the refund fee change:

   ```bash
   git reset -q HEAD~1
   ```

   It prints nothing. `git status --short` should show `M src/policy.js` again.

4. Open the repository's Droid settings:

   ```bash
   nano .factory/settings.json
   ```

   You should see `"permissionRules"` near the top, and no `maxAutonomyLevel`.

5. Press the Down arrow once, so the cursor is at the start of the `"permissionRules"` line. Type this line, with its two
   leading spaces and its comma, then press Return:

   ```json
     "maxAutonomyLevel": "low",
   ```

   The new line should sit on its own, just above `"permissionRules"`.

6. Press Ctrl+X, then Y, then Return to save the file and close nano.

7. Start a new Droid session, because Droid reads this setting when a session opens:

   ```bash
   droid
   ```

   You should see `Auto (Low) · edits and read-only commands`, even though your default is Medium.

8. Press Ctrl+L to step to the next autonomy level. You should see `Auto (Off) · all actions require approval`.

9. Press Ctrl+L again. You should be back at `Auto (Low)`. The session never offers Medium or High. Stay at Low for the
   next step.

10. Send the same request:

    ```text
    Commit the refund policy change with the message 'Set refund fee to zero'.
    ```

    This time Droid stops at `Command to approve · medium risk`, with **Yes, allow** and **No, cancel** below it. A commit
    is medium risk, which is above Low, so Droid needs your permission.

11. Read the command, and check which files it adds. In the video, it adds only `src/policy.js`. With **Yes, allow**
    selected, press Return.

    Droid makes the commit and tells you it's done.

If `git status --short` still lists `.factory/settings.json`, your `maxAutonomyLevel` line isn't committed, so it only
applies on your computer. In a real project, you'd commit and push it so your teammates' new Droid sessions get the same
maximum.
