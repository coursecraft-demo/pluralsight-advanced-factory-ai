# Building two Droid jobs and pausing one

## What this demo shows

You'll build a job that Droid runs every minute on your computer, and a second job in Factory's cloud that starts when an
alert reaches it. Then you'll check what the scheduled job reported and pause it once its reports stop telling you
anything new.

## What you need

- A Mac or Linux computer, with a zsh or bash terminal
- Droid CLI 1.19.0 or later. The [Droid CLI quickstart](https://docs.factory.com/droid-cli/quickstart) shows how to
  install it.
- Git 2.30 or later
- curl 7.0 or later
- Node.js 22 or later, only if you want to run the project's own scripts. The steps below don't run them.
- A Factory account on a paid plan, with Environments turned on. Factory's free plan can't run a job on an Environment.
  Each run of either job uses some of your plan's allowance for the model, and the alert job also uses cloud computer
  time. See [Factory's pricing](https://factory.com/pricing) for the current plans.

The scheduled job runs every minute until you pause it, so do the steps in one sitting and don't skip the cleanup.

## Set up

1. In a terminal, go to the folder you downloaded, the one that holds this README. Copy the project to your home folder:

   ```bash
   cp -R files/nightly-housekeeping ~/nightly-housekeeping
   ```

2. Make the copy a Git repository with one commit:

   ```bash
   cd ~/nightly-housekeeping
   git init -b main
   git add .
   git commit -m "nightly-housekeeping 1.4.0"
   ```

3. Sign in to Factory. Start Droid, sign in through your browser if it asks, then type `/quit` to leave:

   ```bash
   droid
   ```

4. Make the Environment the alert job runs on. Open
   [Environments in the Factory web app's settings](https://app.factory.ai/settings/environments), which the menu may
   call **Cloud Environments**, and click **New environment**. If Factory shows **Check prerequisites**, click **Manual
   setup**. If it shows a gallery, choose **Create your own**.
5. Name it `droid-environment`, keep **Only me**, and leave the provider and source as they are. The alert job needs no
   repository and no setup script, so click **Create** and wait until the Environment says **Ready**.
6. Check that Droid can see it:

   ```bash
   droid computer list
   ```

   You should see `droid-environment` in the list, with the status `ready`.

## Steps

Droid words its answers a little differently each time, so yours won't match these results word for word.

1. In `~/nightly-housekeeping`, ask Droid to create the scheduled job:

   ```bash
   droid exec --auto medium 'Create a local automation named docs-check that runs every minute. Its prompt: check that every npm command the README in this repository tells people to run exists in package.json, report any that are missing, and change no files.'
   ```

   Droid says `docs-check` is active and runs every minute.

2. Open a second terminal and start Droid's background service. The job runs only while this service or the Factory
   desktop app is running:

   ```bash
   droid daemon
   ```

   You should see `Daemon is running`. Leave this terminal open.

3. Go back to the first terminal and ask Droid to create the alert job:

   ```bash
   droid exec --auto medium 'Create a cloud automation named service-alerts on the Factory Environment droid-environment, triggered by a webhook. Its prompt: summarize the alert you receive, list what the on-call engineer should check first, and change nothing. Save the receiver URL and secret to ~/service-alerts.env as ALERT_URL and ALERT_SECRET.'
   ```

   Droid says it created `service-alerts` and saved the address and secret to `~/service-alerts.env`. Anyone who has both
   can start this job, so don't share them.

4. Send the job a test alert, the way a monitoring tool would:

   ```bash
   source ~/service-alerts.env && curl -X POST "$ALERT_URL" -H 'Content-Type: application/json' -H "X-Webhook-Secret: $ALERT_SECRET" -d '{"service":"orders","check":"nightly-health","status":"failing"}'
   ```

   You should see `{"received":true}`.

5. Ask Droid what happened to that alert:

   ```bash
   droid exec 'Show the details of my cloud automation service-alerts.'
   ```

   The details list one recent delivery as dispatched. That means the alert arrived and Factory sent it on to a run. It
   doesn't tell you the run finished.

6. Wait until the background service has been running for about three minutes, so the scheduled job has a few runs to
   show. Then find those runs:

   ```bash
   droid search 'check that every npm command the README'
   ```

   You should see sessions titled `[Automation] docs-check`.

7. Compare the two newest reports:

   ```bash
   for f in $(ls -t ~/.factory/automations/docs-check/reports/*.md | head -2); do echo "$f"; grep -i 'npm run report' "$f" | head -1; done
   ```

   You should see two report names, each followed by a line that marks `npm run report` as missing. The README still tells
   people to run it, but `package.json` has no `report` script. The job only reports, so it finds the same thing every
   minute.

8. Pause the scheduled job:

   ```bash
   droid exec --auto medium 'Pause the local automation docs-check, then list my local automations.'
   ```

   The list shows `docs-check` as paused. The alert job isn't affected.

9. Leave the background service running, wait about two and a half minutes, and check that the reports stopped:

   ```bash
   date; ls -lt ~/.factory/automations/docs-check/reports
   ```

   The newest report should be from around the time you paused the job. A run that had already started can finish up to a
   minute later, and nothing comes after that.

## Clean up

1. In the second terminal, press **Ctrl+C** to stop the background service.
2. Delete both jobs and the file that holds the alert job's address and secret:

   ```bash
   droid exec --auto high 'Delete the cloud automation service-alerts and the local automation docs-check, and delete ~/service-alerts.env. Verify both automations and the env file are absent.'
   ```

   Droid says all three are gone. Deleting `service-alerts` also turns off the address you sent the alert to.

3. If you made `droid-environment` only for this demo, open the same
   [Environments page](https://app.factory.ai/settings/environments) and delete it.
