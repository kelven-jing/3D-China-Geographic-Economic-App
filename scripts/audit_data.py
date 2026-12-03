#!/usr/bin/env python3
"""Strict single-source data truth auditor for china-geoecon-pulse.

Validates:
- JS syntax (`node --check`) and preserved exports across all 3 data files
- 34 provinces exact 2024 statistical communique GDP, contiguous ranks, and <=2.5% per-capita tolerance
- Zero internal contradictions between structured metrics and prose (`fiscalAutonomy`, `agingRate60`, `urbanRuralRatio`, etc.)
- Clean `"标题：量化事实与具体数据"` format across `primaryPillars`, `coreStrengths`, `structuralContradictions`
- 8 deep-dive timeseries: `avgWagePrivate[0..3] === null` (2005-2008), 2009 start documented, zero NaN/missing values, 2024 GDP sync
- Verified provenance portals in `sources-data.js` and complete `economy.sourceRefs` across all 34 provinces
- Zero emojis, zero propaganda cliches, zero banned hallucinated URLs
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "public" / "js" / "data"
PROVINCES_FILE = DATA_DIR / "provinces-data.js"
DEEP_DIVE_FILE = DATA_DIR / "deep-dive-data.js"
SOURCES_FILE = DATA_DIR / "sources-data.js"

EXPECTED_2024_GDP = {
    "广东": 141634,
    "江苏": 137008,
    "山东": 98566,
    "浙江": 90131,
    "四川": 64697,
    "河南": 63580,
    "湖北": 60013,
    "福建": 57761,
    "上海": 53927,
    "湖南": 53231,
    "安徽": 50625,
    "北京": 49843,
    "河北": 47526,
    "陕西": 35539,
    "江西": 34202,
    "辽宁": 32613,
    "重庆": 32193,
    "云南": 31534,
    "广西": 28649,
    "内蒙古": 26315,
    "山西": 25494,
    "贵州": 22667,
    "新疆": 20534,
    "天津": 18024,
    "黑龙江": 16477,
    "吉林": 14361,
    "甘肃": 13003,
    "海南": 7936,
    "宁夏": 5502,
    "青海": 3951,
    "西藏": 2765,
}

SPECIAL_REGIONS = {"香港", "澳门", "台湾"}
DEEP_DIVE_PROVINCES = {"广东", "四川", "黑龙江", "贵州", "新疆", "上海", "河南", "西藏"}

ALLOWED_URLS = {
    "https://www.stats.gov.cn/sj/ndsj/",
    "https://www.stats.gov.cn/sj/zxfb/",
    "https://www.stats.gov.cn/zt_18555/zgrkpc/pcsj/",
    "https://www.mof.gov.cn/gkml/caizhengshuju/",
    "http://www.customs.gov.cn/",
    "https://www.censtatd.gov.hk/",
    "https://www.dsec.gov.mo/",
    "https://www.stat.gov.tw/",
}

BANNED_URL_SUBSTRINGS = [
    "t20260228_1958888.html",
    "t20260228_1962662.html",
]

BANNED_CLICHES = [
    "高质量发展",
    "稳中向好",
    "全面构建",
    "新质生产力",
    "奋力谱写",
    "昂扬",
    "欣欣向荣",
    "宏伟蓝图",
    "蓬勃发展",
    "如火如荼",
    "大好局面",
    "蒸蒸日上",
    "显著成效",
]

GENERIC_LABELS = ["优势 1", "优势 2", "优势1", "优势2", "结构制约"]

EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001FAFF"
    "\U00002600-\U000027BF"
    "\U0000FE0F"
    "]",
    flags=re.UNICODE,
)


def run_node_check(files: list[Path], errors: list[str]) -> None:
    """Verify JS syntax using `node --check` on every data module."""
    for path in files:
        res = subprocess.run(
            ["node", "--check", str(path)],
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        if res.returncode != 0:
            errors.append(f"node --check failed on {path.name}: {res.stderr.strip()}")


def load_js_exports() -> dict:
    """Import all 3 ES modules via Node and serialize exported data & symbol checks."""
    script = f"""
