import unittest

from credit_budget.report import format_report, total_by_user


class ReportTest(unittest.TestCase):
    def test_total_by_user_adds_each_persons_rows(self):
        rows = [
            {"user": "priya", "credits": 1200},
            {"user": "marcus", "credits": 800},
            {"user": "priya", "credits": 300},
        ]
        self.assertEqual(total_by_user(rows), {"priya": 1500, "marcus": 800})

    def test_format_report_lists_people_alphabetically(self):
        report = format_report({"priya": 1500, "marcus": 800})
        self.assertEqual(report, "marcus: 800 credits\npriya: 1,500 credits")


if __name__ == "__main__":
    unittest.main()
