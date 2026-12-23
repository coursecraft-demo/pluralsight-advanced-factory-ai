# Unblocking a Mission

## What this demo shows

You'll give a running Mission a new requirement that's missing one decision, and see it stop to ask you. Then you'll make
the decision, watch the work start again, and check that the result follows your rule.

## What you need

- A Mac or Linux computer, with a zsh or bash terminal
- Droid CLI 1.19.0 or later. The [Droid CLI quickstart](https://docs.factory.com/droid-cli/quickstart) shows how to
  install it. Factory is replacing Missions with a feature called workstreams, so a later version may not have the
  `/missions` command this demo uses.
- Node.js 22 or later
- Git 2.28 or later, with your name and email already set
- A Factory account on a paid plan. The free plan doesn't include Factory's own models, and this demo uses one of them. A
  Mission runs several agents, so it uses more of your plan than a normal session. On an individual plan, you also have
  to turn on Extra Usage in **Settings > Usage**, because Missions need it. That's prepaid credit with a $10 minimum, and
  it stays on until you turn it off. See [Factory's individual plans](https://docs.factory.com/pricing/individuals).

## Set up

The demo starts with a Mission already running, so you'll start one here. Read the steps below before you do, because you
send the new requirement while the Mission is still checking its work.

1. In a terminal, go to the folder you downloaded, the one that holds this README. Copy the project to your home folder:

   ```bash
   cp -R files/ticket-desk ~/ticket-desk
   cd ~/ticket-desk
   ```

2. Set the Mission to use GLM-5.3-Flash, a low-cost model, in this project only:

   ```bash
   mkdir -p .factory
   cat > .factory/settings.json <<'JSON'
   {
     "missionOrchestratorModel": "glm-5.3-flash",
     "missionModelSettings": {
       "workerModel": "glm-5.3-flash",
       "validationWorkerModel": "glm-5.3-flash"
     }
   }
   JSON
   ```

3. Make the copy a Git repository with one commit, then run its tests:

   ```bash
   git init -b main
   git add .
   git commit -m "Initial Ticket Desk service"
   npm test
   ```

   You should see `pass 2` and `fail 0`.

4. Start Droid. Sign in through your browser if it asks, and choose **Trust this folder**:

   ```bash
   droid
   ```

   If the line above the message box doesn't start with `Auto (Med)`, press **Ctrl+L** until it does. Droid can then
   edit files and make local commits without asking you each time.

5. Open the Missions menu:

   ```text
   /missions
   ```

   Press **Enter** on **Begin new mission**. If Droid warns that the repository isn't agent-ready, press **Enter** again to
   go ahead. You should see `Entered Mission mode`, and GLM-5.3-Flash named for the orchestrator, worker and validator.

6. Send the Mission its goal:

   ```text
   Add notifications to Ticket Desk. Create src/notifications.js with an outbox array. When assignTicket assigns a ticket, add a message to the outbox for the new assignee. When setStatus changes a ticket's status, add a message for the person who opened the ticket. Add node:test tests for both. Keep the plan small: two features in one milestone. Emit notifications only when the assignee or status actually changes, not on no-op repeats. Use the shared exported in-memory outbox array with message objects containing to, ticketId and text. No external notification service is needed.
   ```

   If Droid asks when to add a notification, choose the answer that adds one only on an actual change. Answer
   anything else from the goal you sent, and don't name anyone to leave out yet.

7. When the plan appears, choose **Proceed with the proposal** and press **Enter**. Wait for `Start Mission Run`, then
   press **Ctrl+T** to open Mission Control, the Mission's progress screen.

8. Wait until both notification features have a check mark and **Active Feature** starts with `scrutiny-validator`. That's
   the worker checking the code and tests. Go straight on to the steps.

## Steps

Droid words its answers and names its features differently each time, so yours won't match the video exactly.

1. Press **Ctrl+T** to switch from Mission Control to the orchestrator, the agent that manages the Mission. You should see
   its chat, with a message box labeled **Mission**.

2. Send the support lead's request, which doesn't say who the exception is for:

   ```text
   Our support lead wants an exception to assignment notifications, but has not decided which recipient should be exempt. Ask the owner who should be exempt and wait for the answer before implementing that exception. Add a regression test for the agreed rule.
   ```

   The orchestrator asks who should be exempt and waits for you. It lists a few choices, and the last line is **Or type
   your own answer...**. If the first checks finish before you send this, send it anyway. The Mission adds the exception as
   follow-up work.

3. Press the **Down** arrow until the bottom of the screen says **Enter Submit answer**. You're now on the line for your
   own answer.

4. Type your decision and press **Enter**:

   ```text
   Exempt the ticket's opener: when a ticket is assigned to the person who opened it, add no assignment message. Everyone else still gets notified.
   ```

   The orchestrator repeats your rule and adds a new feature for it, with a regression test. Then you should see
   `Start Mission Run` again.

5. As soon as you see it, press **Ctrl+T** to open Mission Control. It should say **RUNNING**, with the new feature in the
   list. The Mission may finish an earlier check first, and then a worker starts on your feature.

6. Press **Ctrl+T** to go back to the orchestrator, and wait for it to report that the Mission is complete. This can take
   several minutes. Check that its report says all of this:

   - Assigning a ticket to the person who opened it changes the assignee and adds no message.
   - Assigning a ticket to anyone else still adds a message.
   - Changing a ticket's status still adds a message for the person who opened it.
   - All the tests pass, including the new ones for your rule and the two that came with the project.

   If something is missing or doesn't match your rule, tell the orchestrator in the same message box.
