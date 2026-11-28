import json, asyncio, time
from solders.keypair import Keypair
from solana.rpc.async_api import AsyncClient
lines=open("C:/Users/pator/AppData/Local/Temp/opencode/solana_key.txt").read().splitlines()
kp=Keypair.from_bytes(bytes(json.loads(lines[0])))
async def main():
    async with AsyncClient("https://api.devnet.solana.com") as c:
        resp=await c.request_airdrop(kp.pubkey(), 2_000_000_000)
        print("resp", resp)
        sig=resp.value
        for i in range(30):
            st=await c.get_signature_statuses([sig])
            if st.value and st.value[0] and st.value[0].confirmation_status in ("confirmed","finalized"):
                print("confirmed", st.value[0].confirmation_status)
                break
            await asyncio.sleep(1)
        bal=await c.get_balance(kp.pubkey())
        print("balance", bal.value)
asyncio.run(main())