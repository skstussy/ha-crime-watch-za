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
            body="""<!DOCTYPE html><meta charset="utf-8"><style>body{background:#050f1d;color:#fdc56b;font:600 12px system-ui;margin:12px auto;max-width:1160px}p{text-align:center;letter-spacing:.08em}</style><p>DEMO · SIMULATED LOCATIONS AND REPORTS</p><script src="/crime-watch-za.js"></script>""",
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
 const areas=[{id:'home',name:'Home',kind:'Home',radius:8,lat:-25.75,lon:28.21,categories:Object.keys(categories),alerts:true,severity:'Low',start:'00:00',end:'00:00'}]
 const levels=['Low','Moderate','High','Critical']
 const reports=[[0,1,-25.74,28.18],[6,0,-25.78,28.23],[2,2,-25.76,28.26],[7,1,-25.73,28.23],[3,3,-25.80,28.21],[9,0,-25.77,28.16],[5,1,-25.74,28.18]].map(([i,j,lat,lon],k)=>({id:String(k),time:t-k*10800-600,received:t,category:Object.keys(categories)[i],severity:levels[j],lat,lon,source:'Local'}))
 window.testData={categories,levels,settings:{feed_entity:'none',dashboard_path:'/crime-watch-za/0',summary_hour:8,companion:'',alerts:true},targets:{'':'Home Assistant'},metrics:{availability:'Local only',updated:t},areas,reports,admin:true,feed:{}}
 testData.overview_health={status:"Off",total:0,active:0,stale:0,recent:0}
 testData.insights={gps:true,profiles:[{profile:"Away",radius:5}],decisions:[{kind:"murder",time:t,reason:"Duplicate story",count:2}]}
 testData.summary=[1,7].map(days=>({days,total:7,previous:3,overnight:2,priority:2,leading:"Housebreaking"}))
 // HA's ha-card projects its children after the initial map setup.
 customElements.define('ha-card', class extends HTMLElement {
   connectedCallback() {
     const root=this.attachShadow({mode:'open'})
     queueMicrotask(()=>root.append(document.createElement('slot')))
   }
 })
 const card=document.createElement('crime-watch-za')
 card.setConfig({home:true})
 document.body.appendChild(card)
 card.hass={connection:{},callWS:async msg=>{window.last=msg;
 if(msg.op==="simulate")return {matched:true,outside:true,duplicate:true};
 if(msg.op==="test_notification")return {delivery:"companion"};
 if(msg.op==="monitoring"){
    if(msg.payload.clear) delete testData.monitoring;
    else testData.monitoring={...msg.payload,name:"Sandton",province:"Gauteng",lat:-26.104,lon:28.054};
 }
 return testData}}
 }""")
    page.wait_for_timeout(900)

    def check_map():
        page.wait_for_function(
            """() => {
              const map=document.querySelector('crime-watch-za').shadowRoot.querySelector('#map')
              return map?.clientHeight > 200 && map.clientHeight === map.parentElement.clientHeight
                && [...map.querySelectorAll("canvas")].some(c=>c.width>0 && c.height>0)
            }""",
            timeout=3500,
        )

    check_map()
    page.locator(".place").first.wait_for(timeout=4000)

    def snap(name):
        page.wait_for_timeout(400)
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
        # Only allow screenshots from the isolated stub with fictional devices and locations.
        assert page.url.startswith("http://localhost/") and page.evaluate("""()=>{
          const c=document.querySelector("crime-watch-za");
          return c.data===testData && testData.areas[0].lat===-25.75 &&
            Object.keys(c.h.states||{}).every(id=>id.startsWith("device_tracker.test")||id==="device_tracker.router")
        }""")
        page.screenshot(path="docs/" + name + ".png", full_page=True, animations="disabled")

    def click(a):
        page.locator('[data-a="' + a + '"]').first.click(timeout=3000)

    assert page.locator(".signal-panel").count() == 1
    assert "Home briefing" in page.locator(".home-brief").inner_text()
    assert page.locator(".radar-spot").count() == 1
    snap("overview")
    assert page.locator(".skyline svg").count() == 1
    page.locator(".recent .report").first.hover()
    assert page.locator("#map .linked-pin").count() == 1
    page.locator(".recent .report").nth(1).focus()
    assert page.locator("#map .linked-pin").count() == 1
    page.locator(".recent .report").nth(1).blur()
    page.emulate_media(reduced_motion="reduce")
    assert page.locator(".watch-ring").evaluate("el=>getComputedStyle(el).animationName") == "none"
    page.emulate_media(reduced_motion="no-preference")
    page.mouse.move(0, 0)
    assert not page.locator("#map .linked-pin").count()
    assert page.get_by_role("combobox", name="Watch", exact=True).count() == 1
    assert page.get_by_role("combobox", name="Period", exact=True).count() == 1
    page.set_viewport_size({"width": 390, "height": 844})
    check_map()
    assert page.locator("#map").bounding_box()["y"] < 620
    for width in (320, 390, 768, 1050):
        page.set_viewport_size({"width": width, "height": 844})
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
        assert page.locator("nav button").evaluate_all(
            "els=>els.every(el=>el.clientHeight>=42 && el.scrollWidth<=el.clientWidth)"
        )
    page.set_viewport_size({"width": 1200, "height": 900})
    card = page.locator("crime-watch-za")
    card.evaluate("""el=>{
      el.style.setProperty('--primary-color','#cc1155')
      el.style.setProperty('--ha-card-background','#ffffff')
      el.style.setProperty('--ha-card-border-radius','23px')
      el.hass={...el.h,themes:{darkMode:false}}
    }""")
    assert (
        page.locator("ha-card.auto.light").evaluate("el=>getComputedStyle(el).borderRadius")
        == "23px"
    )
    assert (
        page.locator("ha-card.auto.light").evaluate("el=>getComputedStyle(el).backgroundColor")
        == "rgb(255, 255, 255)"
    )
    assert (
        page.locator("header .primary").evaluate("el=>getComputedStyle(el).backgroundColor")
        == "rgb(204, 17, 85)"
    )
    snap("native")
    card.evaluate("el=>el.setConfig({theme:'contrast',home:true})")
    assert card.locator("ha-card.contrast").count()
    # Check key text pairs in the high contrast preset using rendered CSS.
    ratios = card.evaluate("""el=>{
      const pick=s=>el.shadowRoot.querySelector(s)
      const luma=rgb=>rgb.match(/[0-9.]+/g).slice(0,3).reduce((sum,n,i)=>{
        const v=Number(n)/255
        return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
      },0)
      const contrast=(text,panel)=>{
        const a=luma(getComputedStyle(pick(text)).color)
        const b=luma(getComputedStyle(pick(panel)).backgroundColor)
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
      }
      return [contrast('h2','ha-card'),contrast('.notice','ha-card'),
        contrast('.report small','.recent'),contrast('.link','.mapbox'),
        contrast('.primary','.primary'),contrast('.metrics b','.metrics section')]
    }""")
    assert min(ratios) >= 7, ratios
    card.evaluate("el=>el.setConfig({theme:'auto',home:true})")
    card.evaluate("""el=>{el.removeAttribute("style");el.hass={...el.h,themes:{darkMode:true}}}""")
    assert not page.locator("ha-card.light").count()
    assert page.locator(".filters").is_hidden()
    filters = page.locator('[data-a="filters"]')
    filters.focus()
    page.keyboard.press("Enter")
    assert filters.get_attribute("aria-expanded") == "true"
    assert filters.evaluate("el=>el.matches(':focus')")
    page.locator("[name=level]").select_option("High")
    assert page.locator(".metrics b").first.inner_text() == "1"
    click("filters")
    assert "High" in page.locator(".active-filters").inner_text()
    click("resetFilters")
    assert filters.evaluate("el=>el.matches(':focus')")
    assert page.locator(".metrics b").first.inner_text() == "7"
    click("nearShortcut")
    assert page.locator("[name=area]").input_value() == "nearby"
    click("nearShortcut")
    assert page.locator("[name=area]").input_value() == "home"
    click("filters")
    # Simulate an HA dashboard rendering the card before revealing the view.
    card = page.locator("crime-watch-za")
    card.evaluate("el => el.style.display = 'none'")
    page.locator('nav [data-a="tab:1"]').evaluate("el => el.click()")
    assert not page.locator("#map canvas").count()
    card.evaluate("el => el.style.removeProperty('display')")
    check_map()
    click("tab:0")
    check_map()
    # Simulate the Companion App via HA state changes without real devices.
    area = page.locator("[name=area]")
    area.select_option("nearby")
    assert "No GPS tracker available" in page.locator(".nearby").inner_text()
    assert not page.locator("#map").count()
    area.select_option("home")
    page.evaluate("""()=>{
      const card=document.querySelector("crime-watch-za")
      window.setPhone=(change={})=>{
        const phone={state:"not_home",last_updated:new Date().toISOString(),
          attributes:{source_type:"gps",friendly_name:"Test phone",
          latitude:-25.74,longitude:28.18,gps_accuracy:10,...change.attrs},...change}
        card.hass={...card.h,states:{"device_tracker.test":phone,
          "device_tracker.test_2":{...phone,state:"unavailable"},
          "device_tracker.test2":{...phone,last_updated:"2000-01-01T00:00:00Z"},
          "device_tracker.router":{attributes:{source_type:"router"}}}}
      }
      window.calls=[]
      const original=card.h.callWS
      card.h.callWS=async msg=>{calls.push(msg);return original(msg)}
      setPhone()
    }""")
    area.select_option("nearby")
    tracker = page.locator("[name=tracker]")
    assert tracker.input_value() == ""
    labels = tracker.locator("option").all_text_contents()
    assert len(labels) == len(set(labels)) == 4
    assert labels[1].startswith("test · Test phone · ±10 m") and labels[1].endswith("SAST")
    assert labels[2] == "test_2 · Test phone · Unavailable"
    assert labels[3] == "test2 · Test phone · Stale update"
    identity = page.locator(".tracker-id")
    assert identity.count() == 0
    tracker.select_option("device_tracker.test2")
    assert identity.inner_text() == "device_tracker.test2"
    assert "30 minutes" in page.locator(".nearby [role=status]").inner_text()
    assert not page.locator("#map").count()
    tracker.select_option("device_tracker.test_2")
    assert identity.inner_text() == "device_tracker.test_2"
    assert "GPS unavailable" in page.locator(".nearby [role=status]").inner_text()
    tracker.select_option("device_tracker.test")
    assert identity.inner_text() == "device_tracker.test"
    page.evaluate("""()=>{
        const card=document.querySelector('crime-watch-za')
        card.hass={...card.h,states:{"device_tracker.test2":card.h.states["device_tracker.test2"]}}
    }""")
    assert tracker.input_value() == "device_tracker.test"
    assert "Unavailable" in tracker.locator("option:checked").inner_text()
    assert not page.locator("#map").count()
    page.evaluate("setPhone({attrs:{friendly_name:'<img src=x>',gps_accuracy:0}})")
    assert "Accuracy unknown" in tracker.locator("option:checked").inner_text()
    assert "<img src=x>" in tracker.locator("option:checked").inner_text()
    assert not page.locator(".nearby img").count()
    page.evaluate("setPhone()")
    radius = page.locator("[name=nearRadius]")
    assert radius.input_value() == "5"
    radius.select_option("1")
    check_map()
    assert page.locator(".phone").count() == 1
    assert page.locator(".gps-precision").count() == 1
    page.locator("[name=accuracyRing]").uncheck()
    assert not page.locator(".gps-precision").count()
    page.locator("[name=accuracyRing]").check()
    assert page.locator("[name=follow]").is_checked()
    assert page.locator(".report").count() == 2

    def check_phone_centre():
        check_map()
        page.wait_for_function(
            """()=>{
              const root=document.querySelector("crime-watch-za").shadowRoot
              const m=root.querySelector("#map").getBoundingClientRect()
              const p=root.querySelector(".phone")?.getBoundingClientRect()
              return p && Math.abs(m.x+m.width/2-p.x-p.width/2)<2
                && Math.abs(m.y+m.height/2-p.y-p.height/2)<2
            }""",
            timeout=4500,
        )

    check_phone_centre()
    assert "0.0 km" in page.locator(".report").first.inner_text()
    assert "Nearest to phone" in page.locator(".metrics").inner_text()
    click("historyHere")
    page.locator("#district > strong").wait_for(timeout=10000)
    assert page.locator(".trend i").count() == 8 and tracker.input_value() == "device_tracker.test"
    assert page.locator("[name=series]").input_value() == "21"
    page.locator("[name=mode]").select_option("reports")
    click("tab:0")
    check_phone_centre()
    assert not page.locator("[data-a=quick],[data-a=report]").count()
    click("tab:2")
    assert "Incidents · 2" in page.locator("main").inner_text()
    click("detail:0")
    assert "from phone" in page.locator("dialog").inner_text()
    click("close")
    radius.select_option("100")
    assert page.locator(".report").count() == 7
    page.locator("[name=cat]").select_option("housebreaking")
    assert page.locator(".report").count() == 1
    page.locator("[name=cat]").select_option("all")
    radius.select_option("1")
    page.evaluate("setPhone({attrs:{latitude:-25.76,longitude:28.26}})")
    assert page.locator(".report").count() == 1
    assert "Vehicle theft" in page.locator(".report").inner_text()
    click("tab:1")
    assert not page.locator("[name=streets]").count()
    check_phone_centre()
    scale = page.locator(".leaflet-control-scale")
    small_scale = scale.inner_text()
    radius.select_option("100")
    check_phone_centre()
    assert scale.inner_text() != small_scale
    radius.select_option("1")
    check_phone_centre()
    page.locator("#map").click(position={"x": 130, "y": 110})
    assert not page.locator("dialog[open]").count()
    for change, reason in [
        ({"state": "unavailable"}, "GPS unavailable"),
        ({"last_updated": "2000-01-01T00:00:00Z"}, "30 minutes"),
        ({"attrs": {"gps_accuracy": 1001}}, "insufficient"),
        ({"attrs": {"latitude": 0}}, "Outside"),
        ({"attrs": {"longitude": None}}, "GPS unavailable"),
    ]:
        page.evaluate("change=>setPhone(change)", change)
        assert reason in page.locator(".nearby").inner_text()
        assert not page.locator("#map").count()
    page.evaluate("setPhone({last_updated:new Date(Date.now()-1798500).toISOString()})")
    page.get_by_text("older than 30 minutes", exact=False).wait_for(timeout=4200)
    assert not page.locator("#map").count()
    page.evaluate("setPhone({attrs:{latitude:-25.745,longitude:28.184}})")
    check_map()
    assert page.locator(".phone").count() == 1
    page.set_viewport_size({"width": 390, "height": 844})
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    click("tab:0")
    check_phone_centre()
    snap("nearby")
    assert page.evaluate("calls.every(c=>c.op==='get' && !('lat' in c.payload))")
    click("detail:0")
    click("show:0")
    assert area.input_value() == "nearby"
    assert radius.input_value() == "1"
    click("tab:0")
    area.select_option("home")
    assert not page.locator(".phone").count()
    area.select_option("nearby")
    assert tracker.input_value() == ""
    tracker.select_option("device_tracker.test")
    page.evaluate("""()=>{
      const card=document.querySelector("crime-watch-za")
      card.remove()
      document.body.appendChild(card)
    }""")
    assert area.input_value() == "home"
    assert not page.locator(".phone").count()
    assert not area.locator("option[value=monitoring]").count()
    click("tab:4")
    click("configureCentre")
    search = page.locator("#findCentre")
    search.fill("Pretoria")
    choice = page.locator("#monitoring select")
    choice.locator("option").filter(has_text="Pretoria, Gauteng").wait_for(state="attached")
    assert "Pretoria, Eastern Cape" in choice.inner_text()
    assert page.locator("#monitoring button.primary").is_disabled()
    search.fill("Sandton")
    choice.select_option(label="Sandton, Gauteng")
    page.locator("#monitoring [name=radius]").fill("101")
    assert not page.locator("#monitoring").evaluate("f=>f.checkValidity()")
    page.locator("#monitoring [name=radius]").fill("5")
    page.locator("#monitoring button.primary").click()
    assert area.input_value() == "monitoring" and page.evaluate("last.payload") == {
        "place": "Sandton, Gauteng",
        "radius": 5,
    }
    check_map()
    assert not page.locator("[data-a=quick]").count()
    assert "Enable national news" in page.locator(".area-check").inner_text()
    assert not page.locator(".area-check a").count()
    click("tab:1")
    check_map()
    assert page.locator(".centre").count() == 1
    assert not page.locator("[name=streets],[name=home]").count()
    click("tab:0")
    click("configureCentre")
    assert choice.input_value() == "Sandton, Gauteng"
    page.locator("#monitoring [name=radius]").fill("10")
    page.locator("#monitoring button.primary").click()
    assert "10 km" in page.locator(".area-check").inner_text()
    assert page.evaluate("testData.areas[0].radius") == 8
    page.evaluate("""()=>{
      window.previous=testData.reports;testData.metrics.availability="Available"
      const t=Math.floor(Date.now()/900000)*900
      testData.settings.network_url="https://example.org/v1/reports.json"
      testData.online={"Community network":{count:1,status:"Available",latest:t,checked:t,next:t+300,skipped:0,provinces:{"Gauteng":{count:1,latest:t}}}}
      testData.reports=[{id:"moderated",origin:"Resident",province:"Gauteng",source:"Community network",severity:"Moderate",category:"housebreaking",lat:-26.10,lon:28.05,uncertainty_m:2000,time:t,received:t,approx_time:true}]
    }""")
    click("tab:2")
    assert page.locator(".coverage a").get_attribute("href") == "https://example.org/"
    assert page.locator(".report").count() == 1
    click("detail:moderated")
    assert "Moderated" in page.locator("dialog").inner_text()
    click("close")
    click("tab:0")
    assert "Nearest to centre" in page.locator(".metrics").inner_text()
    snap("network")
    page.evaluate(
        """()=>{testData.reports=previous;testData.online={};testData.settings.network_url=""}"""
    )
    area.select_option("home")
    page.evaluate("""()=> {
        const t=Math.floor(Date.now()/1000)
        const meta={checked:t,status:"Available",next:t+3600}
        testData.overview_health={status:"Limited",total:1,active:1,stale:0,recent:1}
        testData.briefing={feeds:{TimesLIVE:meta,"alerts.live":meta},regions:["Limpopo","Gauteng"],groups:[
          {topic:"Housebreaking",area:"Gauteng",place:"Sandton",residential:true,count:2,latest:t,sources:["TimesLIVE"]},
          {topic:"Shooting",area:"Limpopo",count:1,latest:t,sources:["alerts.live"]}]}
        testData.signals=[{time:t,source:"frigate",kind:"vehicle"}]
        testData.wolf={...meta,place:"Sandton, Gauteng",cells:{"88bcc350a9fffff":{value:0.42,computed:t},"8928308280fffff":{value:0.35,computed:t}}}
        document.querySelector("crime-watch-za").render()
    }""")
    digest = page.locator(".briefing")
    assert "Data: alerts.live" in digest.inner_text() and "Housebreaking" in digest.inner_text()
    assert "frigate" in page.locator("main").inner_text()
    page.locator("[name=newsArea]").select_option("Limpopo")
    assert "Housebreaking ×" not in digest.inner_text() and "Shooting × 1" in digest.inner_text()
    page.locator("[name=newsArea]").select_option("all")
    page.locator("[name=newsTopic]").select_option("Housebreaking")
    assert "Housebreaking × 2" in digest.inner_text() and "Shooting ×" not in digest.inner_text()
    page.locator("[name=newsTopic]").select_option("all")
    area.select_option("monitoring")
    assert "2 · Possible residential" in page.locator(".benchmark").inner_text()
    page.locator(".health summary").click()
    snap("briefing")
    click("newsMap")
    check_map()
    page.locator("#mappedNews").filter(has_text="1 / 1").wait_for(timeout=5000)
    assert not page.locator(".marker").count()
    snap("mentions")
    page.locator("[name=mode]").select_option("reports")
    click("tab:0")
    page.evaluate("""()=> {
        const b=testData.briefing
        b.scan={page:3,status:"Scanning"}
        b.review={entries:50,area_items:2,institution:1,archives:7,completed:3}
        const hit={area:"Gauteng",place:"Sandton",published:Math.floor(Date.now()/1000)-86400,residential:true,centre:{lat:-26.104,lon:28.054},sources:["Accidents.co.za Crime"]}
        b.robberies=[{...hit,topic:"Robbery"},{...hit,place:"Out of range",centre:{lat:-30,lon:30},topic:"Armed robbery"}]
        b.breakins=[{...hit,reported_day:new Date(Date.now()-86400000).toISOString().slice(0,10)},{...hit,place:"Hurlingham",centre:{lat:-26.1077,lon:28.0344},residential:false},
            {...hit,place:"Other locality",centre:null,residential:false}]
        b.groups=[]
        setPhone({attrs:{latitude:-26.104,longitude:28.054}})
        document.querySelector("crime-watch-za").render()
    }""")
    assert page.locator(".news-summary > .mention-action b").all_inner_texts() == ["2", "1"]
    assert page.locator(".news-summary .mention-action svg").count() == 8
    assert page.locator(".news-recap .news-story").count() == 3
    assert "Publication time" in page.locator(".news-recap").inner_text()
    assert page.locator(".news-story").first.get_attribute("data-a") == "bulletinMap"
    assert not page.locator("ha-card.enter").count()
    serious = page.locator("#seriousTopics")
    assert serious.locator("b").all_inner_texts() == ["0"] * 6
    assert area.locator("option:checked").inner_text().startswith("10 km · Sandton")
    page.set_viewport_size({"width": 390, "height": 844})
    assert page.locator(".news-summary").evaluate("el=>el.scrollWidth<=el.clientWidth")
    assert page.locator("#map").evaluate("el=>el.getBoundingClientRect().top + scrollY < 730")
    assert serious.is_hidden()
    click("toggleSerious")
    assert serious.is_visible()
    click("toggleSerious")
    page.set_viewport_size({"width": 1200, "height": 900})
    assert serious.is_visible()
    panel = page.locator(".benchmark")
    assert "1 · Break-in mentions" in panel.inner_text()
    assert "1 · Possible residential" in panel.inner_text()
    contributions = panel.locator(".contributors")
    contributions.locator("summary").click()
    assert "Break-ins · 2 · Robberies · 1" in contributions.inner_text()
    contributions.locator("summary").click()
    separate = panel.locator(".local-robberies")
    assert "Separate robbery mentions · 1" in separate.inner_text()
    separate.locator("summary").click()
    assert (
        "Sandton · Robbery" in separate.inner_text() and "Out of range" not in separate.inner_text()
    )
    separate.locator("summary").click()
    dates = panel.locator(".local-dates")
    assert "1 in 7 days · 1 in 30 days" in dates.inner_text()
    dates.locator("summary").click()
    assert "1 without a date" in dates.inner_text() and "Sandton" in dates.inner_text()
    assert "Hurlingham" not in dates.inner_text()
    dates.locator("summary").click()
    panel.locator(".archive-info summary").click()
    assert "Reported date" in panel.inner_text() and "3 pages" in panel.inner_text()
    assert "50 qualifying entries" in panel.inner_text() and "3/7" in panel.inner_text()
    assert "1 with a reported date" in panel.inner_text()
    assert "college, school" in panel.inner_text()
    assert "Other places within 10 km · 1 mention" in panel.inner_text()
    assert "Other locality" not in panel.inner_text()
    page.evaluate("""()=>{
        const b=testData.briefing;
        b.breakins.push({...b.breakins[0],area:"Limpopo",centre:null});
        document.querySelector("crime-watch-za").render()
    }""")
    assert "1 · Break-in mentions" in panel.inner_text()
    page.evaluate("""()=>{
        testData.briefing.breakins.pop()
        document.querySelector("crime-watch-za").render()
    }""")
    assert "Sandton, Gauteng" in panel.inner_text()
    panel.locator("summary").filter(has_text="Other places within").click()
    assert "Occurrence date unknown" in panel.inner_text()
    snap("breakins")
    page.locator('.news-summary [data-a="bulletinMap"]').click()
    assert page.locator("[name=newsScope]").input_value() == "breakins"
    page.locator("[name=newsScope]").select_option("dated")
    page.locator("#mappedNews").filter(has_text="1 / 1").wait_for(timeout=5000)
    check_map()
    assert not page.locator(".marker").count()
    snap("bulletin-map")
    page.locator("[name=newsScope]").select_option("residential")
    page.locator("#mappedNews").filter(has_text="1 / 1").wait_for(timeout=5000)
    page.locator("[name=mode]").select_option("reports")
    click("tab:0")
    page.evaluate(
        "()=>{testData.briefing.eligible=1;document.querySelector('crime-watch-za').render()}"
    )
    click("refresh")
    assert page.evaluate("last.op") == "refresh"
    click("tab:2")
    page.get_by_text("Reports and news timeline").click()
    assert "RSS · Latest publication" in page.locator("main").inner_text()
    click("tab:0")
    page.set_viewport_size({"width": 390, "height": 850})
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    area.select_option("nearby")
    assert not page.locator(".bulletins").count()
    tracker.select_option("device_tracker.test")
    check_phone_centre()
    # Exercise grouped publications, not fabricated incidents, with a simulated phone.
    page.evaluate("""()=>{
        const b=testData.briefing, hit=b.breakins[0], latest=hit.published
        const row={...hit,latest,count:1}
        b.groups=[
          {...row,topic:"Murder",count:3},
          {...row,topic:"Kidnapping"},
          {...row,topic:"Shooting"},
          {...row,topic:"Hijacking",centre:b.breakins[1].centre,place:"Hurlingham"},
          {...row,topic:"Home robbery",count:7},
          {...row,topic:"Murder",place:null,centre:null},
          {...row,topic:"Murder",sources:["alerts.live"]},
          {...row,topic:"Murder",latest:latest-32*86400},
          {...row,topic:"Kidnapping",centre:{lat:-30,lon:30},place:"Other locality"}
        ]
        b.robberies.push({...hit,topic:"Home robbery"},{...hit,topic:"Armed robbery"})
        document.querySelector("crime-watch-za").render()
    }""")
    assert serious.is_visible()
    assert serious.locator("b").all_inner_texts() == ["3", "1", "1", "1", "1", "1"]
    assert page.locator(".news-summary > .mention-action b").all_inner_texts() == ["2", "3"]
    for width in (320, 390, 768, 1200, 1440):
        page.set_viewport_size({"width": width, "height": 850})
        assert serious.evaluate("el=>el.scrollWidth<=el.clientWidth")
        assert serious.locator("button").evaluate_all(
            "es=>es.every(e=>e.scrollWidth<=e.clientWidth && e.offsetHeight>=44)"
        )
    snap("serious-crime")
    page.evaluate("""()=>{
        const b=testData.briefing,t=Math.floor(Date.now()/1000)
        b.serious=[{...b.breakins[0],topic:"Shooting",found:t}]
        b.quality=[{name:"Demo Bulletin",local30:2,local90:4,classified:5,items:10,matches:5,located:4,checked:t,latest:t,published:t-3600,next:t+1800,follow:1,failures:0,duplicates:0,excluded:5,delay:30}]
        testData.insights.discovery={search:{status:"Unavailable",rows:[]}}
    }""")
    click("tab:6")
    assert page.locator("[name=area]").input_value() == "nearby"
    assert page.locator(".intel-entry.news").count() >= 2
    page.locator(".source-row summary").click()
    assert "80%" in page.locator(".source-row").inner_text()
    snap("intelligence")
    for width in (320, 390, 768, 1200):
        page.set_viewport_size({"width": width, "height": 850})
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
        assert page.locator(".intelligence").evaluate("el=>el.scrollWidth<=el.clientWidth")
    page.locator("[name=liveScope]").select_option("search")
    assert "No matching updates" in page.locator(".intelligence").inner_text()
    page.evaluate(
        "()=>{delete testData.insights.discovery;delete testData.briefing.serious;delete testData.briefing.quality}"
    )
    click("tab:0")
    page.evaluate("location.hash='cwza-brief-murder'")
    page.locator("dialog[open]").filter(has_text="Nationwide").wait_for(timeout=4000)
    click("close")
    page.set_viewport_size({"width": 390, "height": 850})
    for topic in ("murder", "homeRobbery", "kidnapping", "shooting", "hijacking", "armedRobbery"):
        click("seriousMap:" + topic)
        assert page.locator("[name=newsScope]").input_value() == topic
        page.locator("#mappedNews").filter(has_text="1 / 1").wait_for(timeout=5000)
        assert page.locator(".leaflet-tooltip").count() == 1
        assert (
            page.locator(".leaflet-tooltip")
            .inner_text()
            .endswith(" · 3" if topic == "murder" else " · 1")
        )
        assert not page.locator(".marker").count()
        click("tab:0")
    radius.select_option("1")
    assert serious.locator('[data-a="seriousMap:hijacking"] b').inner_text() == "0"
    radius.select_option("5")
    page.evaluate("""()=>{
        const b=testData.briefing
        b.groups=[]
        b.robberies.splice(-2)
        b.feeds.TimesLIVE.status="Unavailable"
        document.querySelector("crime-watch-za").render()
    }""")
    click("toggleSerious")
    assert serious.locator("b").all_inner_texts() == ["—"] * 6
    page.evaluate("""()=>{
        testData.briefing.feeds.TimesLIVE.status="Available"
        document.querySelector("crime-watch-za").render()
    }""")
    section = page.locator(".bulletins")
    assert "5 km of phone · 2" in section.inner_text()
    nearby_robberies = section.locator(".local-robberies")
    assert "5 km of phone · 1" in nearby_robberies.inner_text()
    nearby_robberies.locator("summary").click()
    assert "Sandton · Robbery" in nearby_robberies.inner_text()
    assert "Out of range" not in nearby_robberies.inner_text()
    click("robberyMap")
    scope = page.locator("[name=newsScope]")
    assert scope.input_value() == "robberies"
    page.locator("#mappedNews").filter(has_text="1 / 1").wait_for(timeout=5000)
    assert not page.locator(".marker").count()
    scope.select_option("armedRobbery")
    page.locator("#mappedNews").filter(has_text="0 / 0").wait_for(timeout=5000)
    scope.select_option("homeRobbery")
    page.locator("#mappedNews").filter(has_text="0 / 0").wait_for(timeout=5000)
    page.locator("[name=mode]").select_option("reports")
    click("tab:0")
    assert "1 without centres" in section.inner_text()
    radius.select_option("1")
    assert "1 km of phone · 1" in section.inner_text() and "Hurlingham" not in section.inner_text()
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    area.select_option("all")
    assert "National break-in mentions · 3" in section.inner_text()
    assert "National robbery mentions · 2" in section.inner_text()
    click("newsMap")
    page.locator("#mappedNews").filter(has_text="2 / 4").wait_for(timeout=5000)
    assert not page.locator(".marker").count()
    page.set_viewport_size({"width": 1200, "height": 970})
    page.locator("[name=mode]").select_option("reports")
    area.select_option("home")
    click("tab:1")
    page.locator("[name=mode]").select_option("wolf")
    check_map()
    assert "1 cell" in page.locator(".scorekey").inner_text()
    page.locator("#map").click()
    page.locator(".leaflet-popup").filter(has_text="0.42").wait_for(timeout=3000)
    snap("sia")
    page.locator("[name=mode]").select_option("reports")
    page.evaluate("""()=>{delete testData.wolf;delete testData.briefing;delete testData.signals}""")
    click("tab:0")
    click("tab:4")
    click("configureCentre")
    page.once("dialog", lambda dlg: dlg.accept())
    click("clearCentre")
    click("tab:0")
    assert area.input_value() == "home" and not area.locator("option[value=monitoring]").count()
    # Online coverage uses the same radius, source and period as the map.
    page.evaluate("""()=>{
      window.savedReports=testData.reports
      const now=Math.floor(Date.now()/1000)
      const time=now-26*86400
      testData.online={
        "FORGE Map":{provinces:{"Gauteng":{count:1,latest:time},"Limpopo":{count:0,latest:null}},latest:time,count:1,dated:[{date:new Date((now-86400+7200)*1000).toISOString().slice(0,10),province:"Gauteng",lat:-26.10,lon:28.05,uncertainty_m:1500}],checked:now,status:"Delayed",skipped:4,next:now+21600},
        "Watch HTTPS":{latest:now-300,count:1,checked:now,status:"Available",skipped:0,next:now+900}}
      testData.metrics.availability="Delayed"
      const base={lat:-26.10,lon:28.05,received:now}
      testData.reports=[
        {...base,id:'watchfixture',time:now-300,category:"housebreaking",severity:"High",source:"Watch HTTPS"},
        {...base,id:'forgefixture',time,category:'other',severity:'Unrated',source:'FORGE Map',approx_time:true,uncertainty_m:1500}]
      setPhone({attrs:{latitude:-26.104,longitude:28.054}})
    }""")
    area.select_option("nearby")
    tracker.select_option("device_tracker.test")
    check_phone_centre()
    assert "Delayed" in page.locator(".coverage").inner_text()
    assert "Matching filters · 1" in page.locator(".coverage").inner_text()
    assert page.locator(".report").count() == 1
    assert "Housebreaking" in page.locator(".report").inner_text()
    page.locator(".provinces summary").click()
    assert "No reports in feed" in page.locator(".provinces").inner_text()
    assert "Recent reports available" in page.locator(".scope-status").inner_text()
    click("datedMap")
    check_phone_centre()
    page.locator(".dated summary").click()
    assert "1 / 1" in page.locator(".dated").inner_text()
    assert "1500 m" in page.locator(".dated").inner_text()
    assert not page.locator("[name=frame]").count()
    snap("dated")
    radius.select_option("1")
    check_phone_centre()
    assert "0 / 1" in page.locator(".dated").inner_text()
    radius.select_option("5")
    page.locator("[name=mode]").select_option("reports")
    click("tab:0")
    snap("feeds")
    if page.locator(".filters").is_hidden():
        click("filters")
    page.locator("[name=source]").select_option("FORGE Map")
    assert not page.locator(".report").count()
    assert "Outdated data" in page.locator(".scope-status").inner_text()
    click("older:30")
    assert "Unrated" in page.locator(".report").inner_text()
    click("detail:forgefixture")
    assert "1500 m" in page.locator("dialog").inner_text()
    click("close")
    radius.select_option("1")
    assert not page.locator(".report").count()
    click("historyHere")
    page.locator("#district > strong").wait_for(timeout=12000)
    assert "sandton" in page.locator("#district").inner_text().lower(), page.locator(
        "#district"
    ).inner_text()
    assert page.locator("[name=series]").input_value() == "21"
    page.locator("[name=mode]").select_option("reports")
    click("tab:5")
    page.locator("#jump").select_option(label="Background GPS monitoring")
    assert page.locator("#settings h3:focus").inner_text() == "Background GPS monitoring"
    page.locator("[name=forge]").check()
    assert page.locator("#changes").inner_text() == "Unsaved changes"
    page.locator("[name=news]").check()
    page.locator("[name=security]").check()
    page.locator("[name=watch_url]").fill("https://example.org/reports.json")
    page.locator("#settings button.primary").click()
    assert page.locator(".save-bar output").inner_text() == "Settings saved"
    assert page.evaluate(
        "last.payload.forge && last.payload.news && last.payload.security && last.payload.watch_url==='https://example.org/reports.json'"
    )
    page.evaluate("""()=>{
      testData.reports=savedReports
      testData.online={}
      testData.metrics.availability="Local only"
      document.querySelector("crime-watch-za").setConfig({home:true})
    }""")
    click("tab:0")
    area.select_option("home")
    page.set_viewport_size({"width": 1200, "height": 970})
    click("tab:1")
    page.locator("[name=heat]").check()
    page.locator("[name=heatSize]").select_option("48")
    page.locator(".map-key summary").click()
    assert page.locator(".map-key .legend").is_visible()
    snap("map")
    click("play")
    assert page.locator("[name=frame]").input_value() != "24"
    click("play")
    page.locator("[name=mode]").select_option("suburb")
    page.locator("#suburbCount").filter(has_text="/ 7").wait_for(timeout=5000)
    page.locator("[name=mode]").select_option("district")
    page.locator("#district > strong").wait_for(timeout=12000)
    assert page.locator("[name=quarter]").input_value() == "2025 Q3"
    assert not archive_requests
    assert page.locator(".trend i").count() == 8
    assert "Annual change" in page.locator("#district").inner_text()
    assert "1167" in page.locator("#district").inner_text()
    assert "Seasonal comparison" in page.locator("#district").inner_text()
    page.locator(".history-breakdown summary").click()
    assert page.locator(".seasons div").count() == 4
    snap("districts")
    click("comparePlaces")
    page.locator("[name=compareDistrict]").select_option("d1")
    assert "Four complete quarters" in page.locator("#district").inner_text()
    click("comparePlaces")
    page.locator("[name=historyShade]").select_option("burglary")
    assert page.locator("[name=series]").input_value() == "21"
    assert "Residential burglary counts" in page.locator(".mapbox").inner_text()
    page.locator("[name=historyShade]").select_option("hotspots")
    check_map()
    page.locator("#district > strong").wait_for(timeout=6000)
    assert "Highest 10%" in page.locator(".mapbox").inner_text()
    snap("hotspots")
    page.locator("[name=historyShade]").select_option("counts")
    check_map()
    page.locator("[name=quarter]").select_option("2020 Q1")
    # The stub ha-card projects the new map asynchronously after a quarter change.
    check_map()
    page.locator("#district").filter(has_text="2020 Q1").wait_for(timeout=5000)
    assert "Four quarters · —" in page.locator("#district").inner_text()
    assert "Prior mean —" in page.locator("#district").inner_text()
    page.locator("[name=quarter]").select_option("2025 Q3")
    page.evaluate("()=>{testData.auto_history=true}")
    page.locator("[name=mode]").select_option("reports")
    page.locator("[name=mode]").select_option("district")
    page.get_by_text("Update unavailable", exact=False).wait_for(timeout=5000)
    page.locator("[name=mode]").select_option("reports")
    page.locator("[name=mode]").select_option("district")
    page.get_by_text("Archive checked", exact=False).wait_for(timeout=5000)
    assert len(archive_requests) == 2
    # HA can finish laying out the card after Leaflet sets the initial centre.
    page.locator("[name=search]").fill("Woodstock")
    click("place:0")
    district = page.locator("#district")
    page.locator("#district > strong").filter(has_text="Woodstock").wait_for(timeout=4000)

    def resize_card(width):
        page.locator("crime-watch-za").evaluate("(card, w) => card.style.width = w", width)
        page.evaluate(
            "() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done())))"
        )
        check_map()
        assert "Woodstock" in district.inner_text()

    resize_card("290px")
    page.locator("[name=quarter]").select_option("2024 Q3")
    check_map()
    assert "Woodstock" in district.inner_text() and "· 33 " in district.inner_text()
    resize_card("100%")
    page.locator("[name=quarter]").select_option("2025 Q3")
    check_map()
    assert "Woodstock" in district.inner_text() and "Prior year 33" in district.inner_text()
    page.locator("[name=search]").fill("Pretoria")
    click("place:0")
    page.locator("#district > strong").filter(has_text="GP").wait_for(timeout=4000)
    page.locator("[name=series]").select_option("1")
    page.locator("[name=quarter]").select_option("2024 Q1")
    check_map()
    assert "2024 Q1" in page.locator("#district").inner_text()
    page.locator("[name=mode]").select_option("reports")
    page.locator("[name=area]").select_option("home")
    check_map()
    page.locator(".marker").first.click(timeout=7000)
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
    check_map()
    click("full")
    check_map()
    click("tab:2")
    click("detail:0")
    click("close")
    page.evaluate(
        """()=>{testData.reports[0].id="a".repeat(24);location.hash="cwza-"+"a".repeat(24)}"""
    )
    page.locator("dialog[open]").wait_for(timeout=3000)
    click("close")
    page.evaluate("location.hash='cwza-map-'+'a'.repeat(24)")
    page.locator("#map").wait_for(timeout=4000)
    click("tab:3")
    page.set_viewport_size({"width": 768, "height": 880})
    assert page.locator(".burglary .bar").count() == 9
    assert "5124 → 4722" in page.locator(".burglary").inner_text()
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
    if page.locator(".filters").is_visible():
        click("filters")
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
    assert page.locator('nav [data-a="tab:1"]').get_attribute("aria-label") == "Misdaadkaart"
    area.select_option("nearby")
    assert "Verouderde opdatering" in tracker.locator("option").all_text_contents()[3]
    tracker.select_option("device_tracker.test")
    assert identity.inner_text() == "device_tracker.test"
    area.select_option("home")
    page.evaluate("""()=>{
    const editor=customElements.get("crime-watch-za").getConfigElement()
    editor.setConfig({type:'custom:crime-watch-za'})
    document.body.appendChild(editor)
    editor.addEventListener('config-changed',e=>window.saved=e.detail.config)
    }""")
    page.locator("crime-watch-za-editor select[name=theme]").select_option("contrast")
    assert page.evaluate("saved.theme") == "contrast"
    page.locator("crime-watch-za-editor select[name=theme]").select_option("light")
    assert page.evaluate("saved.theme") == "light"
    page.locator("crime-watch-za-editor select[name=theme]").select_option("custom")
    assert page.locator("crime-watch-za-editor input[type=color]").count() == 4
    card.evaluate("el=>el.setConfig({theme:'custom',colour_bg:'#aabbcc'})")
    assert (
        card.locator("ha-card").evaluate("el=>getComputedStyle(el).backgroundColor")
        == "rgb(170, 187, 204)"
    )
    card.evaluate("el=>{el.setConfig({theme:'oled'});el.hass={...el.h,user:{id:'demo'}}}")
    assert (
        card.locator("ha-card").evaluate("el=>getComputedStyle(el).backgroundColor")
        == "rgb(0, 0, 0)"
    )
    assert page.evaluate("localStorage.length") == 0
    area.select_option("nearby")
    tracker.select_option("device_tracker.test")
    click("radius:25")
    assert card.locator('[data-a="radius:25"]').get_attribute("aria-pressed") == "true"
    page.locator("[name=rememberPhone]").check()
    page.locator("[name=autoNear]").check()
    if page.locator(".filters").is_hidden():
        click("filters")
    page.locator("[name=keepFilters]").check()
    card.locator("[name=days]").select_option("30")
    saved = page.evaluate("JSON.stringify(localStorage)")
    assert "device_tracker.test" in saved and "latitude" not in saved and "-25." not in saved
    card.evaluate("el=>{el.hass={...el.h,connection:{}}}")
    assert radius.input_value() == "25" and tracker.input_value() == "device_tracker.test"
    assert card.locator("[name=days]").input_value() == "30"
    page.locator("[name=rememberPhone]").uncheck()
    page.locator("[name=keepFilters]").uncheck()
    assert page.evaluate("localStorage.length") == 0
    page.locator("crime-watch-za-editor [name=dense]").check()
    page.locator("crime-watch-za-editor [name=layout]").select_option("stack")
    assert page.evaluate("saved.layout==='stack' && saved.dense")
    card.evaluate("""el=>{
      testData.publishers=["The Post","Daily News"]
      testData.news_options={pace:"gentle",disabled:["The Post"]}
      el.setConfig({dense:true,hide_map:true,layout:"stack",language:"en"})
    }""")
    assert not card.locator("#map").count()
    page.evaluate("()=>{testData.insights.inboxes={fake:'Simulated mail'}}")
    click("tab:5")
    click("simulate")
    assert "passed" in card.locator("#simResult").inner_text()
    click("testDelivery")
    assert "accepted" in card.locator("#testResult").inner_text()
    card.locator("summary").filter(has_text="Additional fixed area topics").click()
    card.locator("[name=cw_fixed][value=murder]").check()
    card.locator("[name=cw_history]").check()
    card.locator("[name=cw_mail_entry]").select_option("fake")
    card.locator("[name=cw_mail_folder]").fill("Bulletins")
    card.locator("[name=cw_mail_sender]").fill("demo@example.org")
    card.locator("[name=cw_adaptive]").check()
    card.locator("[name=cw_window]").select_option("24")
    card.locator("[name=cw_entry_alerts]").check()
    card.locator("[name=cw_destination]").select_option("home")
    card.locator("[name=newsBreakins]").check()
    card.locator("[name=newsPace]").select_option("paused")
    card.locator("[name=newsScopeMode]").select_option("precinct")
    card.locator("#settings button.primary").click()
    assert page.evaluate(
        "last.payload.policy.mail_sender==='demo@example.org' && last.payload.policy.mail_entry==='fake' && last.payload.policy.window===24 && last.payload.policy.adaptive && last.payload.policy.entry_alerts && last.payload.policy.destination==='home' && last.payload.policy.fixed.includes('murder') && last.payload.policy.history && last.payload.news_options.breakins && last.payload.news_options.pace==='paused' && last.payload.news_options.disabled[0]==='The Post'"
    )
    click("tab:4")
    click("startGuide")
    card.locator("#findCentre").fill("Sandton")
    card.locator("#monitoring select").select_option(label="Sandton, Gauteng")
    card.locator("#monitoring button.primary").click()
    card.locator("#guide [name=news]").check()
    card.locator("#guide [name=newsRobberies]").check()
    card.locator("#guide button.primary").click()
    assert "Review setup" in card.locator("dialog").inner_text()
    click("setupApply")
    assert page.evaluate(
        "last.op==='setup' && last.payload.options.news_options.robberies && last.payload.area.place==='Sandton, Gauteng'"
    )
    assert not errors, errors
    editor = page.locator("crime-watch-za-editor")
    editor.locator("[data-widget=status] [data-step='1']").click()
    assert page.evaluate("saved.widgets[1]==='status'")
    editor.locator("[name=animation]").select_option("off")
    editor.locator("[name=wall]").check()
    assert page.evaluate("saved.wall && saved.animation==='off'")
    card.evaluate("""el=>{el.setConfig({...saved,glass:true,large:true,compact:false,start:"Overview"})
        for(const name of ["gps","alerts","coverage"]){
            const widget=document.createElement("crime-watch-za-"+name)
            widget.setConfig({});document.body.appendChild(widget);widget.hass=el.h
        }}""")
    for name in ["gps", "alerts", "coverage"]:
        page.locator("crime-watch-za-" + name + " main").filter(
            has_text="GPS"
            if name == "gps"
            else "Notifications"
            if name == "alerts"
            else "Monitoring status"
        ).wait_for(timeout=4000)
    assert card.locator("ha-card.wall.still.large.glass").count() == 1
    assert not errors, errors
    browser.close()
