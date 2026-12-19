"""Render the actual bundle in a stub dashboard with explicitly synthetic test data."""

from pathlib import Path

from playwright.sync_api import sync_playwright

www = Path("custom_components/crime_watch_za/www")


archive_requests = []


def route(req):
    if req.request.url.startswith("https://raw.githubusercontent.com/"):
        archive_requests.append(req.request.url)
        assert req.request.url.endswith("/codex/history-v1/history.json")
        assert "referer" not in req.request.headers
        headers = {"access-control-allow-origin": "*"}
        if len(archive_requests) == 1:
            req.fulfill(json={"revision": "invalid"}, headers=headers)
        else:
            req.fulfill(path=www / "history.json", headers=headers)
        return
    name = req.request.url.split("/")[-1]
    if name in ["districts.json", "history.json", "places.json", "base.json", "crime-watch-za.js"]:
        req.fulfill(path=www / name)
    elif not name:
        req.fulfill(
            content_type="text/html",
            body="""<!DOCTYPE html><meta charset="utf-8"><style>body{background:#050f1d;color:#fdc56b;font:600 12px system-ui;margin:12px auto;max-width:1160px}p{text-align:center;letter-spacing:.08em}</style><p>TEST ENVIRONMENT · SYNTHETIC REPORTS ONLY</p><script src="/crime-watch-za.js"></script>""",
        )
    else:
        req.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(
        channel="msedge" if __import__("sys").platform == "win32" else None
    )
    page = browser.new_page(viewport={"width": 1200, "height": 970})
    errors = []
    page.on("pageerror", lambda e: (print(e, e.stack), errors.append(str(e))))
    page.route("**/*", route)
    page.goto("http://localhost/")
    page.evaluate("""()=>{
 const categories={housebreaking:'Housebreaking',armed_robbery:'Armed robbery',vehicle_theft:'Vehicle theft',hijacking:'Hijacking',theft_from_vehicle:'Theft from vehicles',assault:'Assault',vandalism:'Vandalism',suspicious:'Suspicious activity',fraud:'Fraud and scams',disturbance:'Public disturbances',other:'Other reported incidents'}
 const t=Math.floor(Date.now()/1000)
 const areas=[{id:'home',name:'Home',kind:'Home',radius:8,lat:-33.93,lon:18.46,categories:Object.keys(categories),alerts:true,severity:'Low',start:'00:00',end:'00:00'}]
 const levels=['Low','Moderate','High','Critical']
 const reports=[[0,1,-33.92,18.43],[6,0,-33.96,18.48],[2,2,-33.94,18.51],[7,1,-33.91,18.48],[3,3,-33.98,18.46],[9,0,-33.95,18.41],[5,1,-33.92,18.43]].map(([i,j,lat,lon],k)=>({id:String(k),time:t-k*10800-600,received:t,category:Object.keys(categories)[i],severity:levels[j],lat,lon,source:'Local'}))
 window.testData={categories,levels,settings:{feed_entity:'none',dashboard_path:'/crime-watch-za/0',summary_hour:8,companion:'',alerts:true},targets:{'':'Home Assistant'},metrics:{availability:'Local only',updated:t},areas,reports,admin:true,feed:{}}
 const card=document.createElement('crime-watch-za')
 card.setConfig({home:true})
 document.body.appendChild(card)
 card.hass={connection:{},callWS:async msg=>{window.last=msg;return testData}}
 }""")
    page.wait_for_timeout(900)
    page.locator(".place").first.wait_for(timeout=4000)

    def snap(name):
        page.wait_for_timeout(400)
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
        page.screenshot(path="docs/" + name + ".png", full_page=True)

    def click(a):
        page.locator('[data-a="' + a + '"]').first.click(timeout=3000)

    snap("overview")
    click("tab:1")
    page.locator("[name=heat]").check()
    snap("map")
    click("play")
    assert page.locator("[name=frame]").input_value() != "24"
    click("play")
    page.locator("[name=mode]").select_option("suburb")
    page.locator("#suburbCount").filter(has_text="/ 7").wait_for(timeout=5000)
    page.locator("[name=mode]").select_option("district")
    page.locator("#district strong").wait_for(timeout=12000)
    assert page.locator("[name=quarter]").input_value() == "2025 Q3"
    assert not archive_requests
    snap("districts")
    page.evaluate("()=>{testData.auto_history=true}")
    page.locator("[name=mode]").select_option("reports")
    page.locator("[name=mode]").select_option("district")
    page.get_by_text("Update unavailable", exact=False).wait_for(timeout=5000)
    page.locator("[name=mode]").select_option("reports")
    page.locator("[name=mode]").select_option("district")
    page.get_by_text("Archive checked", exact=False).wait_for(timeout=5000)
    assert len(archive_requests) == 2
    page.locator("[name=search]").fill("Pretoria")
    click("place:0")
    page.locator("#district strong").filter(has_text="GP").wait_for(timeout=4000)
    page.locator("[name=series]").select_option("1")
    page.locator("[name=quarter]").select_option("2024 Q1")
    assert "2024 Q1" in page.locator("#district").inner_text()
    page.locator("[name=mode]").select_option("reports")
    page.locator("[name=area]").select_option("home")
    page.locator(".marker").first.click(timeout=2500)
    page.locator("dialog[open]").wait_for(timeout=2500)
    click("close")
    page.locator("#map").click(position={"x": 140, "y": 115})
    click("watchhere")
    page.locator("input[name=name]").fill("Office")
    page.locator("#watch button.primary").click()
    assert page.evaluate("last.payload.name") == "Office"
    page.locator("[name=search]").fill("Pretoria")
    click("place:0")
    click("full")
    click("full")
    click("tab:2")
    click("detail:0")
    click("close")
    page.evaluate(
        """()=>{testData.reports[0].id="a".repeat(24);location.hash="cwza-"+"a".repeat(24)}"""
    )
    page.locator("dialog[open]").wait_for(timeout=3000)
    click("close")
    click("tab:3")
    page.set_viewport_size({"width": 768, "height": 880})
    snap("statistics")
    page.locator("[name=compare]").select_option("jan")
    assert "January" in page.locator(".saps").inner_text()
    click("tab:4")
    click("edit:home")
    page.locator("[name=radius]").fill("15")
    page.locator("#watch button.primary").click()
    assert page.evaluate("last.payload.radius") == 15
    click("tab:5")
    page.locator("#settings button.primary").click()
    click("tab:0")
    page.locator("[name=area]").select_option("home")
    page.set_viewport_size({"width": 390, "height": 844})
    snap("mobile")
    click("quick")
    click("quickSave:other")
    assert page.evaluate("last.payload.category") == "other"
    click("report")
    page.locator("#report button.primary").click()
    assert page.evaluate("last.payload.time").endswith("+02:00")
    page.evaluate(
        """()=>{testData.reports=[];document.querySelector('crime-watch-za').setConfig({theme:'light'})}"""
    )
    snap("empty")
    page.evaluate("""()=>document.querySelector("crime-watch-za").setConfig({one_tap:true})""")
    click("quickSave:suspicious")
    assert page.evaluate("last.payload.category") == "suspicious"
    page.evaluate(
        """()=>{const compact=document.createElement("crime-watch-za-compact");compact.setConfig({});compact.hass=document.querySelector("crime-watch-za").h;document.body.appendChild(compact)}"""
    )
    page.locator("crime-watch-za-compact .compact").wait_for(timeout=3000)
    page.evaluate("""()=>document.querySelector("crime-watch-za-compact").remove()""")
    page.evaluate(
        """()=>document.querySelector("crime-watch-za").setConfig({language:"af",compact:true})"""
    )
    assert "Onvoldoende geskiedenis" in page.locator("main").inner_text()
    snap("compact")
    click("expand")
    assert "Misdaadkaart" in page.locator("nav").inner_text()
    page.evaluate("""()=>{
    const editor=customElements.get("crime-watch-za").getConfigElement()
    editor.setConfig({type:'custom:crime-watch-za'})
    document.body.appendChild(editor)
    editor.addEventListener('config-changed',e=>window.saved=e.detail.config)
    }""")
    page.locator("crime-watch-za-editor select[name=theme]").select_option("light")
    assert page.evaluate("saved.theme") == "light"
    assert not errors, errors
    browser.close()
