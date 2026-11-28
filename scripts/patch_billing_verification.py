p="C:/Users/pator/Desktop/MAKO/backend/tests/test_billing_verification.py"
s=open(p).read()
s=s.replace("        def verify_transaction(self, sig):\n            return {\"confirmed\": True}",
            "        async def verify_transaction(self, sig):\n            return {\"confirmed\": True}")
s=s.replace("        def verify_transaction(self, sig):\n            return {\"confirmed\": False}",
            "        async def verify_transaction(self, sig):\n            return {\"confirmed\": False}")
open(p,"w").write(s)
print("done")