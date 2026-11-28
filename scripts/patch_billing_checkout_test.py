p="C:/Users/pator/Desktop/MAKO/backend/tests/test_billing_payment.py"
s=open(p).read()
s=s.replace('    monkeypatch.setattr(sub_mod, "SolanaAdapter", FakeSol)\n',
            '    monkeypatch.setattr(sub_mod, "SolanaAdapter", FakeSol)\n    monkeypatch.setattr("app.integrations.solana.SolanaAdapter", FakeSol)\n')
open(p,"w").write(s)
print("done")