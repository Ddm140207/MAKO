from __future__ import annotations
from typing import Any
from app.core.config import get_settings


class SolanaAdapter:
    def __init__(self):
        self.settings = get_settings()

    @property
    def configured_signer(self) -> bool:
        return self.settings.solana_signer_configured

    def status(self) -> dict[str, Any]:
        return {
            "provider": "solana",
            "rpc_url": self.settings.SOLANA_RPC_URL,
            "signer_configured": self.configured_signer,
            "usdc_mint": self.settings.SOLANA_USDC_MINT,
        }

    def _rpc(self):
        from solana.rpc.api import Client
        return Client(self.settings.SOLANA_RPC_URL)

    def get_balance_sol(self, address: str) -> dict[str, Any]:
        try:
            client = self._rpc()
            resp = client.get_balance(address)
            lamports = getattr(resp, "value", 0)
            return {"address": address, "lamports": lamports, "sol": lamports / 1e9, "ok": True}
        except Exception as e:
            return {"address": address, "error": str(e), "ok": False}

    def get_usdc_balance(self, address: str) -> dict[str, Any]:
        # SPL token balance via getTokenAccountsByOwner
        try:
            client = self._rpc()
            from solders.pubkey import Pubkey
            owner = Pubkey.from_string(address)
            mint = Pubkey.from_string(self.settings.SOLANA_USDC_MINT)
            resp = client.get_token_accounts_by_owner(owner, {"mint": mint}, encoding="jsonParsed")
            total = 0.0
            for acc in getattr(resp, "value", []) or []:
                info = acc.account.data.parsed["info"]
                total += float(info["tokenAmount"]["uiAmount"] or 0)
            return {"address": address, "usdc": total, "ok": True}
        except Exception as e:
            return {"address": address, "error": str(e), "ok": False}

    def _keypair(self):
        if not self.configured_signer:
            raise RuntimeError("Solana signer not configured: SOLANA_PRIVATE_KEY missing")
        from solders.keypair import Keypair
        import base58
        secret = self.settings.SOLANA_PRIVATE_KEY.strip()
        try:
            raw = base58.b58decode(secret)
            return Keypair.from_bytes(raw)
        except Exception:
            # maybe JSON array
            import json
            arr = json.loads(secret)
            return Keypair.from_bytes(bytes(arr))

    def verify_transaction(self, signature: str) -> dict[str, Any]:
        try:
            client = self._rpc()
            resp = client.get_transaction(signature, encoding="jsonParsed", max_supported_transaction_version=0)
            value = getattr(resp, "value", None)
            if value is None:
                return {"signature": signature, "confirmed": False, "reason": "not found"}
            err = getattr(value.transaction, "meta", None)
            meta_err = getattr(err, "err", None) if err else None
            return {"signature": signature, "confirmed": meta_err is None, "error": meta_err}
        except Exception as e:
            return {"signature": signature, "confirmed": False, "error": str(e)}

    def get_mint_decimals(self, mint_address: str) -> int:
        try:
            client = self._rpc()
            from solders.pubkey import Pubkey
            mint = Pubkey.from_string(mint_address)
            resp = client.get_account_info(mint, encoding="jsonParsed")
            value = getattr(resp, "value", None)
            if value and getattr(value, "data", None):
                parsed = getattr(value.data, "parsed", None)
                if isinstance(parsed, dict):
                    return int(parsed["info"]["decimals"])
        except Exception:
            pass
        return 6

    def transfer_usdc(self, to_address: str, amount_usdc: float) -> dict[str, Any]:
        if not self.configured_signer:
            return {"configured": False, "error": "SOLANA_PRIVATE_KEY not set"}
        try:
            from solders.pubkey import Pubkey
            from solders.hash import Hash
            from solana.transaction import Transaction
            from spl.token.instructions import transfer_checked, create_idempotent_associated_token_account, get_associated_token_address, TransferCheckedParams
            from spl.token.constants import TOKEN_PROGRAM_ID
            kp = self._keypair()
            client = self._rpc()
            mint = Pubkey.from_string(self.settings.SOLANA_USDC_MINT)
            to_pub = Pubkey.from_string(to_address)
            from_ata = get_associated_token_address(kp.pubkey(), mint)
            to_ata = get_associated_token_address(to_pub, mint)
            decimals = self.get_mint_decimals(self.settings.SOLANA_USDC_MINT)
            amount = int(amount_usdc * (10 ** decimals))
            tx = Transaction()
            tx.add(create_idempotent_associated_token_account(kp.pubkey(), to_pub, mint))
            tx.add(transfer_checked(TransferCheckedParams(
                amount=amount,
                decimals=decimals,
                dest=to_ata,
                mint=mint,
                owner=kp.pubkey(),
                program_id=TOKEN_PROGRAM_ID,
                source=from_ata,
            )))
            recent = client.get_latest_blockhash()
            tx.recent_blockhash = recent.value.blockhash
            tx.fee_payer = kp.pubkey()
            tx.sign(kp)
            sig = client.send_transaction(tx, kp)
            return {"ok": True, "signature": str(sig.value)}
        except Exception as e:
            return {"ok": False, "error": str(e)}

    def transfer_sol(self, to_address: str, amount_sol: float) -> dict[str, Any]:
        if not self.configured_signer:
            return {"configured": False, "error": "SOLANA_PRIVATE_KEY not set"}
        try:
            from solana.transaction import Transaction
            from solana.system_program import TransferParams, transfer
            from solders.pubkey import Pubkey
            from solders.hash import Hash
            kp = self._keypair()
            client = self._rpc()
            to_pub = Pubkey.from_string(to_address)
            tx = Transaction().add(transfer(TransferParams(from_pubkey=kp.pubkey(), to_pubkey=to_pub, lamports=int(amount_sol * 1e9))))
            recent = client.get_latest_blockhash()
            tx.recent_blockhash = recent.value.blockhash
            tx.fee_payer = kp.pubkey()
            tx.sign(kp)
            sig = client.send_transaction(tx, kp)
            return {"ok": True, "signature": str(sig.value)}
        except Exception as e:
            return {"ok": False, "error": str(e)}