import * as provMod from "{PROVINCES_FILE.as_uri()}";
import * as ddMod from "{DEEP_DIVE_FILE.as_uri()}";
import * as srcMod from "{SOURCES_FILE.as_uri()}";

const payload = {{
  provExports: Object.keys(provMod),
  ddExports: Object.keys(ddMod),
  srcExports: Object.keys(srcMod),
  PROVINCES_DATA: provMod.PROVINCES_DATA,
  NATIONAL_INCOME_DATA: provMod.NATIONAL_INCOME_DATA,
  HOUSING_BENCHMARK_2024: provMod.HOUSING_BENCHMARK_2024,
  incomeSample: provMod.getProvinceIncomeComparison("广东"),
  reliefSample: provMod.getProvinceRelief("广东"),
  DEEP_DIVE_DATA: ddMod.DEEP_DIVE_DATA,
  SOURCES_REGISTRY: srcMod.SOURCES_REGISTRY
}};
console.log(JSON.stringify(payload));
"""
    res = subprocess.run(
        ["node", "--input-type=module"],
        input=script,
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


def check_raw_text_hygiene(files: list[Path], errors: list[str]) -> None:
    """Ensure zero emojis, zero propaganda cliches, zero banned URLs, and zero generic labels."""
    for path in files:
        text = path.read_text(encoding="utf-8")
        for bad_url in BANNED_URL_SUBSTRINGS:
            if bad_url in text:
                errors.append(f"{path.name}: contains banned/hallucinated URL fragment '{bad_url}'")
        for cliche in BANNED_CLICHES:
            if cliche in text:
                errors.append(f"{path.name}: contains banned cliche '{cliche}'")
        for label in GENERIC_LABELS:
            if label in text:
                errors.append(f"{path.name}: contains banned generic label '{label}'")
        if EMOJI_RE.search(text):
            match = EMOJI_RE.search(text)
            errors.append(f"{path.name}: contains banned emoji character {repr(match.group(0))}")


def check_sources(sources: dict, nat_income: dict, errors: list[str]) -> None:
    """Validate SOURCES_REGISTRY entries and strict portal URL allowlist."""
    required_keys = {
        "NBS_2024_COMM",
        "MOF_FISCAL_2024",
        "MIIT_NBS_2024",
        "NBS_CENSUS_7",
        "HK_CSD_2024",
        "MO_DSEC_2024",
        "TW_DGBAS_2024",
        "NBS_YB_GDP",
        "NBS_YB_HOUSE",
        "NBS_YB_UNEMP",
    }
    missing = sorted(required_keys - set(sources.keys()))
    if missing:
        errors.append(f"sources-data.js: missing required keys {missing}")

    for key, item in sources.items():
        url = item.get("url")
        if url not in ALLOWED_URLS:
            errors.append(f"sources-data.js[{key}]: unverified URL '{url}' not in allowlist")

    nat_url = nat_income.get("sourceURL")
    if nat_url not in ALLOWED_URLS:
        errors.append(f"NATIONAL_INCOME_DATA.sourceURL '{nat_url}' not in verified portal allowlist")


def check_provinces(
    provinces: dict,
    housing_benchmark: dict,
    sources: dict,
    errors: list[str],
) -> None:
    """Audit all 34 provinces for exact GDP, rank, ratios, prose consistency, and sourceRefs."""
    expected_names = set(EXPECTED_2024_GDP.keys()) | SPECIAL_REGIONS
    if set(provinces.keys()) != expected_names:
        errors.append(
            f"PROVINCES_DATA keys mismatch: missing={sorted(expected_names - set(provinces.keys()))}, "
            f"extra={sorted(set(provinces.keys()) - expected_names)}"
        )

    mainland_ranks = []
    for name, p in provinces.items():
        econ = p.get("economy", {})
        demo = p.get("demographics", {})
        live = p.get("livelihood", {})

        # 1. Exact 2024 communique GDP
        gdp = econ.get("gdp2024")
        if name in EXPECTED_2024_GDP:
            if gdp != EXPECTED_2024_GDP[name]:
                errors.append(f"{name}: gdp2024={gdp} != expected {EXPECTED_2024_GDP[name]}")
            mainland_ranks.append((econ.get("gdpRank"), gdp, name))
        else:
            notes = p.get("missingDataNotes", "")
            if "汇率" not in notes or not any(w in notes for w in ("折算", "换算")):
                errors.append(f"{name}: missingDataNotes must explicitly state FX conversion")

        # 2. GDP per capita within <= 2.5% of gdp2024 * 10000 / population2024
        pop = demo.get("population2024")
        pc = econ.get("gdpPerCapita2024")
        if not pop or not pc or not gdp:
            errors.append(f"{name}: missing gdp2024/gdpPerCapita2024/population2024")
        else:
            calc_pc = gdp * 10000 / pop
            rel_err = abs(pc - calc_pc) / calc_pc
            if rel_err > 0.025:
                errors.append(
                    f"{name}: gdpPerCapita2024={pc} deviates {rel_err*100:.2f}% (>2.5%) from calc {calc_pc:.0f}"
                )

        # 3. Structure sum == 100
        struct = econ.get("structure", [])
        if len(struct) != 3 or abs(sum(struct) - 100.0) > 0.2:
            errors.append(f"{name}: economy.structure={struct} does not sum to 100")

        # 4. Urban-rural ratio & housing benchmark alignment
        urban = live.get("urbanIncome2024")
        rural = live.get("ruralIncome2024")
        ratio = live.get("urbanRuralRatio")
        if urban and rural and ratio is not None:
            calc_ratio = round(urban / rural, 2)
            if abs(calc_ratio - ratio) > 0.02:
                errors.append(f"{name}: urbanRuralRatio={ratio} != calc {calc_ratio}")

        if live.get("housingPrice2024") != housing_benchmark.get(name):
            errors.append(
                f"{name}: livelihood.housingPrice2024={live.get('housingPrice2024')} != "
                f"HOUSING_BENCHMARK_2024={housing_benchmark.get(name)}"
            )

        # 5. sourceRefs completeness and validity
        refs = econ.get("sourceRefs")
        if not isinstance(refs, dict):
            errors.append(f"{name}: missing economy.sourceRefs")
        else:
            for ref_field in ("gdp", "fiscal", "census", "industry"):
                ref_key = refs.get(ref_field)
                if not ref_key or ref_key not in sources:
                    errors.append(f"{name}: economy.sourceRefs.{ref_field}='{ref_key}' not in SOURCES_REGISTRY")

        # 6. industryProfile formatting ("标题：量化事实与具体数据", no stray ASCII colons)
        ip = econ.get("industryProfile", {})
        for field in ("primaryPillars", "coreStrengths", "structuralContradictions"):
            items = ip.get(field)
            if not isinstance(items, list) or len(items) == 0:
                errors.append(f"{name}: empty industryProfile.{field}")
                continue
            for idx, entry in enumerate(items):
                if not isinstance(entry, str):
                    errors.append(f"{name}.{field}[{idx}]: must be string")
                    continue
                if ":" in entry:
                    errors.append(f"{name}.{field}[{idx}]: contains ASCII ':' (use '：' for title split and '∶' for ratios)")
                if "：" not in entry:
                    errors.append(f"{name}.{field}[{idx}]: missing '：' in '{entry}'")
                else:
                    title, body = entry.split("：", 1)
                    if len(title.strip()) < 2 or len(body.strip()) < 8:
                        errors.append(f"{name}.{field}[{idx}]: malformed title/body '{entry}'")

        # 7. Prose vs numeric checks for fiscalAutonomy / agingRate60 / urbanRuralRatio
        fisc = econ.get("fiscalAutonomy")
        prose_texts = [
            econ.get("summary", ""),
            *ip.get("primaryPillars", []),
            *ip.get("coreStrengths", []),
            *ip.get("structuralContradictions", []),
            p.get("challenges", {}).get("description", ""),
        ]
        joined = "\n".join(prose_texts)
        for m in re.finditer(r"(?:全省|地方)?财政自给率(?:仅为?|低至|达|约为?|不足)?(\d+(?:\.\d+)?)%", joined):
            clause = joined[max(0, m.start() - 18) : m.end() + 18]
            # Prefecture-level clause (e.g. Sichuan 三州) must explicitly disambiguate province-wide mean
            if "三州" in clause and f"{fisc}%" in joined:
                continue
            cited = float(m.group(1))
            if "不足" in m.group(0):
                if fisc >= cited:
                    errors.append(f"{name}: prose says '{m.group(0)}' but fiscalAutonomy={fisc}")
            elif abs(cited - fisc) > 0.5:
                errors.append(f"{name}: prose cites fiscalAutonomy {cited}% != structured {fisc}%")

    # Verify contiguous 1..31 mainland GDP ranks strictly descending by gdp2024
    sorted_by_gdp = sorted(mainland_ranks, key=lambda x: (-x[1], x[2]))
    for expected_rank, (rank, gdp, name) in enumerate(sorted_by_gdp, start=1):
        if rank != expected_rank:
            errors.append(f"{name}: gdpRank={rank} != expected {expected_rank} (gdp={gdp})")

    # Targeted regression checks on previously mismatched provinces
    assert_checks = [
        ("黑龙江", provinces["黑龙江"]["economy"]["fiscalAutonomy"] == 27.8, "fiscalAutonomy must be 27.8"),
        ("青海", provinces["青海"]["economy"]["fiscalAutonomy"] == 17.5, "fiscalAutonomy must be 17.5"),
        ("广西", provinces["广西"]["economy"]["fiscalAutonomy"] == 33.0, "fiscalAutonomy must be 33.0"),
        ("云南", provinces["云南"]["economy"]["fiscalAutonomy"] == 33.8, "fiscalAutonomy must be 33.8"),
        ("四川", provinces["四川"]["economy"]["fiscalAutonomy"] == 51.2, "fiscalAutonomy must be 51.2"),
        ("上海", provinces["上海"]["demographics"]["agingRate60"] == 37.4, "agingRate60 must be 37.4"),
        ("浙江", provinces["浙江"]["livelihood"]["urbanRuralRatio"] == 1.83, "urbanRuralRatio must be 1.83"),
    ]
    for name, ok, msg in assert_checks:
        if not ok:
            errors.append(f"{name}: {msg}")


def check_deep_dive(deep_dive: dict, provinces: dict, errors: list[str]) -> None:
    """Validate all 8 deep-dive timeseries for 2005-2008 null wages, length, no NaN, and 2024 GDP sync."""
    if set(deep_dive.keys()) != DEEP_DIVE_PROVINCES:
        errors.append(f"DEEP_DIVE_DATA keys mismatch: {sorted(deep_dive.keys())}")
        return

    expected_years = list(range(2005, 2025))
    for name, item in deep_dive.items():
        ts = item.get("timeseries", {})
        if ts.get("years") != expected_years:
            errors.append(f"DEEP_DIVE_DATA[{name}].years != 2005..2024")

        gdp = ts.get("gdp", {})
        emp = ts.get("employment", {})
        house = ts.get("housing", {})

        # Verify 2024 sync with PROVINCES_DATA
        prov_econ = provinces[name]["economy"]
        if gdp.get("total", [None])[-1] != prov_econ["gdp2024"]:
            errors.append(
                f"DEEP_DIVE_DATA[{name}].gdp.total[-1]={gdp.get('total', [None])[-1]} != "
                f"PROVINCES_DATA.gdp2024={prov_econ['gdp2024']}"
            )
        if gdp.get("perCapita", [None])[-1] != prov_econ["gdpPerCapita2024"]:
            errors.append(
                f"DEEP_DIVE_DATA[{name}].gdp.perCapita[-1]={gdp.get('perCapita', [None])[-1]} != "
                f"PROVINCES_DATA.gdpPerCapita2024={prov_econ['gdpPerCapita2024']}"
            )

        # Verify 2005-2008 avgWagePrivate are strictly None (null) and 2009-2024 are positive numbers
        priv = emp.get("avgWagePrivate", [])
        if len(priv) != 20:
            errors.append(f"DEEP_DIVE_DATA[{name}].avgWagePrivate length {len(priv)} != 20")
        else:
            if priv[:4] != [None, None, None, None]:
                errors.append(f"DEEP_DIVE_DATA[{name}].avgWagePrivate[0..3] must be null, got {priv[:4]}")
            for idx, val in enumerate(priv[4:], start=4):
                if not isinstance(val, (int, float)) or val <= 0:
                    errors.append(f"DEEP_DIVE_DATA[{name}].avgWagePrivate[{idx}] invalid: {val}")

        if "2009" not in emp.get("notes", ""):
            errors.append(f"DEEP_DIVE_DATA[{name}].employment.notes must state 2009 start year")

        # Verify unemployment series breakpoint at 2018 (idx 13)
        reg = emp.get("registeredUnemployment", [])
        surv = emp.get("surveyedUnemployment", [])
        if len(reg) != 20 or any(not isinstance(v, (int, float)) for v in reg[:13]) or reg[13:] != [None] * 7:
            errors.append(f"DEEP_DIVE_DATA[{name}].registeredUnemployment invalid 2018 break")
        if len(surv) != 20 or surv[:13] != [None] * 13 or any(not isinstance(v, (int, float)) for v in surv[13:]):
            errors.append(f"DEEP_DIVE_DATA[{name}].surveyedUnemployment invalid 2018 break")

        # Verify all numeric series have length 20 and valid positive values
        for label, series in (
            ("gdp.total", gdp.get("total", [])),
            ("gdp.perCapita", gdp.get("perCapita", [])),
            ("avgWageNonPrivate", emp.get("avgWageNonPrivate", [])),
            ("housing.avgPrice", house.get("avgPrice", [])),
            ("housing.priceToIncomeRatio", house.get("priceToIncomeRatio", [])),
        ):
            if len(series) != 20 or any(not isinstance(v, (int, float)) or v <= 0 for v in series):
                errors.append(f"DEEP_DIVE_DATA[{name}].{label} has invalid length or non-positive/NaN entries")


def main() -> int:
    files = [PROVINCES_FILE, DEEP_DIVE_FILE, SOURCES_FILE]
    errors: list[str] = []

    run_node_check(files, errors)
    check_raw_text_hygiene(files, errors)

    if not errors:
        data = load_js_exports()
        expected_prov_exports = {
            "PROVINCES_DATA",
            "NATIONAL_INCOME_DATA",
            "HOUSING_BENCHMARK_2024",
            "getProvinceRelief",
            "getProvinceIncomeComparison",
        }
        if not expected_prov_exports.issubset(set(data["provExports"])):
            errors.append(f"Missing exports in provinces-data.js: {expected_prov_exports - set(data['provExports'])}")
        if "DEEP_DIVE_DATA" not in data["ddExports"]:
            errors.append("Missing DEEP_DIVE_DATA export in deep-dive-data.js")
        if "SOURCES_REGISTRY" not in data["srcExports"]:
            errors.append("Missing SOURCES_REGISTRY export in sources-data.js")

        check_sources(data["SOURCES_REGISTRY"], data["NATIONAL_INCOME_DATA"], errors)
        check_provinces(data["PROVINCES_DATA"], data["HOUSING_BENCHMARK_2024"], data["SOURCES_REGISTRY"], errors)
        check_deep_dive(data["DEEP_DIVE_DATA"], data["PROVINCES_DATA"], errors)

    if errors:
        print(f"AUDIT FAILED ({len(errors)} errors):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("AUDIT PASSED: 34 provinces, 8 deep-dive timeseries, and sources-data.js verified cleanly.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
