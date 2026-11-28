import inspect, solders.transaction as t
for m in ["new_with_payer","new_signed_with_payer","sign"]:
    print(m, inspect.signature(getattr(t.Transaction,m)))