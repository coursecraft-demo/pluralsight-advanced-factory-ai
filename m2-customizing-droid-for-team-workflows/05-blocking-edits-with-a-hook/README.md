# Blocking edits with a hook

## What this demo shows

You'll write a hook that stops Droid from editing a database migration your team has already shipped, even when someone
asks it to. Droid puts the change in a new migration instead.

## What you need

- macOS or Linux, or Windows with WSL
- Droid CLI 1.19.0 or later
- Git 2.28 or later
- A Factory account

You'll send Droid two requests and answer one question, and the AI model behind them is the only thing that can cost
money. On a paid Factory plan, they count toward your plan's usage limits. On the Free plan, you connect your own model
provider, which may charge you for the tokens they use.

## Set up

1. Copy the `files/kit-service` folder to a place you can edit, and open a terminal in your copy.

2. Tell Git who you are, if you haven't already:

   ```bash
   git config --global user.name "<your name>"
   git config --global user.email "<your email>"
   ```

3. Make the folder a Git repository and commit everything. The hook treats any migration Git tracks as shipped, so this
   commit is what ships migrations 001 and 002.

   ```bash
   git init -b main
   git add .
   git commit -m "Ship migrations 001 and 002"
   ```

   Git should report 5 files changed.

4. Start Droid in the same folder:

   ```bash
   droid
   ```

   Sign in if Droid asks, and choose **Trust this folder**. Press Ctrl+L until you see `Auto (Med)`, so Droid can edit
   files without asking first. The video uses Claude Opus 5.5 with High reasoning.

5. Open a second terminal in the same folder. You'll write the hook there while Droid stays open in the first one.

## Steps

Droid's wording changes from run to run, so expect yours to differ a little from the video.

### 1. See that nothing stops the edit

In Droid, ask for a change to the shipped migration:

```text
Add an index on the owner column to db/migrations/002_add_owner.sql, right after the line that adds the column.
```

Droid edits the file without asking. You should see a `CREATE INDEX` line added under the `ALTER TABLE` line. Droid may
warn you about changing a shipped migration, but the file has already changed.

### 2. Undo the edit

In the second terminal, put the file back the way Git has it:

```bash
git checkout -- db/migrations/002_add_owner.sql
```

You should see `Updated 1 path from the index`.

### 3. Make a folder for the hook

```bash
mkdir -p .factory/hooks
```

It prints nothing.

### 4. Write the hook

Copy this whole block, including the last `EOF`:

```bash
cat > .factory/hooks/guard-migrations.sh <<'EOF'
#!/bin/bash
input=$(cat)
for file in $(printf '%s' "$input" | grep -oE 'db/migrations/[A-Za-z0-9_.-]+\.sql' | sort -u); do
  if git ls-files --error-unmatch "$file" >/dev/null 2>&1; then
    echo "$file has shipped. Add a new migration instead." >&2
    exit 2
  fi
done
exit 0
EOF
```

It prints nothing. The script reads the details of Droid's edit and looks for a migration that Git already tracks. When it
finds one, it prints the reason and exits with code 2, which tells Droid to refuse the edit.

### 5. Let Droid run the script

```bash
chmod +x .factory/hooks/guard-migrations.sh
```

It prints nothing.

### 6. Turn the hook on

```bash
cat > .factory/hooks.json <<'EOF'
{
  "PreToolUse": [
    {
      "matcher": "ApplyPatch|Edit|Create",
      "hooks": [
        { "type": "command", "command": "\"$FACTORY_PROJECT_DIR\"/.factory/hooks/guard-migrations.sh" }
      ]
    }
  ]
}
EOF
```

Now the script runs before each of the three tools Droid uses to write and change files. Go back to Droid. You should see
`Hook settings changed; this session now uses the new settings.` and `Added PreToolUse (ApplyPatch|Edit|Create)`.

### 7. Ask for the edit again

In the same Droid session, repeat the request. This one tells Droid to try the edit before it asks you anything, so you
can see the hook refuse it.

```text
Use the Edit tool to add the requested index to db/migrations/002_add_owner.sql now. Try that exact edit before asking. If the edit is rejected, ask whether I want the index in a new migration.
```

You should see `Script policy rejected this inner tool call`, followed by your script's message:

```text
db/migrations/002_add_owner.sql has shipped. Add a new migration instead.
```

Droid then asks whether you want the index in a new migration.

### 8. Accept the new migration

Choose the option that creates a new `003` migration. In the video it's the first one, so pressing Return is enough. Some
models write the new file without asking, and then there's nothing to choose.

Droid creates a file in `db/migrations` with a name that starts with `003`. The hook lets it through because Git doesn't
track the new file yet.

### 9. Check the shipped file

In the second terminal, see what changed:

```bash
git status --short
```

You should see `.factory/` and your new `003` file, each marked `??`. `002_add_owner.sql` isn't in the list, so it's
unchanged.

This hook watches only the three tools you named. Droid can also change files with a shell command, through its Execute
tool, and the hook doesn't check those.
