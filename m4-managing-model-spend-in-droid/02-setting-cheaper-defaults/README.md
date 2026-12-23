# Setting cheaper defaults

## What this demo shows

You'll check whether your Droid plan has room for another run. Then you'll make new Droid sessions start on a cheaper model
with reasoning turned off.

## What you need

- macOS or Linux, or Windows with WSL
- Droid CLI 1.19.0 or later
- Git 2.28 or later
- A Factory account on a Pro, Plus, Max or Teams plan. These are paid plans, and they're the ones with the 5-hour, weekly
  and monthly limits you'll read. On the Free plan, you connect your own model provider instead.

The plan is the only thing you need to pay for.

## Set up

You'll work in `~/Developer/credit-budget`. If you already have that folder, move it somewhere else first.

1. In a terminal, go to the folder that holds this README and copy the project from `files/credit-budget`:

   ```bash
   mkdir -p ~/Developer/credit-budget
   cp -R files/credit-budget/. ~/Developer/credit-budget/
   cd ~/Developer/credit-budget
   ```

2. Tell Git who you are, if you haven't already:

   ```bash
   git config --global user.name "<your name>"
   git config --global user.email "<your email>"
   ```

3. Make the project a Git repository and commit it:

   ```bash
   git init -b main
   git add .
   git commit -m "credit-budget baseline"
   ```

   Git should report 2 files changed.

4. Start Droid:

   ```bash
   droid
   ```

   Sign in if Droid asks, and choose **Trust this folder**.

5. Open Droid's settings:

   ```text
   /settings
   ```

   Note your **Default model** and **Default reasoning level**, so you can put them back later.

6. If they aren't already Opus 5.5 and High, set them to match the video:

   1. Press Down to highlight **Default model**, then press Return.
   2. Type `Opus 5.5`, check that **Opus 5.5** (1.6x) is the first model in the list, and press Return.
   3. Use the arrow keys to highlight **High**, then press Return.

7. Press Escape to close Settings, then quit Droid:

   ```text
   /quit
   ```

   You should be back at your shell prompt.

8. Start Droid again:

   ```bash
   droid
   ```

   The status line above the prompt should read `Opus 5.5 (High)`.

## Steps

1. In Droid, open your usage limits:

   ```text
   /limits
   ```

   You should see a percentage used for the 5-hour, Weekly and Monthly windows, with the time until each one resets. A
   window you haven't used yet says `Use Droid to start` instead. The highest percentage is your tightest window. A request needs room in all three. If one is full, you can wait for it to
   reset, switch to Droid Core at no extra cost, or buy Extra Usage, which is prepaid.

2. Press Escape to close the panel without choosing either one. You should see `Credit limit choice cancelled.`

3. Open the settings:

   ```text
   /settings
   ```

   Settings opens on **Session Defaults**, with Opus 5.5 as the default model and High as the default reasoning level.

4. Press Down to highlight **Default model**, then press Return. The list shows a multiplier beside each model, and Opus 5.5
   is at 1.6x.

5. Filter the list by typing:

   ```text
   Sonnet
   ```

   Sonnet 5.5 is first, at 0.8x. That's half the rate of Opus 5.5.

6. Press Return to choose Sonnet 5.5. A list of reasoning levels opens.

7. Press Up until **Reasoning disabled** is highlighted, then press Return. **Session Defaults** should now show Sonnet 5.5
   and Reasoning disabled.

8. Press Escape to close Settings. The status line still reads `Opus 5.5 (High)`, because an open session keeps the settings
   it started with.

9. Quit Droid:

   ```text
   /quit
   ```

   You should be back at the shell prompt in `credit-budget`.

10. Start a new session:

    ```bash
    droid
    ```

    The status line above the prompt now reads `Sonnet 5.5`, with no reasoning level beside it.

Droid saves these defaults to your Factory account, so they also apply when you sign in on another computer. To go back to
the ones you noted during setup, open `/settings` and choose them the same way.
