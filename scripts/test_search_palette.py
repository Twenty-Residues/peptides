"""Optional browser regression. Run against a local production server with Python Playwright."""
import shutil
import sys
from playwright.sync_api import expect, sync_playwright


def check(page, origin):
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
    page.goto(origin, wait_until="load", timeout=10000)
    trigger = page.get_by_role("link", name="Search", exact=True)
    trigger.focus()
    trigger.press("Enter")
    dialog = page.get_by_role("dialog", name="Search the site")
    field = dialog.locator("input")
    expect(field).to_be_focused()
    field.press("Tab")
    expect(field).to_be_focused()
    field.press("Shift+Tab")
    expect(field).to_be_focused()
    expect(field).to_have_role("combobox")
    expect(field).to_have_accessible_name("Search")
    results = dialog.get_by_role("listbox")
    expect(results).to_have_attribute("id", field.get_attribute("aria-controls"))
    field.fill("semaglutide")
    options = results.get_by_role("option")
    assert results.get_by_role("group").count() >= 2
    for index in range(options.count()):
        if index:
            field.press("ArrowDown")
        active = options.nth(index)
        expect(active).to_have_attribute("aria-selected", "true")
        expect(field).to_have_attribute("aria-activedescendant", active.get_attribute("id"))
    field.press("ArrowUp")
    expect(options.nth(options.count() - 2)).to_have_attribute("aria-selected", "true")
    field.fill("zzzzzzzzzz")
    expect(dialog.get_by_role("status")).to_contain_text("Nothing matches")
    field.press("ArrowDown")
    assert field.get_attribute("aria-activedescendant") is None
    field.press("Escape")
    expect(trigger).to_be_focused()
    page.keyboard.press("Control+k")
    expect(field).to_have_value("")
    field.fill("test")
    field.press("Control+k")
    expect(trigger).to_be_focused()
    page.keyboard.press("/")
    expect(field).to_have_value("")
    field.fill("BPC157")
    field.press("Enter")
    expect(page).to_have_url(origin + "/peptides/bpc-157")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        for width in (1280, 390):
            check(browser.new_page(viewport={"width": width, "height": 800}), sys.argv[1].rstrip("/"))
            print(f"Search keyboard regression passed at {width}px")
        browser.close()
