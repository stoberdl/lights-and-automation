"""The DM to-do rules, on a throwaway list. Run: python tests/todochat_test.py"""
import datetime, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import tasks, todochat as c

class T(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory(); self.addCleanup(d.cleanup)
        tasks.LOCAL = Path(d.name) / "t.json"; tasks.mode = lambda: "local"
        for x in ("Winter gloves", "Face mask", "Winter clothes for work"): c.add(x)
    def titles(self): return [t["title"] for t in tasks.get()["tasks"]]
    def test_show(self):
        for s in ("todos", "todo", "Todo list?", "what's on my to-do list", "show me my todos", "my list", "to do list"):
            r = c.read(s); self.assertIn("1. Winter gloves", r["text"], s); self.assertEqual(len(r["menu"]), 3)
        self.assertEqual(len(self.titles()), 3)
    def test_add(self):
        c.read("todo milk, eggs"); c.read("add bread to my todos"); c.read("Put soap on my to-do list."); c.read("Add tape to todos and glue")
        self.assertEqual(self.titles()[3:], ["Milk", "Eggs", "Bread", "Soap", "Tape", "Glue"])
    def test_undo_add(self):
        r = c.read("todo milk, eggs"); c.act(r["ticket"], "undo"); self.assertEqual(len(self.titles()), 3)
        with self.assertRaises(ValueError): c.act(r["ticket"], "undo")
    def test_done(self):
        r = c.read("todo done gloves"); self.assertEqual(self.titles(), ["Face mask", "Winter clothes for work"])
        c.act(r["ticket"], "undo"); self.assertEqual(len(self.titles()), 3)
        c.read("todo done 1 and 2"); self.assertEqual(self.titles(), ["Winter clothes for work"])
        c.read("remove winter clothes from my todos"); self.assertEqual(self.titles(), [])
    def test_unclear_changes_nothing(self):
        r = c.read("todo done winter"); self.assertEqual(len(r["menu"]), 2)
        n = c.read("todo finish taxes"); self.assertIn("Nothing", n["text"]); c.read("todo done 9"); c.read("do you like todo apps")
        self.assertEqual(len(self.titles()), 3)
        c.act(n["ticket"], "add"); self.assertEqual(self.titles()[-1], "Finish taxes")
    def test_menu(self):
        r = c.read("todos"); c.act(r["ticket"], "done", r["menu"][1][0]); self.assertNotIn("Face mask", self.titles())
    def test_change(self):
        r = c.read("todo change 2 to ski mask"); self.assertIn("ski mask", self.titles()); self.assertNotIn("Face mask", self.titles())
        c.act(r["ticket"], "undo"); self.assertIn("Face mask", self.titles()); self.assertNotIn("ski mask", self.titles())
    def test_dates(self):
        d = datetime.date(2026, 12, 29)                       # a Tuesday
        for s, w in {"Dentist jan 7": "2027-01-07", "Dentist on January 7th": "2027-01-07", "Dentist 12/31": "2026-12-31", "Dentist tomorrow": "2026-12-30",
                     "Dentist by friday": "2027-01-01", "Dentist tuesday": "2027-01-05", "Dentist today": "2026-12-29"}.items():
            self.assertEqual(c.due_of(s, d), ("Dentist", w), s)
        for s in ("Watch Black Friday ads", "Feb 31 thing", "Pay may 45", "tomorrow"): self.assertEqual(c.due_of(s, d), (s, None))
    def ai(self, text, **got):
        c.ask = lambda t, items, exe: got
        return c.read(text, "claude")
    def test_ai_changes(self):
        r = self.ai("got the gloves, need milk", done=[1, 99, "x"], add=[{"title": "Milk", "due": "2027-01-07"}, {"title": ""}, {"title": "Eggs", "due": "soon"}], change=[{"n": 2, "title": "Ski mask"}])
        self.assertEqual(self.titles(), ["Winter clothes for work", "Ski mask", "Milk", "Eggs"]); self.assertEqual(r["buttons"][0][0], "undo")
        self.ai("no undo that", undo=True); self.assertEqual(sorted(self.titles()), ["Face mask", "Winter clothes for work", "Winter gloves"])
    def test_links(self):
        r = self.ai("save this", add=[{"title": "GTA [mod]", "link": "https://x.com/a_b/status/1?s=(4)"}, {"title": "Bad", "link": "javascript:x"}])
        self.assertIn("[GTA \\[mod\\]](<https://x.com/a_b/status/1?s=%284%29>)", r["text"]); self.assertIn("\n- Bad", r["text"])
        self.ai("rename", change=[{"n": 4, "title": "Mod"}]); self.assertIn("[Mod](<https://x.com/", c.read("todos")["text"])
        c.read("todo look at https://a.com/x_y"); self.assertIn("[Look at](<https://a.com/x_y>)", c.read("todos")["text"])
        self.assertEqual(c.show_title({"title": "See https://a.com/x_y now_"}), "See <https://a.com/x_y> now\\_")
        for i in range(30): tasks.add("Post %d" % i, None, "https://x.com/" + "y" * 120)
        t = c.show("Head " * 40)["text"]; self.assertLess(len(t), 1900); self.assertEqual(t.count("](<"), t.count(">)"))
    def test_groups(self):
        r = self.ai("sort into categories", groups=[{"name": "Clothes", "items": [1, 3, 99]}, {"name": "", "items": [2]}, {"name": "Twice", "items": [1]}])
        self.assertEqual(r["text"], "**Clothes**\n1\\. Winter gloves\n3\\. Winter clothes for work\n\n**Other**\n2\\. Face mask")
        self.assertNotIn("**", c.read("todos", "claude")["text"])       # plain list again, no AI
        r = self.ai("got the gloves, group the rest", done=[1], groups=[{"name": "Clothes", "items": [1, 3]}, {"name": "Health", "items": [2]}])
        self.assertTrue(r["text"].endswith("**Clothes**\n2\\. Winter clothes for work\n\n**Health**\n1\\. Face mask"), r["text"])
    def test_ai_only_talks(self):
        r = self.ai("which winter thing?", say="Gloves or clothes?"); self.assertEqual(r["text"], "Gloves or clothes?")
        self.assertEqual([b[0] for b in r["buttons"]], ["show"]); self.assertEqual(len(self.titles()), 3)
        self.assertIn("1. Winter gloves", self.ai("read it to me", show=True)["text"])
    def test_ai_down(self):
        def boom(*a): raise RuntimeError
        c.ask = boom; c.read("todo milk", "claude"); self.assertIn("Milk", self.titles())
        with self.assertRaises(ValueError): c.read("got the gloves", "claude")
        self.assertEqual(len(self.titles()), 4)
    def test_limits(self):
        for i in range(40): tasks.add("x" * 90 + str(i)); 
        r = c.read("todos"); self.assertLessEqual(len(r["text"]), 1900); self.assertEqual(len(r["menu"]), 25); self.assertIn("more", r["text"])
unittest.main()
