import io
import json
import unittest
from contextlib import redirect_stdout
from rotation_identity_probe import observe, verify_identity, ORIGIN, LOCAL
from test_verify_live_deployment import FakeOpener, EXPECTED, Response

class IdentityGateTests(unittest.TestCase):
    def test_public_uses_verified_request_shape(self):
        op = FakeOpener()
        self.assertTrue(observe(ORIGIN, EXPECTED, op)["verified"])
        self.assertEqual(op.urls[-1], ORIGIN + "/atlas-build-identity.json?release_probe=" + EXPECTED)

    def test_reject_wrong_sha(self):
        op = FakeOpener(identity=json.dumps({"schema":1,"revision":"b"*40,"generatedAt":"2026-11-30T12:00:00Z"}).encode())
        self.assertFalse(observe(ORIGIN, EXPECTED, op)["verified"])

    def test_local_identity(self):
        class Local:
            def open(self, request, timeout):
                return Response(json.dumps({"schema":1,"revision":EXPECTED}).encode(),"application/json")
        self.assertTrue(observe(LOCAL, EXPECTED, Local())["verified"])

    def test_failure_diagnostic_and_bounded_retry(self):
        calls=[]
        def fake(origin, sha):
            calls.append(sha)
            return {"verified":False,"identity":{"status":403}}
        output=io.StringIO()
        with redirect_stdout(output),self.assertRaises(AssertionError):
            verify_identity(ORIGIN, EXPECTED, attempts=2, observer=fake, sleep=lambda _:None)
        self.assertEqual(len(calls),2)
        self.assertIn('"status": 403',output.getvalue())

    def test_success_stops_retry(self):
        calls=[]
        def fake(origin, sha):
            calls.append(sha)
            return {"verified":True}
        with redirect_stdout(io.StringIO()):
            verify_identity(ORIGIN, EXPECTED, attempts=2, observer=fake, sleep=lambda _:None)
        self.assertEqual(len(calls),1)

if __name__=="__main__":
    unittest.main()
