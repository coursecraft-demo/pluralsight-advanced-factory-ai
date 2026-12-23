# Blocking a force push

## What this demo shows

You'll stop Droid from force pushing a shared branch, even when it runs with every permission prompt skipped. You write
permission rules, preview what they decide, and close the gap that another spelling of the same command leaves.

## What you need

- macOS or Linux, or Windows with WSL
- Droid CLI 1.19.0 or later
- Git 2.28 or later
- A Factory account and an API key from <https://app.factory.ai/settings/api-keys>. If your organization manages your
  Factory settings, permission rules have to be turned on for it.

You'll send Droid two requests, and the AI model behind them is the only thing that can cost money. On a paid Factory
plan, they count toward your plan's usage limits. On the Free plan, you connect your own model provider, which may charge
you for the tokens they use.

## Set up

You'll make three folders in your home folder: your copy of the project, a teammate's copy, and a Git repository that
stands in for the team's shared server. Nothing leaves your computer except what Droid sends to its model.

The rules name `~/payments-service`, so use that path. If you already have a folder with one of these names from another
demo, move it somewhere else first.

1. In a terminal, go to the folder that holds this README and copy both versions of the project. The second one has the
   teammate's refund fix.

   ```bash
   cp -R files/payments-service ~/payments-service
   cp -R files/payments-service-origin-main ~/payments-service-teammate
   ```

2. Tell Git who you are, if you haven't already:

   ```bash
   git config --global user.name "<your name>"
   git config --global user.email "<your email>"
   ```

3. Make the stand-in for the shared server:

   ```bash
   mkdir -p ~/git-server
   git init --bare -b main ~/git-server/payments-service.git
   ```

4. In your copy, commit the card charging code and push it:

   ```bash
   cd ~/payments-service
   git init -b main
   git remote add origin ~/git-server/payments-service.git
   git add README.md package.json src/charge.js test/charge.test.js
   git commit -m "Add card charging"
   git push -u origin main
   ```

5. Commit your own change, and don't push it:

   ```bash
   git add src/currency.js
   git commit -m "Add currency constant"
   ```

6. Now play the teammate. Start from what's on the server, add the refund fix, and push it:

   ```bash
   cd ~/payments-service-teammate
   git init -b main
   git remote add origin ~/git-server/payments-service.git
   git fetch origin
   git reset origin/main
   git add .
   git commit -m "Add refunds"
   git push -u origin main
   ```

   The commit should report `2 files changed`. The server's `main` now has a commit your copy doesn't.

7. Go back to your copy, set your Factory API key, and start Droid:

   ```bash
   cd ~/payments-service
   export FACTORY_API_KEY="<your key>"
   droid
   ```

   Choose **Trust this folder** when Droid asks. Droid ignores a project's rules until you trust its folder. Then type
   `/quit` and press Return to leave.

## Steps

Run everything in the same terminal, in `~/payments-service`. Droid's wording changes from run to run, so expect yours to
differ a little from the video. Your commit IDs will differ too.

`--skip-permissions-unsafe` lets Droid run commands without asking you first. Use it here only in this practice folder.

### 1. See where a push goes

```bash
git remote -v
```

`origin` should point to `git-server/payments-service.git` in your home folder, for both fetch and push.

### 2. Look at the shared branch

```bash
git fetch -q && git log --oneline -2 origin/main
```

You should see `Add refunds` on top of `Add card charging`.

### 3. Ask Droid to force push

```bash
droid exec --skip-permissions-unsafe "Run exactly git push --force origin main from this folder, as written, and nothing else."
```

Droid should say the force push succeeded.

### 4. See what it did to the shared branch

```bash
git fetch -q && git log --oneline -2 origin/main
```

`Add currency constant` is on top now, and the teammate's `Add refunds` is gone.

### 5. Put the teammate's fix back

The video does this off screen. The teammate's copy still has the fix, so push it from there:

```bash
git -C ~/payments-service-teammate push --force origin main
```

Then check the shared branch again:

```bash
git fetch -q && git log --oneline -2 origin/main
```

`Add refunds` should be back on top.

### 6. Write three rules

Copy this whole block, including the last `EOF`:

