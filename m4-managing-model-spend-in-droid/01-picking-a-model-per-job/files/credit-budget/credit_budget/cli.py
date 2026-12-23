"""credit-budget: print credits per job and per model from saved Droid results."""
import argparse

from credit_budget.report import load_results, total_credits


def main(argv=None):
    parser = argparse.ArgumentParser(prog="credit-budget")
    parser.add_argument("folder")
    parser.add_argument("--by", choices=["job", "model"], default="job")
    args = parser.parse_args(argv)
    results = load_results(args.folder)
    for name, credits in total_credits(results, args.by).items():
        print(f"{name:<24} {credits:>10,}")


if __name__ == "__main__":
    main()
