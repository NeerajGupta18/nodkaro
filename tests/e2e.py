"""Browser walk-through: sign up, price a change, get a client's approval.
Run against a running app:  BASE_URL=http://localhost:3000 python3 tests/e2e.py
Needs: pip install playwright (uses an installed Google Chrome)."""
import os, re, time
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("BASE_URL", "http://localhost:3000")
SHOTS = os.environ.get("SHOTS")

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1100, "height": 800})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def shot(target, name):
        if SHOTS:
            target.screenshot(path=f"{SHOTS}/{name}.png", full_page=True)

    page.goto(BASE); shot(page, "home")
    expect(page.get_by_role("img", name="QR code to download the Android app")).to_be_visible()
    apk = page.request.get(f"{BASE}/get-app/android", max_redirects=0)
    assert apk.status == 307 and apk.headers["location"].endswith("/releases/latest/download/nodkaro.apk"), apk.headers
    page.goto(f"{BASE}/login")
    page.get_by_role("button", name="New here? Create an account").click()
    page.get_by_label("Business name").fill("Asha Interiors")
    page.get_by_label("Email").fill(f"demo{int(time.time())}@example.test")
    page.get_by_label("Password").fill("demo-pass-1234")
    page.get_by_role("button", name="Create account").click()
    page.wait_for_url("**/dashboard")

    page.get_by_role("link", name="Rate list").click()
    page.get_by_label("Item").fill("Power point with wiring")
    page.get_by_label("Unit").fill("nos")
    page.get_by_label("Rate in rupees").fill("850")
    page.get_by_role("button", name="Add", exact=True).click()
    expect(page.get_by_text("Power point with wiring")).to_be_visible()

    page.get_by_role("link", name="Projects").click()
    page.get_by_role("button", name="New project").click()
    page.get_by_label("Project name").fill("Flat 402 interior")
    page.get_by_label("Client name").fill("Mr. Rao")
    page.get_by_label("Agreed contract amount").fill("500000")
    page.get_by_role("button", name="Create project").click()
    page.get_by_role("link", name=re.compile("Flat 402")).click()
    page.wait_for_url("**/projects/*")
    project_url = page.url
    page.get_by_role("link", name="New change").click()
    page.get_by_label("Title").fill("Two more power points")
    page.get_by_label("Add from rate list").select_option(index=1)
    page.get_by_label("Quantity").fill("2")
    page.get_by_role("button", name="Save draft").click()
    page.get_by_role("button", name="Create approval link").click()
    link = page.get_by_label("Approval link").input_value()
    shot(page, "change")

    client = browser.new_context(viewport={"width": 390, "height": 844}).new_page()
    client.on("pageerror", lambda e: errors.append(str(e)))
    client.goto(link)
    client.get_by_label("Your name").fill("Mr. Rao")
    shot(client, "approval-mobile")
    client.get_by_role("button", name="Approve").click()
    expect(client.get_by_text("Approved by Mr. Rao")).to_be_visible()

    page.goto(project_url)
    expect(page.get_by_text("₹5,01,700.00")).to_be_visible()
    shot(page, "project")
    # MCP: a read-only key sees this business's data; no key sees nothing.
    page.get_by_role("link", name="Settings").click()
    page.get_by_label("Key name").fill("test")
    page.get_by_role("button", name="Create key").click()
    key = page.locator("code").inner_text()
    call = {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "list_projects", "arguments": {}}}
    headers = {"accept": "application/json, text/event-stream", "content-type": "application/json"}
    ok = page.request.post(f"{BASE}/api/mcp", data=call, headers={**headers, "authorization": f"Bearer {key}"})
    assert ok.status == 200 and "Flat 402 interior" in ok.text(), ok.text()
    denied = page.request.post(f"{BASE}/api/mcp", data=call, headers=headers)
    assert denied.status == 401

    # Privacy controls: export works, and deleting the account removes access.
    with page.expect_download() as download:
        page.get_by_role("button", name="Download my data").click()
    with open(download.value.path()) as f:
        exported = f.read()
    assert "Flat 402 interior" in exported and "tokenHash" not in exported and "password" not in exported
    page.on("dialog", lambda d: d.accept())
    page.get_by_label("Password to delete account").fill("demo-pass-1234")
    page.get_by_role("button", name="Delete account").click()
    page.wait_for_url(f"{BASE}/")
    assert page.request.post(f"{BASE}/api/mcp", data=call, headers={**headers, "authorization": f"Bearer {key}"}).status == 401

    # A new account can start from sample data.
    page.goto(f"{BASE}/login")
    page.get_by_role("button", name="New here? Create an account").click()
    page.get_by_label("Business name").fill("Sample Interiors")
    page.get_by_label("Email").fill(f"sample{int(time.time())}@example.test")
    page.get_by_label("Password").fill("demo-pass-1234")
    page.get_by_role("button", name="Create account").click()
    page.get_by_role("button", name="try it with sample data").click()
    expect(page.get_by_text("Sample: 2BHK interior")).to_be_visible()
    shot(page, "dashboard")

    assert not errors, errors
    browser.close()
    print("E2E PASSED")
