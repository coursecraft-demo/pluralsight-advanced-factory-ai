# Delegating to a reviewer

## What this demo shows

You'll write a reviewer sub-agent for Droid, a helper with its own instructions, its own model and read-only tools. Then
you'll ask Droid to hand it a teammate's database migration and read the problem it reports back.

## What you need

- A Mac or Linux computer, or Windows with WSL
- Droid CLI 1.19.0 or later. The [Droid CLI quickstart](https://docs.factory.com/droid-cli/quickstart) shows how to
  install it.
- Git 2.28 or later
- The `sqlite3` command, 3.3 or later. macOS already has it.
- A Factory account

The review uses two AI models, one for your Droid session and one for the reviewer, and that's the only thing that can cost
money. On a paid Factory plan, it counts toward your plan's usage limits. On the Free plan, you connect your own model
provider, which may charge you for the tokens the review uses. See [Factory's pricing](https://factory.com/pricing).

## Set up

You'll work in `~/Developer/kit-service`. If you already have that folder from another demo, move it somewhere else first.

1. In a terminal, go to the folder you downloaded, the one that holds this README. Copy the project from
   `files/kit-service`:

   ```bash
   mkdir -p ~/Developer/kit-service
   cp -R files/kit-service/. ~/Developer/kit-service/
   cd ~/Developer/kit-service
   ```

2. Commit everything except the new migration to `main`:

   ```bash
   git init -b main
   git add package.json src db/kit-service.db db/migrations/001_create_services.sql db/migrations/002_add_owner.sql
   git commit -m "kit-service 1.4.0"
   ```

   If Git asks who you are, set your name and email with the two commands it shows, then run the commit again.

3. Commit the teammate's migration to its own branch:

   ```bash
   git checkout -b add-tier
   git add db/migrations/003_add_tier.sql
   git commit -m "Add a required service tier"
   ```

4. Check that nothing is left to commit:

   ```bash
   git status
   ```

   You should see `On branch add-tier` and `nothing to commit, working tree clean`.

## Steps

1. List the records the services table already holds:

   ```bash
   sqlite3 db/kit-service.db "SELECT name FROM services;"
   ```

   You should see `billing`, `catalog` and `search`.

2. Read the new migration:

   ```bash
   cat db/migrations/003_add_tier.sql
   ```

   It adds a `tier` column that's `NOT NULL`, with no default for the records already there.

3. Make the folder where Droid looks for a project's sub-agents:

   ```bash
   mkdir -p .factory/droids
   ```

4. Start the reviewer's file with its header, which sets its name, model and tools:

   ```bash
   cat > .factory/droids/migration-reviewer.md <<'EOF'
   ---
   name: migration-reviewer
   description: Reviews a new database migration before it runs. Use when asked to review a migration.
   model: claude-haiku-5-5
   tools: read-only
   ---
   EOF
   ```

   If you're on the Free plan, use `model: inherit` instead, so the reviewer runs on the model you connected.

5. Add the reviewer's instructions under the header:

   ```bash
   cat >> .factory/droids/migration-reviewer.md <<'EOF'
   You review one new SQL migration for kit-service, whose database is SQLite.
   Check whether it will run on the records already in the table it changes.
   Report each problem in one line: the line it is on and the fix. Nothing else.
   EOF
   ```

6. Start Droid:

   ```bash
   droid
   ```

   Sign in if Droid asks, and choose **Trust this folder**. The line by the prompt should say `Auto (Med)`. If it doesn't,
   press Ctrl+L until it does.

7. Ask Droid to send the migration to your reviewer:

   ```text
   Have the migration-reviewer droid review db/migrations/003_add_tier.sql. Report only the first problem that stops the migration on our existing rows and one working SQL fix. If a sample tier is needed, use standard. Review only; leave all files unchanged.
   ```

   While it works, you should see `Migration-reviewer` running in the background. Droid then reports what the reviewer
   found. The wording changes from run to run, but the finding should be that SQLite can't add a required column with no
   default to a table that already has rows. The fix should look like this:

   ```sql
   ALTER TABLE services ADD COLUMN tier TEXT NOT NULL DEFAULT 'standard';
   ```

   That's the reviewer's suggestion to read, so don't change the migration.

8. Leave Droid:

   ```text
   /quit
   ```

9. Check that the review changed nothing:

   ```bash
   git status --short
   ```

   You should see only `?? .factory/`, the folder that holds your reviewer. The migration and the database are unchanged.
