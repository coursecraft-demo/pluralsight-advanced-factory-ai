# Merging parallel features

## What this demo shows

You'll use Droid to build two features in separate sessions, each in its own Git worktree. Then you'll merge both into
`main` and resolve the conflict where they changed the same lines.

## What you need

- macOS or Linux, or Windows with WSL
- Droid CLI 1.19.0 or later
- Git 2.28 or later
- Node.js 22 or later, which includes npm
- tmux 2.1 or later
- A Factory account

Everything except Droid's AI model runs on your own computer for free. On a paid Factory plan, the two requests count
toward your plan's usage limits. On the Free plan, you connect your own model provider, which may charge you for them.

## Set up

You'll work in `~/Developer/ticket-desk`. If you already have that folder from another demo, move it somewhere else first.

1. In a terminal, go to the folder that holds this README and copy the project from `files/ticket-desk`:

   ```bash
   mkdir -p ~/Developer/ticket-desk
   cp -R files/ticket-desk/. ~/Developer/ticket-desk/
   cd ~/Developer/ticket-desk
   ```

2. Tell Git who you are, if you haven't already:

   ```bash
   git config --global user.name "<your name>"
   git config --global user.email "<your email>"
   ```

3. Make the project a Git repository on `main`:

   ```bash
   git init -b main
   git add .
   git commit -m "Ticket list, with tests for the tag and assignee filters"
   ```

   You should see `3 files changed`.

4. If you haven't signed in to Droid on this computer, start it once:

   ```bash
   droid
   ```

   Sign in when it asks, and trust the folder if it asks about that too. Then press Control-C twice to exit.

5. Open tmux with two side-by-side panes in one window and a full-width shell in another:

   ```bash
   tmux -L ticket-desk -f /dev/null new-session -d -s parallel -n features -c ~/Developer/ticket-desk
   tmux -L ticket-desk set -g mouse on
   tmux -L ticket-desk split-window -h -t parallel:features -c ~/Developer/ticket-desk
   tmux -L ticket-desk new-window -d -t parallel -n main -c ~/Developer/ticket-desk
   tmux -L ticket-desk select-pane -t parallel:features.0
   tmux -L ticket-desk attach
   ```

   You should see two panes, with `0:features*` and `1:main` at the bottom. Control-B, then 1, opens the full-width shell.
   Control-B, then 0, brings back the two panes.

## Steps

Droid's wording, and sometimes its code, will differ a little from the video. If it asks to approve an edit or a command,
approve it.

1. In the left pane, check that you're in the original project, on `main`, with nothing to commit:

   ```bash
   pwd
   git status
   ```

   You should see a path ending in `Developer/ticket-desk`, then `On branch main` and `working tree clean`.

2. Start the first session in its own worktree:

   ```bash
   droid -w feat-tags
   ```

   Droid asks whether to trust a folder under `.factory/worktrees` in your home folder. Press Return to trust it.

3. Ask for the tag filter:

   ```text
   Add a tag option to listTickets in src/ticketList.js: when options.tag is set, return only tickets whose tags include it. Change only that file.
   ```

4. Click the right pane while Droid works. Check that it's in the original project too, then start the second session:

   ```bash
   pwd
   droid -w feat-assignee
   ```

   Droid asks about a different worktree folder. Press Return to trust it.

5. Ask for the assignee filter:

   ```text
   Add an assignee option to listTickets in src/ticketList.js: when options.assignee is set, return only tickets assigned to that person. Change only that file.
   ```

6. Press Control-B, then 1, to open the full-width shell. List the worktrees:

   ```bash
   git worktree list
   ```

   You should see three folders: the original on `[main]`, and one each for `[feat-tags]` and `[feat-assignee]`. Each
   feature's path looks like `.factory/worktrees/<folder ID>/ticket-desk`. You'll need both folder IDs in steps 9 and 10.

7. Check that neither session changed the original project:

   ```bash
   git status --short
   ```

   It prints nothing.

8. Press Control-B, then 0, and wait for both sessions to finish. If Droid ran the tests, each session reports that its own
   filter's test passes and the other one fails. That's expected, because each branch has only one of the filters.

   Click the left pane and press Control-C twice to exit Droid. Do the same in the right pane. Both worktrees stay on your
   computer.

9. Press Control-B, then 1. Go to the `feat-tags` worktree and check where you are:

   ```bash
   cd ~/.factory/worktrees/<feat-tags folder ID>/ticket-desk
   git branch --show-current
   ```

   You should see `feat-tags`. Commit the tag filter:

   ```bash
   git commit -am "Add tag filter to listTickets"
   ```

   You should see `1 file changed`.

10. Do the same in the `feat-assignee` worktree:

    ```bash
    cd ~/.factory/worktrees/<feat-assignee folder ID>/ticket-desk
    git branch --show-current
    ```

    You should see `feat-assignee`. Commit the assignee filter:

    ```bash
    git commit -am "Add assignee filter to listTickets"
    ```

11. Go back to the original project and check its branch:

    ```bash
    cd ~/Developer/ticket-desk
    git branch --show-current
    ```

    You should see `main`.

12. Merge the tag filter:

    ```bash
    git merge feat-tags
    ```

    It goes in cleanly, and you should see `Fast-forward`.

13. Merge the assignee filter:

    ```bash
    git merge feat-assignee
    ```

    Git stops with `CONFLICT (content): Merge conflict in src/ticketList.js`.

14. Read both sides of the conflict:

    ```bash
    cat src/ticketList.js
    ```

    The tag filter is under `<<<<<<< HEAD`, and the assignee filter is above `>>>>>>> feat-assignee`.

15. Replace the file with a version that keeps both filters:

    ```bash
    cat > src/ticketList.js <<'JS'
    // Lists the support desk's tickets. Options narrow the list.
    export function listTickets(tickets, options = {}) {
      let result = tickets;
      if (options.tag) {
        result = result.filter((ticket) => ticket.tags?.includes(options.tag));
      }
      if (options.assignee) {
        result = result.filter((ticket) => ticket.assignee === options.assignee);
      }
      return result;
    }
    JS
    ```

    It prints nothing. Read the file again to check that both filters are there and the conflict markers are gone:

    ```bash
    cat src/ticketList.js
    ```

16. Run the tests:

    ```bash
    npm test
    ```

    You should see `pass 3` and `fail 0`.

17. Stage the file and review what you're about to commit:

    ```bash
    git add src/ticketList.js
    git diff --cached -- src/ticketList.js
    ```

    The diff adds the assignee filter and keeps the tag filter. If it opens in a pager, press Q to close it.

18. Commit the merge:

    ```bash
    git commit --no-edit
    ```

    You should see `Merge branch 'feat-assignee'`.

19. Check that nothing is left to commit:

    ```bash
    git status --short
    ```

    It prints nothing, and both filters are on `main`.
