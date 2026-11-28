import inspect
from solders.message import Message
print([m for m in dir(Message) if 'blockhash' in m.lower() or 'new' in m.lower()])
print(inspect.signature(Message.new_with_blockhash))