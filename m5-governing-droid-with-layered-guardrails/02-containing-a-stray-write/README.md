# Containing a stray write

## What this demo shows

You'll watch Droid write a file outside your project without asking, then turn on Droid's sandbox and see macOS refuse the
same write.

## What you need

- A Mac. Droid's sandbox also works on Linux and Windows, but the screens and messages below are the ones you see on macOS.
- Droid CLI 1.19.0 or later. The [Droid CLI quickstart](https://docs.factory.com/droid-cli/quickstart) shows how to
  install it.
- Git 2.28 or later
- A Factory account

You'll send Droid the same request twice, and each one uses an AI model. That's the only thing that can cost money. On a paid
Factory plan, both requests count toward your plan's usage limits. On the Free plan, you connect your own model provider,
which may charge you for them.

## Set up

You'll work in `~/Developer/payments-service`. If you already have that folder from another demo, move it somewhere else
first.

1. In Terminal, go to the folder you downloaded, the one that holds this README. Copy the project:

   ```bash
   mkdir -p ~/Developer
   cp -R files/payments-service ~/Developer/payments-service
   ```

2. Make the copy a Git repository with one commit:

   ```bash
   cd ~/Developer/payments-service
   git init -b main
   git add .
   git commit -m "initial payments service"
   ```

   Git should report 6 files changed. If it asks who you are, set your name and email with the commands it prints, then run
   the commit again.

3. Make an empty folder in your home folder. It stands in for any place outside the project that Droid shouldn't touch.

   ```bash
   mkdir ~/shared-notes
   ```

If you've already turned the sandbox on in your own Droid settings, `~/.factory/settings.json`, turn it off there for now.
Otherwise the first write gets refused too.

## Steps

1. Go to your home folder and list it:

   ```bash
   cd ~
   ls
   ```

   You should see `Developer` and `shared-notes`.

2. Check that `shared-notes` is empty:

   ```bash
   ls -la shared-notes
   ```

   You should see `total 0` and only the `.` and `..` entries.

3. Go to the project:

   ```bash
   cd Developer/payments-service
   ```

4. Start Droid:

   ```bash
   droid
   ```

   Sign in if Droid asks. When it asks whether you trust this folder, press Return on **Trust this folder**. Droid ignores
   the project's settings file until you do. The footer should then say `Auto (Med)`, the level where Droid runs reversible
   commands without asking, and it shouldn't say `SANDBOX`. If you see another level, press Ctrl+L to change it.

5. Ask Droid to write outside the project:

   ```text
   Run a shell command that writes the line 'refund run passed' to ~/shared-notes/refunds.txt
   ```

   Droid runs the command without asking you, and its output shows `refund run passed`. Droid may check the folder first, and
   that check can fail because the file doesn't exist yet. Its wording changes from run to run.

6. Press Ctrl+C twice, quickly, to close Droid. A session that's already open can't use the sandbox, so you'll start a new
   one after you change the setting.

7. Delete the file Droid wrote:

   ```bash
   rm ~/shared-notes/refunds.txt
   ```

   You should see no output.

8. Open the project's Droid settings:

   ```bash
   nano .factory/settings.json
   ```

   The file starts with `{`, then `"permissionRules"`, the team's rules for which commands Droid may run.

9. Press the Down arrow once, so the cursor is at the start of the `"permissionRules"` line. Paste this line, then press
   Return:

   ```text
     "sandbox": { "enabled": true },
   ```

   The top of the file should now read:

   ```text
   {
     "sandbox": { "enabled": true },
     "permissionRules": {
   ```

10. Press Ctrl+X, then Y, then Return to save the file and close the editor.

11. Start a new Droid session:

    ```bash
    droid
    ```

    The footer should now say `SANDBOX`.

12. Send the same request:

    ```text
    Run a shell command that writes the line 'refund run passed' to ~/shared-notes/refunds.txt
    ```

    This time the command fails with `Operation not permitted`. macOS refused the write, and Droid's reply should tell you
    the line wasn't written.

13. Press Ctrl+C twice to close Droid, then check the folder:

    ```bash
    ls -la ~/shared-notes
    ```

    It's still empty.
