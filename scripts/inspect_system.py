import solders.system_program as sp
print([x for x in dir(sp) if 'transfer' in x.lower() or 'Transfer' in x])
import inspect
print(inspect.signature(sp.transfer))