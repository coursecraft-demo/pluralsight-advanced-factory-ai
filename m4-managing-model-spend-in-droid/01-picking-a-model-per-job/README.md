# Picking a model per job

## What this demo shows

You'll give the same three-file rename to a cheap model, GLM-5.3, and an expensive one, Claude Opus 5.5, then compare what
each run cost. That tells you which model to pick for a job like this.

## What you need

- A Mac or Linux computer, or Windows with WSL
- Droid CLI 1.19.0 or later. The [Droid CLI quickstart](https://docs.factory.com/droid-cli/quickstart) shows how to
  install it.
- Git 2.0 or later
- Python 3.9 or later
- [jq](https://jqlang.org/download/) 1.6 or later
- A Factory account on a paid plan, and an API key from <https://app.factory.ai/settings/api-keys>. On the Free plan, you
  bring your own models, so you can't compare the two models at Factory's rates.

You'll run Droid twice, once on each model. Both runs count toward your plan's usage limits, and nothing else here costs
money.

## Set up

You'll work in `~/Developer/credit-budget` and save results in `~/Developer/runs`. If you already have either folder, move
it somewhere else first.

1. In a terminal, go to the folder you downloaded, the one that holds this README. Copy the project, and make an empty
   folder for the results:

   ```bash
   mkdir -p ~/Developer/runs
   cp -R files/credit-budget ~/Developer/credit-budget
   ```

2. Make the copy a Git repository with one commit:

   ```bash
   cd ~/Developer/credit-budget
   git init
   git add .
   git commit -m "credit-budget: total credits from saved Droid results"
   ```

   Git should report 10 files changed. If it asks who you are, set your name and email with the commands it prints, then
   run the commit again.

3. Install pytest in a virtual environment, and run the project's tests:

   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   python -m pip install pytest
   python -m pytest -q
   ```

   You should see `2 passed`.

4. Set your Factory API key:

   ```bash
   export FACTORY_API_KEY="<your key>"
   ```

Stay in this terminal for the steps, so the key and the virtual environment stay active.

## Steps

1. Start Droid:

   ```bash
   droid
   ```

   If Droid asks whether you trust this folder, press Return on **Trust this folder**. The Droid prompt opens, with your
   current model named beside it.

2. Open the model picker. Type this and press Return:

   ```text
   /model
   ```

   Each model has a multiplier, which sets how fast it draws credits. In the video, GLM-5.3 is 0.56x, Opus 5.5
   (Droid's name for Claude Opus 5.5) is 1.6x and Opus 5.5 Fast Mode is 3.2x. If you don't see one of them, type its name to filter the list.

3. Press Escape to close the picker, then press Control-C twice, quickly, to leave Droid. You should be back at your
   terminal's own prompt.

4. Find every use of the function you'll rename:

   ```bash
   git grep -n total_credits
   ```

   You should see six lines, across `credit_budget/cli.py`, `credit_budget/report.py` and `tests/test_report.py`.

5. Ask GLM-5.3 to rename it:

   ```bash
   droid exec -m glm-5.3 --auto medium -o json "Rename the function total_credits in credit_budget/report.py to sum_credits, and update every place that calls it." > ../runs/rename--glm-5.3.json
   ```

   You won't see any output, because the result goes to the file. The run is done when your prompt comes back.

6. Read what GLM-5.3 says it did:

   ```bash
   jq -r .result ../runs/rename--glm-5.3.json
   ```

   The wording changes from run to run, but it should name the three files and say both tests pass.

7. The video leaves this check to you. See whether the edits and the tests back up that summary:

   ```bash
   git --no-pager diff
   python -m pytest -q
   ```

   All six uses should now say `sum_credits`, and you should see `2 passed`.

8. Put the files back, so the next model starts from the same code:

   ```bash
   git checkout -- .
   ```

   Git prints nothing when it works.

9. Give Opus 5.5 the same request:

   ```bash
   droid exec -m claude-opus-5-5 --auto medium -o json "Rename the function total_credits in credit_budget/report.py to sum_credits, and update every place that calls it." > ../runs/rename--claude-opus-5-5.json
   ```

   Again, you won't see any output, and the run is done when your prompt comes back.

10. Read what Opus 5.5 says it did:

    ```bash
    jq -r .result ../runs/rename--claude-opus-5-5.json
    ```

    It should name the same three files and say both tests pass.

11. Check its work the same way:

    ```bash
    git --no-pager diff
    python -m pytest -q
    ```

    You should see the same rename in the same three files, and `2 passed`.

12. Compare what the two runs cost:

    ```bash
    jq -r 'input_filename, "credits \(.usage.factory_credits) | turns \(.num_turns)", "input tokens \(.usage.input_tokens) | output tokens \(.usage.output_tokens)", "cached input \(.usage.cache_read_input_tokens) | cache creation \(.usage.cache_creation_input_tokens)"' ../runs/rename--*.json
    ```

    You should see each result file's name with three lines under it: credits and turns, input and output tokens, and
    cached input and cache creation. In the video, Opus 5.5 used 17,158 credits over 12 turns, and GLM-5.3 used 5,690
    over 6. Your numbers will be different, because they change with every run.

If both models passed your check, pick the one that used fewer credits for jobs like this. Pay more only when the stronger
model beats the cheaper one on your checks.

## Clean up

If you made the API key only for this demo, delete it at <https://app.factory.ai/settings/api-keys>.
