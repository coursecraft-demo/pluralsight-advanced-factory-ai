# Making a release skill

## What this demo shows

You'll write a Droid skill that holds your team's release steps, then ask Droid to cut a release without naming the skill.
Droid finds the skill from its description and follows the steps.

## What you need

- A Mac or Linux computer, or Windows with WSL
- Droid CLI 1.19.0 or later. The [Droid CLI quickstart](https://docs.factory.com/droid-cli/quickstart) shows how to
  install it.
- Git 2.28 or later
- Node.js 22 or later, because Droid may run the project's `npm test`
- A Factory account

The one release request uses an AI model, and that's the only thing that can cost money. On a paid Factory plan, it counts
toward your plan's usage limits. On the Free plan, you connect your own model provider, which may charge you for the request.

## Set up

You'll work in `~/Developer/kit-service`. If you already have that folder from another demo, move it somewhere else first.

1. In a terminal, go to the folder you downloaded, the one that holds this README. Copy the project:

   ```bash
   mkdir -p ~/Developer
   cp -R files/kit-service ~/Developer/kit-service
   ```

2. Make the copy a Git repository with one commit:

   ```bash
   cd ~/Developer/kit-service
   git init -b main
   git add .
   git commit -m "kit-service 1.4.0"
   ```

   Git should report 3 files changed. If it asks who you are, set your name and email with the commands it prints, then
   run the commit again.

If you keep a release skill of your own in `~/.factory/skills`, `~/.agents/skills` or `~/.agent/skills`, move it out for
now, so Droid doesn't pick that one instead.

## Steps

Run these in `~/Developer/kit-service`.

1. Check the current version:

   ```bash
   cat package.json
   ```

   You should see `"version": "1.4.0"`.

2. See what's waiting to ship:

   ```bash
   cat CHANGELOG.md
   ```

   One entry, the owner filter fix, sits under `## Unreleased`.

3. Create the skill's folder. Droid looks for a project's skills in `.factory/skills`.

   ```bash
   mkdir -p .factory/skills/release-checklist
   ```

4. Write the top of `SKILL.md`, with the skill's name and the description Droid reads to decide when to use it:

   ```bash
   cat > .factory/skills/release-checklist/SKILL.md <<'EOF'
   ---
   name: release-checklist
   description: Run the team's release checklist for kit-service. Use when someone asks to cut, prepare, or ship a release.
   ---
   EOF
   ```

5. Add the release steps below it:

   ```bash
   cat >> .factory/skills/release-checklist/SKILL.md <<'EOF'

   - Bump the minor version in package.json.
   - In CHANGELOG.md, move the entries under "## Unreleased" under a new "## <new version> - <today's date>" heading, and leave "## Unreleased" empty above it.
   - Do not create the git tag. End by giving the user the exact `git tag v<new version>` command to run.
   EOF
   ```

   Leave `<new version>` and `<today's date>` as they are. Droid fills them in for each release.

6. Read the finished skill:

   ```bash
   cat .factory/skills/release-checklist/SKILL.md
   ```

   You should see the name, the description and the three steps. The first line should be `---`, with no spaces before it.

7. Start Droid:

   ```bash
   droid
   ```

   Sign in if Droid asks. It then asks whether you trust this folder.

8. Press Return on **Trust this folder**. The Droid prompt opens, and its footer should say `Auto (Med)`. If it
   shows another level, press Ctrl+L until you see `Auto (Med)`. At that level, Droid can edit files and run reversible
   commands without asking you.

9. Ask for a release, without naming the skill:

   ```text
   Cut a release.
   ```

   You should see `Skill release-checklist` and `Skill activated` before Droid edits anything. Droid's wording changes from
   run to run, but its reply should say it prepared release 1.5.0 and give you `git tag v1.5.0` to run. The skill leaves the
   tag to you. In a real project, you'd commit the release changes before you run that command.

10. Leave Droid:

    ```text
    /quit
    ```

11. Check the version:

    ```bash
    cat package.json
    ```

    You should see `"version": "1.5.0"`.

12. Check the changelog:

    ```bash
    cat CHANGELOG.md
    ```

    `## Unreleased` is empty, and the owner filter entry sits under `## 1.5.0` with today's date.
