import pytest


@pytest.mark.asyncio
async def test_invitation_acceptance(client):
    inv_email = "invitee@mako.ai"
    await client.post("/api/v1/auth/register", json={"email": inv_email, "password": "pass1234", "full_name": "Invitee", "organization_name": "Ignored"})
    owner = await client.post("/api/v1/auth/register", json={"email": "ownerinv@mako.ai", "password": "pass1234", "full_name": "Owner", "organization_name": "Org"})
    oh = {"Authorization": f"Bearer {owner.json()['access_token']}"}
    inv = await client.post("/api/v1/members/invite", headers=oh, json={"email": inv_email, "role": "member"})
    assert inv.status_code == 200
    token = inv.json()["token"]

    # login as invitee
    login = await client.post("/api/v1/auth/login", json={"email": inv_email, "password": "pass1234"})
    ih = {"Authorization": f"Bearer {login.json()['access_token']}"}
    acc = await client.post(f"/api/v1/members/invitations/{token}/accept", headers=ih)
    assert acc.status_code == 200
    assert acc.json()["role"] == "member"

    # role update by owner
    invitee_user_id = None
    members = await client.get("/api/v1/members", headers=oh)
    for m in members.json():
        if m["email"] == inv_email:
            invitee_user_id = m["user_id"]
    assert invitee_user_id is not None
    upd = await client.patch(f"/api/v1/members/{invitee_user_id}/role", headers=oh, json={"role": "viewer"})
    assert upd.status_code == 200
    assert upd.json()["role"] == "viewer"

    # remove member
    rem = await client.delete(f"/api/v1/members/{invitee_user_id}", headers=oh)
    assert rem.status_code == 200