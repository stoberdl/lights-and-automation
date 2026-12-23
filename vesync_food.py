"""vesync_food.py - put food into the VeSync food diary, and look food up.

Calls and fields were read out of the VeSync app (6.0.40) on 2026-12-23; nobody documents them:
  by barcode   /cloud/v1/deviceManaged/nutritionScale/searchPublicFoodByGtin   {gtin}
  by name      /cloud/v1/searchFoodNutritionWithUnit                           {key}
  add          /iot/api/nutrition/v1/uploadFoodDairyByDateList                 {dailyTimesDateList, foodList | quickFoodList}
  delete       /cloud/v1/deviceManaged/nutritionScale/deleteNutritionDailyRecord  {dailyRecordID, food | quickFood}
Everything here acts on the user's own diary, so only add what the user confirmed."""
import datetime, json, time, urllib.request, uuid
from vesync_raw import ACCT, TOKEN, call

CONFIG = "VS_BT_SCL_ENS-C551S-SUS_US"
SCALE = "/cloud/v1/deviceManaged/nutritionScale/"
MEALS = {"breakfast": 0, "lunch": 1, "dinner": 2, "snack": 3}
FACTS = ("caloriesKcal", "proteinG", "totalFatG", "totalCarbsG", "saturatedFatG", "transFatG", "cholesterolMg", "sodiumMg",
         "potassiumMg", "dietaryFiberG", "sugarsG", "calciumMg", "ironMg", "vaMg", "vcMg", "vdMcg", "fatMonoG", "fatPolyG", "calFromFatKcal")


def ask(path, body):
    r = call(path, dict(body, configModel=CONFIG))
    if r.get("code") != 0:
        raise RuntimeError(f"VeSync refused: {r.get('code')} {r.get('msg')}")
    return r.get("result") or {}


def ask_new(path, data):
    """The app's newer /iot calls: who is asking goes in `context`, the content in `data`."""
    body = {"context": {"method": path.rsplit("/", 1)[-1], "token": TOKEN, "accountID": ACCT, "acceptLanguage": "en", "clientInfo": "SM N9005",
                        "clientType": "vesyncApp", "clientVersion": "VeSync 6.0.40", "debugMode": False, "osInfo": "Android",
                        "terminalId": "2" + uuid.uuid4().hex[:31], "timeZone": "America/New_York", "traceId": str(int(time.time())), "userCountryCode": "US"},
            "data": data}
    req = urllib.request.Request("https://smartapi.vesync.com" + path, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json; charset=UTF-8", "accountId": ACCT, "tk": TOKEN, "User-Agent": "okhttp/3.12.1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        r = json.load(r)
    if r.get("code") != 0:
        raise RuntimeError(f"VeSync refused: {r.get('code')} {r.get('msg')}")
    return r.get("result") or {}


def by_barcode(gtin):
    return ask(SCALE + "searchPublicFoodByGtin", {"gtin": gtin}).get("publicFood")


def by_name(name):
    return ask("/cloud/v1/searchFoodNutritionWithUnit", {"key": name}).get("foodList") or []


def day(date=None):
    """The diary of one day, straight from VeSync, or None."""
    date = date or datetime.date.today().isoformat()
    since = 0
    try:      # only what changed lately; the whole diary is a hundred days and more
        since = int(time.mktime(time.strptime(date, "%Y-%m-%d"))) - 86400
    except ValueError:
        raise ValueError("date must be YYYY-MM-DD")
    got = ask(SCALE + "getNutritionDailyRecord", {"page": 1, "pageSize": 100, "syncTimestamp": since}).get("nutritionDailyRecordList") or []
    return next((r for r in got if r["dailyTimesDate"] == date and not r.get("isDeleted")), None)


def food(name, facts, servings=1, unit="serving", grams=0, meal="snack", brand=None, gtin=None, food_id=None):
    """One diary entry. `facts` are for one serving, as printed on a label."""
    now = int(time.time())
    f = {k: round(float(facts.get(k) or 0) * servings, 2) for k in FACTS}
    f.update({"foodName": name[:100], "brandOwner": brand, "gtin": gtin, "foodID": food_id, "foodUnit": unit, "dailyFoodUnit": unit,
              "serving": 1, "dailyServing": servings, "foodWeightG": grams, "dailyFoodWeightG": round(grams * servings, 1),
              "identifyWeight": grams, "identifyWeightUnit": 3, "weight": 0, "weightUnit": 3, "foodType": MEALS[meal], "mealStatus": 0,
              "inputType": 1, "isManualInput": True, "foodSourceType": 0, "isDeleted": False, "addTimestamp": now,
              "createTimestampMilli": now * 1000, "updateTimestampMilli": now * 1000,
              "altMeasures": [{"serving": 1, "unit": unit, "weightG": grams}]})
    return {k: v for k, v in f.items() if v is not None}


def add(entry, date=None):
    ask_new("/iot/api/nutrition/v1/uploadFoodDairyByDateList", {"dailyTimesDateList": [date or datetime.date.today().isoformat()], "foodList": [entry]})


def delete(record_id, entry):
    ask(SCALE + "deleteNutritionDailyRecord", {"dailyRecordID": record_id, "food": entry})
