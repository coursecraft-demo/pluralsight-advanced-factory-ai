# Running a first Mission

## What this demo shows

You'll give Droid a goal for a small ticket service and let it propose a Mission, its mode for connected work that needs a
plan. You'll read the plan, approve it with the build order you want, and watch the first workers build it in Mission
Control, the progress screen.

## What you need

- macOS or Linux, or Windows with WSL
- Droid CLI 1.19.0 or later. The video uses 1.19.0. Factory has since said that Missions is being deprecated and that
  workstreams replace it.
- Node.js 22 or later, which includes npm
- Git 2.28 or later
- A Factory account. On an individual plan, Missions need Extra Usage turned on. Extra Usage is prepaid credit with a $10
  minimum.

The AI models are the only thing that costs money. A Mission runs several agents, so it uses more than a normal session. It
draws on your plan's usage first, then on your Extra Usage credit.

## Set up

Run these commands from the folder you downloaded, the one that holds this README.

1. Copy the project to your home folder. If you already have a `~/ticket-desk` folder, move it somewhere else first.

   ```bash
   cp -R files/ticket-desk ~/ticket-desk
   cd ~/ticket-desk
   ```

2. Make it a Git repository and commit it, so the workers start from a clean copy:

   ```bash
   git init -b main
   git add .
   git commit -m "Initial Ticket Desk service"
   ```

   If Git asks who you are, set your name and email with `git config --global user.name "<your name>"` and
   `git config --global user.email "<your email>"`, then commit again.

3. Give it a remote to push to. This one is a folder on your own computer, so nothing goes to GitHub.

   ```bash
   git init --bare ~/ticket-desk-origin.git
   git remote add origin ~/ticket-desk-origin.git
   git push --set-upstream origin main
   ```

4. Check that the project's tests pass before Droid changes anything:

   ```bash
   npm test
   ```

   You should see `pass 2` and `fail 0`.

5. Optional: to use the same low-cost model as the video, GLM-5.3-Flash, add these settings to
   `~/.factory/settings.json`. If the file already has settings, keep them and add these.

   ```json
   {
     "sessionDefaultSettings": { "model": "glm-5.3-flash" },
     "missionOrchestratorModel": "glm-5.3-flash",
     "missionModelSettings": {
       "workerModel": "glm-5.3-flash",
       "validationWorkerModel": "glm-5.3-flash"
     }
   }
   ```

6. Start Droid in the project:

   ```bash
   droid
   ```

   Sign in if Droid asks, and choose **Trust this folder**. Press Ctrl+L until you see `Auto (Med)`, so Droid can do
   everyday work without stopping for approvals. To turn on Extra Usage, enter `/limits`.

## Steps

Droid writes a new plan on every run, so your feature names and wording will differ from the video.

1. Open the Missions list:

   ```text
   /missions
   ```

   **Begin new mission** is already selected. Press Return.

2. Read the warning, `Repository not agent-ready`. It appears because the project has no agent readiness report. You ran the
   tests yourself during setup, so press Return to continue. You should see an empty box labeled `Mission`.

3. Enter the goal:

   ```text
   Add notifications to Ticket Desk. Create src/notifications.js with an outbox array. When assignTicket assigns a ticket, add a message to the outbox for the new assignee. When setStatus changes a ticket's status, add a message for the person who opened the ticket. Add node:test tests for both. Keep the plan small: two features in one milestone.
   ```

   Droid may ask a question or two first, such as whether to add a message when the status is set to the value it already
   has. Choose the answer marked **Recommended** for each one and submit them. After a few minutes you should see a Mission proposal with three choices below it.

4. Scroll up and read the proposal before you approve it. Check that:

   - **Plan Overview** covers a message for the new assignee, a message for the person who opened the ticket, and tests for
     both, with nothing extra.
   - The testing section runs `npm test`, so the new tests run together with the two you already have.
   - **Mission Readiness** says the existing tests pass.

5. Press End to go back to the choices (Fn+Right Arrow on a Mac laptop). Press Down to select **Proceed with comment**, then
   press Return. A comment box opens.

6. Enter the build order. Status-change messages need the outbox that the assignment work creates, so that work goes first.

   ```text
   Make the first feature create the shared outbox and assignment notifications with tests. Make the second feature add status-change notifications using that outbox with tests. Keep both in one notifications milestone and retain the existing tests.
   ```

   Droid replies to your comment and sets up the Mission. Its `Start Mission Run` line should give the same order.

7. Press Ctrl+T to open Mission Control. If no worker has started yet, you'll see `AWAITING INPUT` and `No Active Feature`.
   You don't need to answer anything. If macOS asks to let your terminal use the microphone, you can choose **Don't Allow**.

8. Press Ctrl+T again to go back to the conversation, and wait for the run card that says `Running`. The first feature is
   active and the second is waiting.

9. Press Ctrl+T once more. Mission Control now shows `RUNNING`, with a worker on the first feature.

10. Wait until the first feature has a check mark in the **Features** list, then press Ctrl+T. The run card shows the first
    feature checked off and the status-change feature active, in the order you approved.

The video stops here, but your Mission keeps going, and the whole run takes about eight minutes in the video's setup. Let it
finish, or press Ctrl+T and then P to pause it.
