# Connecting a team tracker

## What this demo shows

You'll connect Droid to a team's issue tracker with a file the whole team can share, while each person's token stays on
their own computer. Then you'll check what the connection can change, and approve one change yourself.

## What you need

- macOS or Linux, or Windows with WSL
- Droid CLI 1.19.0 or later
- Node.js 22 or later
- Git 2.28 or later
- A Factory account

You don't need a tracker account. The project includes a small stand-in tracker that runs on your own computer.

The two requests you send Droid use an AI model, and that's the only thing that can cost money. On a paid Factory plan,
they count toward your plan's usage limits. On the Free plan, you connect your own model provider, which may charge you for
the tokens they use.

## Set up

You'll work in `~/Developer/kit-service`. If you already have that folder from another demo, move it somewhere else first.

1. In a terminal, go to the folder that holds this README and copy the project from `files/kit-service`:

   ```bash
   mkdir -p ~/Developer/kit-service
   cp -R files/kit-service/. ~/Developer/kit-service/
   cd ~/Developer/kit-service
   ```

2. Make the project a Git repository:

   ```bash
   git init -b main
   git add .
   git commit -m "kit-service baseline"
   ```

   Git should report 4 files changed.

## Steps

Run these in the same terminal, in `~/Developer/kit-service`. Droid's wording will differ a little from run to run.

1. Create the file that tells Droid how to start the tracker's server:

   ```bash
   mkdir -p .factory && cat > .factory/mcp.json <<'EOF'
   {
     "mcpServers": {
       "tracker": {
         "type": "stdio",
         "command": "node",
         "args": ["tools/tracker-mcp.cjs"],
         "env": { "TRACKER_TOKEN": "${TRACKER_TOKEN}" }
       }
     }
   }
   EOF
   ```

   It prints nothing. On a real team, you'd commit and push this file so everyone gets the connection.

2. Get ready to enter your token without showing it:

   ```bash
   read -rs TRACKER_TOKEN && export TRACKER_TOKEN
   ```

   The cursor waits on an empty line.

3. Enter the token and press Return. The stand-in tracker accepts any value, so you can use this one:

   ```text
   globo-tracker-dev-4417
   ```

   Nothing appears as you type or paste, and then the prompt comes back.

4. Check what a teammate would get:

   ```bash
   cat .factory/mcp.json
   ```

   You should see `${TRACKER_TOKEN}`, the variable's name, and not the token you entered.

5. Read the script that the file will run on your computer:

   ```bash
   cat tools/tracker-mcp.cjs
   ```

   It reads `TRACKER_TOKEN` and gives Droid two tools, `list_open_tickets` and `close_ticket`.

6. Start Droid from this same terminal, so the tracker gets your token:

   ```bash
   droid
   ```

   Sign in if Droid asks. You should see **Trust this folder?** and a warning that the folder's hooks and MCP servers can
   run commands on your machine.

7. You've read what it will run, so choose **Trust this folder** and press Return. The top of the screen should show
   `MCPs (1)`, or a higher number if you've already connected other servers. If the line above the
   prompt box doesn't say `Auto (Med)`, press Ctrl+L until it does. At a higher level, Droid may close a ticket without
   asking you.

8. Open the list of connections:

   ```text
   /mcp
   ```

   Under **MCP Servers**, you should see `tracker [Project]` and `connected`. Project means the connection comes from this
   repository.

9. Press the Down arrow until `tracker [Project]` is selected, then press Return. You should see `Status: connected`,
   `Type: STDIO` and `Tools: 2/2 enabled`.

10. Press Return on **View Tools**. You should see `list_open_tickets`, which only reads the tracker, and `close_ticket`,
    which changes it.

11. Press the Down arrow to select `close_ticket`, then press Return. Its description is `Close a ticket in the tracker.`,
    and it needs an `id`.

12. Press Escape until you're back at the empty prompt box, then ask Droid for the open tickets:

    ```text
    Which tickets are still open?
    ```

    Droid runs `list_open_tickets` and lists two tickets: GLOBO-101, Fix login timeout, and GLOBO-102, Add export button.

13. Ask it to close one:

    ```text
    Close the export button ticket.
    ```

    Droid stops at **Tool to approve**, marked high impact, before it runs `close_ticket`.

14. Choose **Yes, allow** and press Return. That approves this one call. The option below it would allow every high-impact
    command.

    You should see `Closed GLOBO-102.`, and Droid tells you the ticket is closed.

The stand-in tracker keeps its tickets in memory, so both are open again the next time you start Droid.
