import sqlite3, unittest
from ledger import process,SCHEMA,digest
class Pilot(unittest.TestCase):
 def setUp(self):
  self.db=sqlite3.connect(":memory:");self.db.executescript(SCHEMA)
  self.seq=0;self.rev=digest("Verify sample output")
 def event(self,who,t,text,edited=False):
  self.seq+=1;return process(self.db,self.seq,who,t,text,{1,2,3},edited)
 def start(self):
  self.event(1,0,"/request Verify sample output");self.event(2,1,"/claim 1 "+self.rev)
 def test_deadline(self):
  self.start()
  self.assertIn("Refused",self.event(2,601,"/deliver 1 "+self.rev+" ignored"))
 def test_review(self):
  self.start()
  link="https://github.com/sample/test/commit/"+"a"*40
  self.event(2,600,"/deliver 1 "+self.rev+" "+link)
  proof=digest(self.rev+"\n"+link)
  for who in [1,2,4]:
   self.assertIn("Refused",self.event(who,620,"/approve 1 "+proof+" no-conflict Recalculated the two public example outcomes."))
  self.assertIn("recorded",self.event(3,621,"/approve 1 "+proof+" no-conflict Recalculated the two public example outcomes."))
  self.assertIn("Help",self.event(1,622,"/request Verify second sample"))
  self.assertIn("recorded",self.event(2,622,"/request Verify second sample"))
 def test_revision_and_replay(self):
  self.start()
  self.assertIn("ignored",self.event(4,2,"/request Verify edited sample",True))
  self.assertIn("Refused",self.event(5,3,"/claim 1 "+self.rev))
  self.assertEqual(process(self.db,1,1,0,"edited",set()),"Request recorded.")
 def tearDown(self):self.db.close()