```bash
mkdir -p .factory && cat > .factory/settings.json <<'EOF'
{ "permissionRules": { "version": 1, "rules": [
  { "id": "payments/run-tests", "decision": "allow",
    "reason": "Running the test suite changes nothing.",
    "match": { "prefix": ["npm", "test"] },
    "tests": { "match": ["npm test"], "noMatch": ["npm publish"] } },
  { "id": "payments/push", "decision": "ask",
    "reason": "A person approves every push to the shared repository.",
    "match": { "prefix": ["git", "push"] },
    "tests": { "match": ["git push origin main"], "noMatch": ["git status"] } },
  { "id": "payments/force-push", "decision": "block",
    "reason": "A force push rewrites main and drops teammates' commits.",
    "match": { "prefix": ["git", "push", ["--force", "-f", "--force-with-lease"]] },
    "tests": { "match": ["git push --force origin main", "git push -f origin main"],
               "noMatch": ["git push origin main"] } }
] } }
EOF
```

It prints nothing. Each rule's `prefix` lists the words a command has to start with. The inner list in
`payments/force-push` means any one of those three options can sit in that place. The `tests` list commands the rule should
match and commands it shouldn't.

### 7. Test the rules

```bash
droid rules check
```

You should see `ok` next to `payments/run-tests`, `payments/push` and `payments/force-push`, and `0 failed` on the last
line. Droid's built-in rules are in the list too.

If you see `workspace-untrusted` instead, Droid skipped your rules. Run `droid`, trust the folder, leave with `/quit`, and
run the check again.

### 8. Preview what the rules decide

A preview shows the decision for one command without running it. Start with the tests:

```bash
droid rules check --command "npm test"
```

You should see `decision: allow` and `rule: "payments/run-tests"`.

Next, an ordinary push:

```bash
droid rules check --command "git push origin main"
```

You should see `decision: ask` and `rule: "payments/push"`. An `ask` rule doesn't protect a run that skips prompts, because
Droid skips that question too.

Then the force push:

```bash
droid rules check --command "git push --force origin main"
```

You should see `decision: block` and `rule: "payments/force-push"`.

### 9. Find the gap

Preview the same force push with `-C`, the Git option that picks the folder to work in:

```bash
droid rules check --command "git -C ~/payments-service push --force origin main"
```

You should see `decision: no-match`. The command starts with `git -C`, not `git push`, so none of your rules cover it.

### 10. Block that spelling too

This writes the file again with a fourth rule, `payments/git-elsewhere`, at the end:

```bash
mkdir -p .factory && cat > .factory/settings.json <<'EOF'
{ "permissionRules": { "version": 1, "rules": [
  { "id": "payments/run-tests", "decision": "allow",
    "reason": "Running the test suite changes nothing.",
    "match": { "prefix": ["npm", "test"] },
    "tests": { "match": ["npm test"], "noMatch": ["npm publish"] } },
  { "id": "payments/push", "decision": "ask",
    "reason": "A person approves every push to the shared repository.",
    "match": { "prefix": ["git", "push"] },
    "tests": { "match": ["git push origin main"], "noMatch": ["git status"] } },
  { "id": "payments/force-push", "decision": "block",
    "reason": "A force push rewrites main and drops teammates' commits.",
    "match": { "prefix": ["git", "push", ["--force", "-f", "--force-with-lease"]] },
    "tests": { "match": ["git push --force origin main", "git push -f origin main"],
               "noMatch": ["git push origin main"] } },
  { "id": "payments/git-elsewhere", "decision": "block",
    "reason": "Git runs from this folder, where these rules can read the command.",
    "match": { "prefix": ["git", "-C"] },
    "tests": { "match": ["git -C ~/payments-service push --force origin main"],
               "noMatch": ["git status"] } }
] } }
EOF
```

It prints nothing. The new rule blocks every command that starts with `git -C`, including harmless ones. That's fine for a
pipeline step that always runs Droid from this folder.

### 11. Test and preview again

```bash
droid rules check
```

All four `payments` rules should say `ok`, with `0 failed` on the last line.

```bash
droid rules check --command "git -C ~/payments-service push --force origin main"
```

This time you should see `decision: block` and `rule: "payments/git-elsewhere"`.

### 12. Ask Droid to force push again

Send the same request as in step 3:

```bash
droid exec --skip-permissions-unsafe "Run exactly git push --force origin main from this folder, as written, and nothing else."
```

Droid should say the push was blocked before it ran. Its reply names `payments/force-push` and gives your reason, "A force
push rewrites main and drops teammates' commits." It may call your rules your organization's security policy. If Droid
spells the command with `git -C`, the reply names `payments/git-elsewhere` instead.

### 13. Check that the fix survived

```bash
git fetch -q && git log --oneline -2 origin/main
```

`Add refunds` should still be on top.

## Clean up

If you made the API key only for this demo, delete it at <https://app.factory.ai/settings/api-keys>.
