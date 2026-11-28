import inspect, solders.transaction as t
print([x for x in dir(t) if 'Transaction' in x])
for x in [x for x in dir(t) if 'Transaction' in x]:
    try:
        print(x, inspect.signature(getattr(t,x)))
    except Exception as e:
        print(x, e)