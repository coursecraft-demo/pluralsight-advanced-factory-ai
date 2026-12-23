# See job progress remotely

## What this demo shows

You'll leave a coding job running with Droid on a computer that stays on, then check on it from your laptop. You'll see
that the job is still running, and read the commits it made while you were away.

## What you need

- Two computers that run macOS or Linux: one that stays on, called the desktop here, and your laptop
- Droid CLI 1.19.0 or later on both computers
- Git 2.28 or later on the desktop, with your name and email set, because Droid makes commits
- Node.js 22 or later on the desktop
- A Factory account. If your organization manages it, Remote Control has to be allowed for you.

The reports job uses an AI model, and that's the only thing that can cost money. On a paid Factory plan, it counts toward
your plan's usage limits. On the Free plan, you connect your own model provider, which may charge you for the tokens the
job uses.

## Set up

1. On both computers, start Droid, sign in to the same Factory account, then enter `/quit` to close it:

   ```bash
   droid
   ```

2. On the desktop, turn on its SSH server. The laptop's commands go through Factory's connection and then sign in to the
   desktop over SSH. On a Mac, open **System Settings > General > Sharing** and turn on **Remote Login**. On Linux,
   install and start the OpenSSH server. Then check it:

   ```bash
   nc -z localhost 22 && echo "SSH is on"
   ```

   You should see `SSH is on`.

3. In the desktop's power settings, stop it from going to sleep. The job and the connection both stop if it does.

4. Put this download on the desktop only. The laptop doesn't need a copy. If the desktop already has a
   `~/Developer/ticket-desk` folder from another demo, move it somewhere else first. Then, from the folder that holds
   this README, copy `files/ticket-desk` and commit it:

   ```bash
   mkdir -p ~/Developer/ticket-desk
   cp -R files/ticket-desk/. ~/Developer/ticket-desk/
   cd ~/Developer/ticket-desk
   git init -b main
   git add .
   git commit -m "Ticket Desk: baseline ticket data for reports"
   ```

5. Run the tests:

   ```bash
   npm test
   ```

   You should see one test pass. There's no `src/reports.js` yet. Droid is going to write it.

## Steps

### On the desktop

1. Register the desktop with Remote Control, so your laptop can find it:

   ```bash
   droid computer register ticket-desk-box -y
   ```

   You should see `Registered computer "ticket-desk-box"`.

2. Start the connection, and leave this terminal open:

   ```bash
   droid daemon --remote-control
   ```

   You should see `Daemon is running`. Your prompt doesn't come back while it's connected.

3. Open a second terminal and go to the project:

   ```bash
   cd ~/Developer/ticket-desk
   ```

4. Give Droid the reports job:

   ```bash
   droid exec --auto medium 'Build the Ticket Desk reports module in src/reports.js: countByAssignee, countByTag, oldestOpen, listUnassigned, summarize, groupByStatus, averageAgeDays and topTags. Use the ticket array in src/tickets.js. Add one node:test file per function under test/. Implement one function at a time, run npm test after each, fix failures before continuing, and commit each completed increment.'
   ```

   `--auto medium` lets Droid edit files, run tests and commit without asking you. The terminal stays quiet while it works.
   The job may take only a few minutes, so go straight to your laptop.

### On the laptop

5. List the computers on your Factory account:

   ```bash
   droid computer list
   ```

   You should see `ticket-desk-box` with the status `active`. If your version of Droid prints JSON, add `--human` to get a
   table.

6. Ask the desktop which Droid programs it's running:

   ```bash
   droid computer ssh ticket-desk-box -- "ps -axo pid,command | grep -E 'droid (daemon|exec)' | grep -v grep"
   ```

   After a few connection messages, you should see one line for `droid daemon --remote-control` and one for `droid exec`
   with your reports task. If only the daemon is there, the job has already finished.

7. Read the project's commit history on the desktop:

   ```bash
   droid computer ssh ticket-desk-box -- "cd ~/Developer/ticket-desk && git log --oneline"
   ```

   You should see Droid's commits above `Ticket Desk: baseline ticket data for reports`. Run it again later to see more of
   them. When the job is done, there should be about one commit for each of the eight functions. Droid words its commits
   differently on every run.

## Clean up

1. When the job has finished, go to the desktop's first terminal and press Ctrl+C to stop the connection.

2. Remove the desktop from your Factory account:

   ```bash
   droid computer remove -y
   ```

   You should see `Permanently removed computer "ticket-desk-box"`.

3. If you turned on the SSH server or changed the sleep setting only for this demo, change them back.
