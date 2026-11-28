import inspect
from solana.rpc.async_api import AsyncClient
print(inspect.signature(AsyncClient.send_transaction))