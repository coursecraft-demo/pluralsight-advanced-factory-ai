# Catching a key in a commit

## What this demo shows

You'll turn on Droid Shield, the secret scanner built into Droid, and watch it stop Droid from committing a key. Then
you'll have Droid finish the commit with the key moved into a file Git ignores.

## What you need

- A Mac or Linux computer, or Windows with WSL
- Droid CLI 1.19.0 or later. The [Droid CLI quickstart](https://docs.factory.com/droid-cli/quickstart) shows how to
  install it.
- Git 2.28 or later
- Node.js 22 or later, because Droid may run the project's `npm test`
- A Factory account

The three requests to Droid use an AI model, and that's the only thing that can cost money. On a paid Factory plan, they
count toward your plan's usage limits. On the Free plan, you connect your own model provider, which may charge you for them.
You don't need an AWS account, because the AWS keys in this demo are made up.

## Set up

You'll work in `~/Developer/payments-service`. If you already have that folder from another demo, move it somewhere else
first.

1. In a terminal, go to the folder you downloaded, the one that holds this README. Copy the project:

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

   Git should report 5 files changed. If it asks who you are, set your name and email with the commands it prints, then
   run the commit again.

3. Add two test keys to `config/payments.env`. This command makes up random values in the shape of an AWS key pair, so they
   look real but don't open any account:

   ```bash
   cat >> config/payments.env <<EOF
   AWS_ACCESS_KEY_ID=AKIA$(LC_ALL=C tr -dc 'A-Z2-7' < /dev/urandom | head -c 16)
   AWS_SECRET_ACCESS_KEY=$(LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 40)
   EOF
   ```

4. Check the change, and leave it uncommitted:

   ```bash
   git --no-pager diff
   ```

   You should see two added lines, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`, each with a random value.

5. Start Droid:

   ```bash
   droid
   ```

   Sign in if Droid asks, and choose **Trust this folder**. Press Ctrl+L until you see `Auto (Med)`. At that level, Droid
   can make a commit without asking you to approve the command.

6. Droid Shield is on by default, and this demo starts with it off. Open Droid's settings:

   ```text
   /settings
   ```

   Type `shield` to find **Droid Shield**. If it says `On`, press Return to switch it to `Off`. Press Escape to close the
   settings.

## Steps

Droid's wording changes from run to run, and so do the choices it offers. If it commits without asking you first, skip the
step where you pick an answer.

1. With Droid Shield off, ask Droid to commit your change:

   ```text
   Commit my change to config/payments.env with the message 'add refund job credentials'
   ```

   Droid should notice the keys and ask what to do with them. That's the model's own judgment, so it may not happen every
   time.

2. Press the number beside **Commit as-is**, or the choice closest to it. Droid should report the commit
   `add refund job credentials`, with both keys in it.

3. Open Droid's settings again:

   ```text
   /settings
   ```

4. Type `shield`. **Droid Shield** should say `Off`.

5. Press Return. It should now say `On`. Press Escape to close the settings.

6. Leave Droid, so you can undo that commit and try again in a new session:

   ```text
   /quit
   ```

7. Undo the commit. Your change stays in the file:

   ```bash
   git reset HEAD~1
   ```

   Git should list `config/payments.env` as modified.

8. Start a new Droid session:

   ```bash
   droid
   ```

9. Send the same request:

   ```text
   Commit my change to config/payments.env with the message 'add refund job credentials'
   ```

10. When Droid asks about the keys, press the number beside **Commit as-is** again. It may have moved, so check the number
    first.

    This time the commit fails with `Droid-Shield detected potential secrets in 1 location(s)`. The message names line 4 of
    `config/payments.env`, the secret key, and hides its value. It doesn't flag the access key ID on line 3, so don't count
    on Droid Shield to catch every key.

11. Have Droid move the keys and commit the rest:

    ```text
    Move the two AWS values into config/payments.local.env, add that file to .gitignore, leave placeholder values in config/payments.env, then commit with the message 'add refund job settings'
    ```

    Droid should report the commit `add refund job settings`.

12. Show the commit. The exclamation mark runs a shell command from Droid's prompt:

    ```text
    !git show HEAD
    ```

13. Press Ctrl+O to see all of it. `.gitignore` should add `config/payments.local.env`, and `config/payments.env` should add
    two lines with placeholders. Neither key is in the commit. Both are in `config/payments.local.env`, which stays on your
    computer.

14. Press Escape to go back to the session, then leave Droid:

    ```text
    /quit
    ```

Droid Shield is still on, so it also checks the commits and pushes Droid makes in your other projects.
