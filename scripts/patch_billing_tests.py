p="C:/Users/pator/Desktop/MAKO/backend/tests/test_billing_payment.py"
s=open(p).read()
s=s.replace('        def transfer_usdc(self, to, amount):\n            return {"ok": True, "signature": "sig123"}\n        def verify_transaction(self, sig):\n            return {"confirmed": True}',
            '        async def transfer_usdc(self, to, amount):\n            return {"ok": True, "signature": "sig123"}\n        async def verify_transaction(self, sig):\n            return {"confirmed": True}')
s=s.replace('        def transfer_usdc(self, to, amount):\n            return {"ok": True, "signature": "sig123"}\n        def verify_transaction(self, sig):\n            return {"confirmed": False}',
            '        async def transfer_usdc(self, to, amount):\n            return {"ok": True, "signature": "sig123"}\n        async def verify_transaction(self, sig):\n            return {"confirmed": False}')
open(p,"w").write(s)
print("done")