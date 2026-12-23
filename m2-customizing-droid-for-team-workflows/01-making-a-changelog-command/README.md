# Making a changelog command

## What this demo shows

You'll save a changelog prompt in a repository as a Droid custom command. Then you'll run it with a description of your
change, and Droid will write the changelog entry.

## What you need

- A Mac or Linux computer, or Windows with WSL
- Droid CLI 1.19.0 or later. The [Droid CLI quickstart](https://docs.factory.com/droid-cli/quickstart) shows how to
  install it.
- Git 2.28 or later
- nano, any version. It comes with macOS and most Linux systems.
- A Factory account

You don't need Node.js, because the steps never run the project's code. The video splits one terminal in two with tmux, and
you'll use two terminal windows instead.

Running the command once uses an AI model, and that's the only thing that can cost money. On a paid Factory plan, it counts
toward your plan's usage limits. On the Free plan, you connect your own model provider, which may charge you for it. See
[Factory's pricing](https://factory.com/pricing).

## Set up

You'll work in `~/kit-service`. If you already have a folder with that name, move it somewhere else first.

1. In a terminal, go to the folder you downloaded, the one that holds this README. Copy the project to your home folder:

   ```bash
   cp -R files/kit-service ~/kit-service
   ```

2. Make the copy a Git repository with one commit:

   ```bash
   cd ~/kit-service
   git init -b main
   git add .
   git commit -m "kit-service 1.4.0"
   ```

   If Git asks who you are, set your name and email the way it shows, then commit again.

   The owner filter in `src/catalog.js` is already fixed. That's the change you'll log.

3. Start Droid once, so the sign-in is out of the way:

   ```bash
   droid
   ```

   Sign in if Droid asks, and choose **Trust this folder**. Then type `/quit` and press Return to leave.

4. Open a second terminal window beside the first, and go to the project there too:

   ```bash
   cd ~/kit-service
   ```

## Steps

1. In the first terminal, make the folder for shared commands and open a new file in it:

   ```bash
   mkdir -p .factory/commands && nano .factory/commands/changelog.md
   ```

   nano opens an empty file. Droid names a command after its file, so this one becomes `/changelog`.

2. Add this header, and press Return after the last line:

   ```text
   ---
   description: Add a CHANGELOG.md entry for a change
   argument-hint: <what changed>
   ---
   ```

   Type `<what changed>` exactly as it is. It's the hint Droid shows beside the command. Start the file with the first
   `---`, with nothing before it.

3. Paste the changelog prompt below the header:

   ```text
   Add one entry under "## Unreleased" in CHANGELOG.md for this change.
   Write it as one line in past tense, starting with the part of the
   code it touches and a colon, like the entries already there. Change
   nothing else.
   The change:
   ```

   If the cursor is still at the end of `The change:`, press Return to start a new line.

4. On that new line, type the placeholder for the change:

   ```text
   $ARGUMENTS
   ```

   Droid replaces it with whatever you type after `/changelog`.

5. Press Control-O, then Return, to save the file. You should see `Wrote 10 lines`. Leave nano open, so you can still see
   `$ARGUMENTS`.

6. In the second terminal, start a new Droid session:

   ```bash
   droid
   ```

7. Type the start of the command's name, and don't press Return yet:

   ```text
   /chan
   ```

   Droid's command list shows `/changelog`, marked custom, with your description and hint beside it.

8. Finish the line so it reads like this, and don't press Return yet:

   ```text
   /changelog owner filter no longer drops services that have no owner
   ```

   Look at `$ARGUMENTS` in the first terminal. Everything after `/changelog` goes there.

9. Press Return. If Droid asks before it edits `CHANGELOG.md`, approve the edit.

   Droid says it added one entry under `## Unreleased`. Its wording can vary, but the entry should look like this:

   ```text
   - catalog: owner filter stopped dropping services that have no owner
   ```

   To share the command with your team in a real project, commit `.factory/commands/changelog.md` with the rest of your
   code.
