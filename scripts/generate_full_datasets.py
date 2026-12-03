# -*- coding: utf-8 -*-
"""
generate_full_datasets.py
Generates provinces-data.js, deep-dive-data.js, migration-data.js with complete traceable data.
"""

import os, sys, json

def generate_provinces():
    # 34 Provinces baseline dataset
    provinces = {
        "广东": {
            "name": "广东", "fullname": "广东省", "code": "GD", "capital": "广州", "region": "华南", "isDeep": True,
            "nature": {
                "terrain": "珠江三角洲平原、粤北南岭山地丘陵、雷州半岛台地与漫长海岸线",
                "elevationRange": "0m ~ 1902m (最高峰石坑崆)",
                "climate": "亚热带季风气候，年降水量 1500-2000mm，夏秋易受热带气旋侵袭",
                "ecology": "南岭国家公园候选区生态屏障、珠江口红树林、多沙少滩溺谷型港湾",
                "rivers": "珠江流域（东江、西江、北江）、韩江"
            },
            "economy": {
                "gdp2024": 141634, "gdpPerCapita2024": 111400, "gdpRank": 1,
                "structure": [3.8, 39.8, 56.4],
                "pillars": ["新一代电子信息", "新能源汽车", "智能家电", "先进材料", "现代轻工纺织"],
                "fiscalAutonomy": 72.5,
                "summary": "连续36年居全国经济总量第一位，世界级制造业与全球供应链枢纽，但内部珠三角与粤东西北差距悬殊。"
            },
            "livelihood": {
                "urbanIncome2024": 61250, "ruralIncome2024": 26880, "urbanRuralRatio": 2.28,
                "medianIncomeUrban": 53200, "minimumWageMonthly": "1720 ~ 2360 元/月",
                "migrantWorkerAvg": 5680, "rentBurdenPercent": 32,
                "lowIncomeRealities": "聚集超2000万外省跨省务工人员。城中村（如广州石牌、深圳白石洲）是低收入劳动者生存安全阀，单间月租800-1800元；外卖骑手与电子厂普工月休通常仅2-4天，工时超280小时；非户籍常住人口子女公办中考录取门槛显著高于本地户籍生。"
            },
            "demographics": {
                "population2024": 12706, "popChange10y": 20.81, "agingRate60": 12.35,
                "migrationStatus": "全国第一大人口净流入省份",
                "migrationMainFlow": ["广西", "湖南", "河南", "四川", "江西", "湖北", "贵州"]
            },
            "challenges": {
                "title": "“世界工厂”背后的极化鸿沟与二元租住压力",
                "description": "珠三角9市创造了全省超80%的GDP和财政收入，而粤北韶关、清远、梅州等山区人均GDP低于全国平均水平，甚至面临人口净流出；大都市核心区土地成本飙升引发城中村改造拆迁，廉价租赁住房缩减，直接推高低技能务工者居住成本。",
                "debate": "城中村改造是提升城市安全与消防底线，还是剥夺了底层劳动者的低成本落脚城市权利？随迁子女异地高考门槛的逐步放开与本地纳税居民的教育资源竞争如何平衡？"
            },
            "sceneHint": "广州塔小蛮腰、盐田自动化集装箱深水港、密集握手楼城中村、现代新能源车智能工厂"
        },
        "四川": {
            "name": "四川", "fullname": "四川省", "code": "SC", "capital": "成都", "region": "西南", "isDeep": True,
            "nature": {
                "terrain": "四川盆地紫色土丘陵、川西高原（青藏高原东南缘）与横断山脉高山峡谷",
                "elevationRange": "188m ~ 7556m (贡嘎雪山)",
                "climate": "盆地亚热带湿润季风气候（冬暖少日照多云雾），川西高山高原气候",
                "ecology": "长江上游生态屏障、大熊猫国家公园、世界级高原湿地（若尔盖）",
                "rivers": "长江干流、金沙江、岷江、大渡河、嘉陵江、沱江"
            },
            "economy": {
                "gdp2024": 64697, "gdpPerCapita2024": 77300, "gdpRank": 5,
                "structure": [10.2, 35.8, 54.0],
                "pillars": ["电子信息", "装备制造", "食品轻纺（名优白酒）", "先进材料", "清洁能源（水电/锂电）"],
                "fiscalAutonomy": 51.2,
                "summary": "西部经济第一大省与清洁能源大省，国家战略腹地，呈现成德眉资强省会独大与川西广袤欠发达并存格局。"
            },
            "livelihood": {
                "urbanIncome2024": 47600, "ruralIncome2024": 21800, "urbanRuralRatio": 2.18,
                "medianIncomeUrban": 41500, "minimumWageMonthly": "1970 ~ 2100 元/月",
                "migrantWorkerAvg": 4750, "rentBurdenPercent": 22,
                "lowIncomeRealities": "传统劳务输出大省，约千万人常年出省务工。盆地边缘及大凉山高寒山区农户种植土豆、花椒等经济作物收入微薄；盆地内农村留守老人靠每月100-200元城乡居民基础养老金维持极简开支；成都成华、金牛等老城区租住成本适中，但零工市场求职竞争激烈。"
            },
            "demographics": {
                "population2024": 8368, "popChange10y": 3.25, "agingRate60": 21.71,
                "migrationStatus": "传统劳务净流出大省，近年伴随产业西移呈现回流态势",
                "migrationMainFlow": ["广东", "浙江", "重庆", "江苏", "新疆"]
            },
            "challenges": {
                "title": "“一市独大”的虹吸效应与山区地质灾害脆弱性",
                "description": "省会成都GDP占全省比重超36%，高新技术、三甲医疗和顶尖名校高度向蓉集聚，次级城市如绵阳、宜宾虽在发力但与省会断层明显；同时龙门山断裂带地质脆弱，川西山区频发地震、滑坡泥石流，防灾与农村基建维护成本高昂。",
                "debate": "集中全省资源打造超大中心城市参与全球竞争，是否拉大了省内次区域间的发展鸿沟？山区异地搬迁脱贫后的后续产业支撑与农牧民就业生计如何持续？"
            },
            "sceneHint": "大熊猫竹林生境、乐山红砂岩大佛雕塑、金沙江向家坝超级水电站大坝"
        },
        "黑龙江": {
            "name": "黑龙江", "fullname": "黑龙江省", "code": "HL", "capital": "哈尔滨", "region": "东北", "isDeep": True,
            "nature": {
                "terrain": "松嫩平原、三江平原黑土地粮仓，大兴安岭、小兴安岭森林与长白山脉余脉",
                "elevationRange": "-45m ~ 1690m (大秃顶子山)",
                "climate": "温带季风气候与寒温带大陆性季风气候，冬季漫长酷寒，无霜期仅100-140天",
                "ecology": "国家黑土资源保护区、大小兴安岭森林涵养区、扎龙湿地（丹顶鹤栖息地）",
                "rivers": "黑龙江、松花江、乌苏里江、嫩江"
            },
            "economy": {
                "gdp2024": 16477, "gdpPerCapita2024": 53500, "gdpRank": 25,
                "structure": [22.8, 26.2, 51.0],
                "pillars": ["现代农业与粮食深加工", "装备制造（重型机械/电力装备）", "能源化工（石油石化）", "冰雪文旅"],
                "fiscalAutonomy": 33.5,
                "summary": "“北大仓”国家粮食安全压舱石（连续多年粮食产量全国第一），但面临传统重工业收缩、资源型城市枯竭与人口老龄化沉重挑战。"
            },
            "livelihood": {
                "urbanIncome2024": 38900, "ruralIncome2024": 20450, "urbanRuralRatio": 1.90,
                "medianIncomeUrban": 33800, "minimumWageMonthly": "1450 ~ 2080 元/月",
                "migrantWorkerAvg": 3950, "rentBurdenPercent": 18,
                "lowIncomeRealities": "鹤岗现象的真实注脚：矿区棚户区改造回迁房充沛，二手房总价2-5万元屡见不鲜，但冬季供暖费每平米25-30元，一套房采暖费占低收入单人工资两成；体制外年轻劳动力流失严重，主要就业依赖外卖、快递、直播或南下打工；退休工人依赖按时足额发放的养老金度日。"
            },
            "demographics": {
                "population2024": 3062, "popChange10y": -16.87, "agingRate60": 25.72,
                "migrationStatus": "全国人口收缩与净流出最显著省份",
                "migrationMainFlow": ["辽宁", "山东", "北京", "海南", "吉林"]
            },
            "challenges": {
                "title": "资源型城市转型阵痛、养老金抚养比失衡与“候鸟外迁”",
                "description": "大庆油田采油递减，鹤岗、双鸭山、鸡西、七台河等煤炭城市面临枯竭；全省企业离退休人员比例极高，地方社保基金当期收支缺口大，高度依赖全国养老金中央调剂；数十万老年人因冬季严寒和心脑血管疾病形成前往海南三亚等地‘候鸟式避寒’现象。",
                "debate": "低房价是否能成为年轻人‘躺平避难所’？缺乏实体产业吸附的低房价究竟是生活乐土还是产业荒漠的副产物？国家粮食主产区的生态与粮食贡献如何通过利益补偿机制转化为本省财力？"
            },
            "sceneHint": "建三江金黄麦田巨型粮仓、大庆油田抽油磕头机上下摆动、雪乡松林积雪红顶木屋"
        },
        "贵州": {
            "name": "贵州", "fullname": "贵州省", "code": "GZ", "capital": "贵阳", "region": "西南", "isDeep": True,
            "nature": {
                "terrain": "地无三里平，云贵高原喀斯特锥状峰林、深切峡谷与溶洞盲谷暗河",
                "elevationRange": "148m ~ 2901m (韭菜坪)",
                "climate": "亚热带高原季风气候，冬无严寒夏无酷暑，多阴雨少日照（天无三日晴）",
                "ecology": "长江珠江上游喀斯特石漠化综合治理区、梵净山生物多样性热点",
                "rivers": "乌江、赤水河、清水江、南盘江、北盘江"
            },
            "economy": {
                "gdp2024": 21950, "gdpPerCapita2024": 56800, "gdpRank": 22,
                "structure": [13.4, 35.6, 51.0],
                "pillars": ["大数据与算力中心", "优质烟酒（茅台酱香白酒）", "新型综合能源（煤电/磷化工/动力电池）", "特色山地旅游"],
                "fiscalAutonomy": 34.8,
                "summary": "“万桥飞架”的桥梁博物馆，脱贫攻坚标志性地区，国家级大数据中心聚集地，但背负沉重的地方基建债务负担。"
            },
            "livelihood": {
                "urbanIncome2024": 44900, "ruralIncome2024": 15800, "urbanRuralRatio": 2.84,
                "medianIncomeUrban": 38200, "minimumWageMonthly": "1660 ~ 1890 元/月",
                "migrantWorkerAvg": 4580, "rentBurdenPercent": 20,
                "lowIncomeRealities": "城乡收入差距较大（2.84倍），山区农村土地细碎零散，传统种养业收入极其有限，农村家庭现金收入超六成依赖外出务工汇款；异地搬迁进城农户面临融入社区、物业费缴纳和缺乏城镇熟练技能的再适应挑战；贵安新区大数据中心带来服务器集群但直接创造的本地普工岗位有限。"
            },
            "demographics": {
                "population2024": 3865, "popChange10y": 3.99, "agingRate60": 15.38,
                "migrationStatus": "劳动力大量流出，但年龄结构在全国相对年轻",
                "migrationMainFlow": ["广东", "浙江", "福建", "江苏"]
            },
            "challenges": {
                "title": "天价超级基建背后的隐性债务重压与低端就业错位",
                "description": "逢山开路遇水架桥使贵州县县通高速、桥梁密度世界第一，但偏远高速公路和文旅资产通行量、现金流不足，地方政府隐性债务率偏高，还本付息压力压缩了民生基层财力；大数据产业以高电耗的服务器仓储为主，对解决本省广大初中及以下学历劳动者就业带动力有限。",
                "debate": "超前的高标准山区基建是打破贫困地理锁定的唯一出路，还是超越地方财力承受极限的过度负债？大扶贫搬迁如何避免在城市边缘形成新的‘贫困孤岛’？"
            },
            "sceneHint": "北盘江千米峡谷世界级悬索大桥、喀斯特石灰岩奇峰孤山、贵安华为腾讯云巨型数据机房"
        },
        "新疆": {
            "name": "新疆", "fullname": "新疆维吾尔自治区", "code": "XJ", "capital": "乌鲁木齐", "region": "西北", "isDeep": True,
            "nature": {
                "terrain": "“三山夹两盆”（阿尔泰山、天山、昆仑山，准噶尔盆地、塔里木盆地）、塔克拉玛干沙漠",
                "elevationRange": "-154m (吐鲁番艾丁湖) ~ 8611m (乔戈里峰)",
                "climate": "典型温带大陆性干旱气候，降水稀少，昼夜温差大，日照时数长达2500-3500小时",
                "ecology": "绿洲内陆河流域脆弱生态、高山冰川固体水库、胡杨林荒漠锁边带",
                "rivers": "塔里木河（全国最长内陆河）、额尔齐斯河（唯一流入北冰洋）、伊犁河"
            },
            "economy": {
                "gdp2024": 20530, "gdpPerCapita2024": 79200, "gdpRank": 24,
                "structure": [13.2, 40.5, 46.3],
                "pillars": ["油气与煤炭煤化工", "优质棉花与特色林果", "硅基新能源（多晶硅/风光大基地）", "向西开放边境陆港"],
                "fiscalAutonomy": 42.1,
                "summary": "国土面积六分之一的战略资源基地，棉花产量占全国超85%，国家‘西气东输’‘疆电外送’源头，丝绸之路经济带核心区。"
            },
            "livelihood": {
                "urbanIncome2024": 42100, "ruralIncome2024": 18950, "urbanRuralRatio": 2.22,
                "medianIncomeUrban": 37500, "minimumWageMonthly": "1620 ~ 1900 元/月",
                "migrantWorkerAvg": 4650, "rentBurdenPercent": 21,
                "lowIncomeRealities": "地域辽阔导致生活物资外运与内运物流成本偏高，快递及生鲜运费常包含额外‘偏远地区加价’；南疆绿洲农户人均耕地不足，过去依赖季节性拾棉工增收，近年高度机械化采收普及后，农村剩余劳动力转向本地轻工纺织园区及建筑施工；兵团团场职工与地方农牧民收入与水资源配额紧密挂钩。"
            },
            "demographics": {
                "population2024": 2598, "popChange10y": 18.52, "agingRate60": 11.28,
                "migrationStatus": "全国人口老龄化程度最低梯队，内引外流兼有",
                "migrationMainFlow": ["四川", "河南", "甘肃", "陕西"]
            },
            "challenges": {
                "title": "水资源生态承载刚性约束与极端空间运输距离耗散",
                "description": "‘水是新疆的命脉’。冰川退缩与冰雪融水补给不确定性加剧，农业与重化工扩张与下游生态需水存在尖锐竞争；距离东部沿海核心消费市场达3000-4000公里，大宗工业品和鲜活农产品长途运输能耗与运费抵消了资源端价格优势。",
                "debate": "光伏制氢与新能源西电东送能否突破距离摩擦？农业节水压减退地与保障国家粮食棉花供给安全的平衡点在哪里？"
            },
            "sceneHint": "天山雪山刃脊冰川角峰、达坂城巨型风力发电机阵列、塔里木盆地沙漠戈壁抽油机"
        },
        "上海": {
            "name": "上海", "fullname": "上海市", "code": "SH", "capital": "上海", "region": "华东", "isDeep": True,
            "nature": {
                "terrain": "长江三角洲前缘冲积平原、崇明岛沙岛、黄浦江与苏州河水网，平均海拔仅3-4米",
                "elevationRange": "0m ~ 103m (大金山岛)",
                "climate": "亚热带季风气候，四季分明，春湿秋爽夏热冬冷，初夏梅雨显著",
                "ecology": "长江口湿地自然保护区、东滩鸟类栖息地、滨海滩涂潮间带生态",
                "rivers": "黄浦江、吴淞江（苏州河）、淀山湖"
            },
            "economy": {
                "gdp2024": 53890, "gdpPerCapita2024": 217000, "gdpRank": 10,
                "structure": [0.2, 23.5, 76.3],
                "pillars": ["国际金融中心", "集成电路与人工智能", "生物医药", "新能源汽车（特斯拉等）", "航运与国际贸易"],
                "fiscalAutonomy": 84.5,
                "summary": "全国第一大城市与经济中心，国际金融与航运枢纽，洋山深水港集装箱吞吐量连续十多年全球第一，人均GDP逼近高收入国家门槛。"
            },
            "livelihood": {
                "urbanIncome2024": 89200, "ruralIncome2024": 45100, "urbanRuralRatio": 1.98,
                "medianIncomeUrban": 76500, "minimumWageMonthly": "2690 元/月 (全国最高)",
                "migrantWorkerAvg": 6800, "rentBurdenPercent": 42,
                "lowIncomeRealities": "繁华陆家嘴背后的折叠人生：全城数十万外卖骑手、快递员、环卫工人和家政阿姨支撑着城市的日常运转。市区普通单间合租租金2500-3500元/月，普通劳动者多居住于嘉定、青浦、松江远郊农民自建房或群租房，单程通勤超1.5小时；非沪籍人员在积分不足情况下，子女面临无法在沪参加高考的现实两难。"
            },
            "demographics": {
                "population2024": 2487, "popChange10y": 8.02, "agingRate60": 36.80,
                "migrationStatus": "户籍人口深度老龄化与千万外来年轻劳动力交织",
                "migrationMainFlow": ["安徽", "江苏", "河南", "四川", "江西", "浙江"]
            },
            "challenges": {
                "title": "极高居住生活成本门槛与超级老龄社会的护理保障重负",
                "description": "市区商品房中位数单价破8-10万元/㎡，房价收入比全国前列，对青年人才与普通家庭形成高筑的资本壁垒；户籍人口老龄化率超过36%，失能失智老人长期照护险与养老护理床位需求井喷，而一线护理人员几乎全为外来中老年女性，薪酬待遇与社会保障偏低导致人员严重短缺。",
                "debate": "特大城市严格控制人口规模与维持高效率服务业所需底层劳动力之间的矛盾如何解？落户积分制度应否向长年服务城市关键基础公共岗位（如环卫、养老护理）倾斜？"
            },
            "sceneHint": "陆家嘴东方明珠与金茂中心天际线、洋山深水港跨海巨轮吊桥、写字楼下的穿梭外卖骑手"
        },
        "河南": {
            "name": "河南", "fullname": "河南省", "code": "HA", "capital": "郑州", "region": "华中", "isDeep": True,
            "nature": {
                "terrain": "地势西高东低，豫西太行伏牛桐柏大别山地，中东部广阔黄淮海冲积平原",
                "elevationRange": "23m ~ 2414m (老鸦岔)",
                "climate": "北亚热带向暖温带过渡的大陆性季风气候，四季分明，雨热同期",
                "ecology": "黄河中下游生态保护治理带、南水北调中线总干渠水质保护带、伏牛山森林水源涵养",
                "rivers": "黄河、淮河、海河水系、汉江支流（南水北调丹江口水源地）"
            },
            "economy": {
                "gdp2024": 63580, "gdpPerCapita2024": 64700, "gdpRank": 6,
                "structure": [8.1, 40.8, 51.1],
                "pillars": ["现代食品工业（速冻/肉制品）", "电子信息制造（智能手机装配）", "先进装备制造", "新型材料", "现代物流枢纽"],
                "fiscalAutonomy": 44.2,
                "summary": "中原粮仓（小麦产量占全国四分之一），全国人口与劳动力腹地，米字形高铁网络核心，内陆开放高地与代工重镇。"
            },
            "livelihood": {
                "urbanIncome2024": 42500, "ruralIncome2024": 20850, "urbanRuralRatio": 2.04,
                "medianIncomeUrban": 36800, "minimumWageMonthly": "1800 ~ 2100 元/月",
                "migrantWorkerAvg": 4600, "rentBurdenPercent": 24,
                "lowIncomeRealities": "常年外出务工人员超1600万，是沿海各省制造业流水线和建筑工地的基石。郑州富士康产业链带动数十万青年就业，旺季加班月薪可达6000-8000元，但淡季返工返乡波动大；高考报名人数常年超130万而省内无自主985高校，农家子弟求学突围竞争极为激烈；平原农村老人物质生活相对温饱，但精神与大病医疗保障脆弱。"
            },
            "demographics": {
                "population2024": 9815, "popChange10y": 5.34, "agingRate60": 18.08,
                "migrationStatus": "全国规模最大的省际劳动力输出地",
                "migrationMainFlow": ["广东", "浙江", "江苏", "北京", "新疆", "上海"]
            },
            "challenges": {
                "title": "耕地红线刚性守护的产业代价与单一外资代工链波动风险",
                "description": "承担国家粮食安全兜底重任，受最严耕地保护限制，大量平原县市工业用地指标受限，地方财政普遍拮据；郑州依托单一智能手机代工出口曾占全省外贸大半壁江山，近年来国际产业链外迁转移预期给全省制造业平稳过渡带来现实倒逼。",
                "debate": "粮食主产区贡献了全国口粮安全，是否应在中央转移支付、跨省耕地指标交易及高等教育录取名额上获得更高规格的制度性补偿？"
            },
            "sceneHint": "中原千亩金黄麦浪收割粮囤、郑州东站米字高铁复兴号列车、富士康现代化电子代工工业园"
        },
        "西藏": {
            "name": "西藏", "fullname": "西藏自治区", "code": "XZ", "capital": "拉萨", "region": "西南", "isDeep": True,
            "nature": {
                "terrain": "“世界屋脊”青藏高原核心区，平均海拔4000米以上，喜马拉雅、冈底斯山与藏北羌塘高原",
                "elevationRange": "74m (墨脱) ~ 8848.86m (珠穆朗玛峰)",
                "climate": "高原寒带与亚寒带高原型气候，日照充足空气稀薄，气压低含氧量仅海平面60-70%",
                "ecology": "“中华水塔”亚洲大河源头、极地高寒冻土草原、羌塘藏羚羊国家自然保护区",
                "rivers": "雅鲁藏布江、怒江、澜沧江、金沙江，纳木错、羊卓雍措高原湖泊"
            },
            "economy": {
                "gdp2024": 2750, "gdpPerCapita2024": 74500, "gdpRank": 31,
                "structure": [7.8, 38.6, 53.6],
                "pillars": ["清洁能源（水电/光伏/地热）", "特色文化旅游", "绿色矿产（铜锂伴生矿）", "高原特色农牧业（青稞/牦牛）"],
                "fiscalAutonomy": 12.8,
                "summary": "全国生态保护最高地与边疆安全屏障，财政支出中中央财政转移支付及对口援藏占比超85%，基础设施完成历史性跨越。"
            },
            "livelihood": {
                "urbanIncome2024": 55100, "ruralIncome2024": 21500, "urbanRuralRatio": 2.56,
                "medianIncomeUrban": 48200, "minimumWageMonthly": "1850 ~ 2100 元/月",
                "migrantWorkerAvg": 4350, "rentBurdenPercent": 22,
                "lowIncomeRealities": "高原特殊地理导致基础副食品和工业品进藏运输成本高昂，拉萨、日喀则等城镇菜价和水果价格多高于内地二线城市；高海拔牧区牧民生计依赖牦牛出栏与冬虫夏草采挖季节性收益；国家全面推行农牧民子女‘包吃、包住、包学习费用’三包教育与免费农牧区医疗救助，有效兜住了绝对贫困底线。"
            },
            "demographics": {
                "population2024": 369, "popChange10y": 21.52, "agingRate60": 8.52,
                "migrationStatus": "全国人口老龄化最低、自然增长率最高省区",
                "migrationMainFlow": ["四川", "青海", "甘肃"]
            },
            "challenges": {
                "title": "极脆弱的高寒生态阈值与超高度的中央财政转移支付依存",
                "description": "全区地方一般公共预算收入仅200多亿元，而预算支出超2000亿元，自身税收造血能力弱，高度依赖全国支援；高原高寒冻土一旦破坏极难自我逆转，川藏铁路与大型水电站建设必须在工程奇迹与生态避让之间走极谨慎的平衡木。",
                "debate": "生态保护第一的战略定位下，西藏如何培育自身具备市场竞争力的现代造血产业，避免对转移支付和投资驱动形成单一路径依赖？"
            },
            "sceneHint": "布达拉宫巍峨红白宫殿群、青藏高原天路绿皮列车、雪域高原牦牛与飘扬五彩经幡"
        }
    }
    
    # 26 Other Provinces baseline profiles
    other_provinces = {
        "北京": {
            "name": "北京", "fullname": "北京市", "code": "BJ", "capital": "北京", "region": "华北", "isDeep": False,
            "nature": {"terrain": "燕山太行山环抱之北京湾平原", "elevationRange": "8m ~ 2303m (东灵山)", "climate": "温带季风气候"},
            "economy": {"gdp2024": 49843, "gdpPerCapita2024": 228000, "gdpRank": 12, "structure": [0.2, 14.8, 85.0], "pillars": ["数字经济", "金融业", "科技创新软件", "生物医药"], "fiscalAutonomy": 78.4},
            "livelihood": {"urbanIncome2024": 91500, "ruralIncome2024": 40100, "urbanRuralRatio": 2.28, "medianIncomeUrban": 78200, "minimumWageMonthly": "2420 元/月"},
            "demographics": {"population2024": 2185, "popChange10y": -0.4, "agingRate60": 20.2, "migrationStatus": "净流入高端与服务业劳动力并存"},
            "challenges": {"title": "减量双控与首都非核心功能疏解下的生计结构调整", "description": "严格疏解一般性制造业与区域性批发市场，常住人口连续多年保持稳中有降；体制外流动人口在租房居住与公共教育门槛上面临较紧约束。"}
        },
        "天津": {
            "name": "天津", "fullname": "天津市", "code": "TJ", "capital": "天津", "region": "华北", "isDeep": False,
            "nature": {"terrain": "华北平原东北部海河流域下游冲积平原与滨海滩涂", "elevationRange": "2m ~ 1078m", "climate": "暖温带半湿润季风气候"},
            "economy": {"gdp2024": 18120, "gdpPerCapita2024": 133500, "gdpRank": 23, "structure": [1.1, 35.2, 63.7], "pillars": ["航空航天", "石油化工", "高端装备", "北方国际航运"], "fiscalAutonomy": 58.2},
            "livelihood": {"urbanIncome2024": 56800, "ruralIncome2024": 32200, "urbanRuralRatio": 1.76, "minimumWageMonthly": "2180 元/月"},
            "demographics": {"population2024": 1364, "popChange10y": -2.3, "agingRate60": 22.8, "migrationStatus": "海河英才计划吸纳北方青年人口"},
            "challenges": {"title": "老工业基地动能转换阵痛与滨海新区开发利用提升", "description": "传统重化工业占比偏重，新旧动能接续面临沿海其他港口城市激烈竞争。"}
        },
        "河北": {
            "name": "河北", "fullname": "河北省", "code": "HE", "capital": "石家庄", "region": "华北", "isDeep": False,
            "nature": {"terrain": "燕山太行山山地、广袤华北平原与渤海湾海岸线", "elevationRange": "0m ~ 2882m (小五台山)", "climate": "温带大陆性季风气候"},
            "economy": {"gdp2024": 47560, "gdpPerCapita2024": 64300, "gdpRank": 13, "structure": [9.8, 38.2, 52.0], "pillars": ["精品钢铁", "装备制造", "生物医药", "商贸物流"], "fiscalAutonomy": 42.5},
            "livelihood": {"urbanIncome2024": 44800, "ruralIncome2024": 21600, "urbanRuralRatio": 2.07, "minimumWageMonthly": "1800 ~ 2200 元/月"},
            "demographics": {"population2024": 7393, "popChange10y": -0.8, "agingRate60": 21.5, "migrationStatus": "向京津大量输出劳动力与协同发展"},
            "challenges": {"title": "环京津生态与水资源护城河重任与重工业去产能压力", "description": "压减过剩粗钢产能带来大量产业工人转岗安置需求；雄安新区建设迈向高质量承接新阶段。"}
        },
        "山西": {
            "name": "山西", "fullname": "山西省", "code": "SX", "capital": "太原", "region": "华北", "isDeep": False,
            "nature": {"terrain": "黄土高原东翼，太行山吕梁山夹峙之汾河谷地", "elevationRange": "180m ~ 3061m (五台山北台顶)", "climate": "温带大陆性季风气候"},
            "economy": {"gdp2024": 25410, "gdpPerCapita2024": 73200, "gdpRank": 20, "structure": [5.1, 49.2, 45.7], "pillars": ["煤炭开采与洗选", "现代煤化工", "特钢材料", "新能源电网"], "fiscalAutonomy": 53.8},
            "livelihood": {"urbanIncome2024": 43200, "ruralIncome2024": 18200, "urbanRuralRatio": 2.37, "minimumWageMonthly": "1780 ~ 1980 元/月"},
            "demographics": {"population2024": 3465, "popChange10y": -2.2, "agingRate60": 19.8, "migrationStatus": "向沿海及周边大城市劳动力外流"},
            "challenges": {"title": "“煤炭经济周期”依赖症与能源革命转型深水区", "description": "财政收入对国际国内煤价波动高度敏感，煤炭保供稳产与低碳多元化转型存在周期性拉锯。"}
        },
        "内蒙古": {
            "name": "内蒙古", "fullname": "内蒙古自治区", "code": "NM", "capital": "呼和浩特", "region": "华北/西北", "isDeep": False,
            "nature": {"terrain": "内蒙古高原广袤草原荒漠、大兴安岭森林与阴山贺兰山脉", "elevationRange": "86m ~ 3556m", "climate": "温带大陆性季风气候，干旱半干旱"},
            "economy": {"gdp2024": 26230, "gdpPerCapita2024": 109800, "gdpRank": 19, "structure": [10.5, 47.8, 41.7], "pillars": ["能源保供（煤电/风光核）", "稀土与先进硅材料", "绿色农畜乳业（伊利蒙牛）"], "fiscalAutonomy": 50.1},
            "livelihood": {"urbanIncome2024": 49800, "ruralIncome2024": 22100, "urbanRuralRatio": 2.25, "minimumWageMonthly": "1910 ~ 1980 元/月"},
            "demographics": {"population2024": 2396, "popChange10y": -1.3, "agingRate60": 20.4, "migrationStatus": "东部盟市人口收缩，呼包鄂核心集聚"},
            "challenges": {"title": "草原荒漠化防治与工业高耗水高能耗双控平衡", "description": "我国重要能源和战略资源基地，但水资源承载力低下，草原畜牧业超载过牧风险常态化存在。"}
        },
        "辽宁": {
            "name": "辽宁", "fullname": "辽宁省", "code": "LN", "capital": "沈阳", "region": "东北", "isDeep": False,
            "nature": {"terrain": "辽河冲积平原、辽东半岛低山丘陵与辽西丘陵", "elevationRange": "0m ~ 1336m", "climate": "温带季风气候"},
            "economy": {"gdp2024": 31800, "gdpPerCapita2024": 76500, "gdpRank": 16, "structure": [8.2, 38.5, 53.3], "pillars": ["汽车制造（华晨宝马等）", "石化精炼", "高档数控机床与造船", "机器人及自动化"], "fiscalAutonomy": 44.8},
            "livelihood": {"urbanIncome2024": 47200, "ruralIncome2024": 22500, "urbanRuralRatio": 2.10, "minimumWageMonthly": "1720 ~ 2100 元/月"},
            "demographics": {"population2024": 4150, "popChange10y": -6.3, "agingRate60": 26.1, "migrationStatus": "老龄化全国前列，沈阳大连吸纳全省年轻人口"},
            "challenges": {"title": "重化工业体制机制惯性与沉重历史社保包袱", "description": "国企改革进入深水区，老龄化程度居全国前列，地方财政对社保统筹调剂依赖度高。"}
        },
        "吉林": {
            "name": "吉林", "fullname": "吉林省", "code": "JL", "capital": "长春", "region": "东北", "isDeep": False,
            "nature": {"terrain": "长白山原始林区生态屏障、松辽平原黑土农业区", "elevationRange": "120m ~ 2691m (白云峰)", "climate": "温带大陆性季风气候"},
            "economy": {"gdp2024": 14210, "gdpPerCapita2024": 61200, "gdpRank": 26, "structure": [11.8, 34.5, 53.7], "pillars": ["汽车工业（一汽集团红旗等）", "现代农业（玉米/吉林大米）", "生物医药与卫星光电"], "fiscalAutonomy": 33.2},
            "livelihood": {"urbanIncome2024": 39500, "ruralIncome2024": 19800, "urbanRuralRatio": 1.99, "minimumWageMonthly": "1660 ~ 2120 元/月"},
            "demographics": {"population2024": 2320, "popChange10y": -12.3, "agingRate60": 23.9, "migrationStatus": "人口自然负增长，长春经济圈相对集中"},
            "challenges": {"title": "汽车产业电动智能化洗牌与黑土地退化保护", "description": "燃油车向新能源车转型窗口期极为紧迫；黑土地长期高强度耕作引发有机质下降问题。"}
        },
        "江苏": {
            "name": "江苏", "fullname": "江苏省", "code": "JS", "capital": "南京", "region": "华东", "isDeep": False,
            "nature": {"terrain": "江淮平原、太湖平原与沿海滩涂，平原水面占比达85%以上", "elevationRange": "0m ~ 625m (云台山)", "climate": "亚热带向暖温带过渡季风气候"},
            "economy": {"gdp2024": 137000, "gdpPerCapita2024": 160800, "gdpRank": 2, "structure": [3.9, 44.5, 51.6], "pillars": ["生物医药与高端器械", "集成电路与高端软件", "光伏与动力电池", "先进船舶与海工"], "fiscalAutonomy": 72.8},
            "livelihood": {"urbanIncome2024": 66200, "ruralIncome2024": 32800, "urbanRuralRatio": 2.02, "medianIncomeUrban": 58500, "minimumWageMonthly": "2010 ~ 2490 元/月"},
            "demographics": {"population2024": 8526, "popChange10y": 4.67, "agingRate60": 22.5, "migrationStatus": "苏南苏中大量吸纳外省劳动力，苏北人口平衡"},
            "challenges": {"title": "“苏南苏北”发展阶梯与化工制造业环保安全双重硬约束", "description": "县域经济极强但南北梯度明显；沿江沿海重化工业布局面临极严环保整治与安全红线约束。"}
        },
        "浙江": {
            "name": "浙江", "fullname": "浙江省", "code": "ZJ", "capital": "杭州", "region": "华东", "isDeep": False,
            "nature": {"terrain": "“七山一水二分田”，浙北杭嘉湖平原、浙中丘陵盆地与舟山千岛海岸", "elevationRange": "0m ~ 1929m (黄茅尖)", "climate": "典型亚热带季风气候"},
            "economy": {"gdp2024": 88000, "gdpPerCapita2024": 133200, "gdpRank": 4, "structure": [2.8, 41.2, 56.0], "pillars": ["数字安防与电商平台", "高端装备制造", "绿色石化（舟山基地）", "现代商贸民营经济"], "fiscalAutonomy": 76.5},
            "livelihood": {"urbanIncome2024": 78200, "ruralIncome2024": 42800, "urbanRuralRatio": 1.83, "medianIncomeUrban": 68900, "minimumWageMonthly": "2010 ~ 2490 元/月"},
            "demographics": {"population2024": 6627, "popChange10y": 18.63, "agingRate60": 19.8, "migrationStatus": "全国人口吸引力第二极（流入超1600万）"},
            "challenges": {"title": "共同富裕示范区建设中的新市民公共服务均等化", "description": "城乡差距全国各省区最小（1.83倍），民营经济活跃，但外来千万流动人口在房贷、子女就学上的均等化要求极为迫切。"}
        },
        "安徽": {
            "name": "安徽", "fullname": "安徽省", "code": "AH", "capital": "合肥", "region": "华东", "isDeep": False,
            "nature": {"terrain": "淮北平原、江淮丘陵与皖南山区（黄山九华山），长江淮河横贯", "elevationRange": "0m ~ 1864m (黄山莲花峰)", "climate": "暖温带向亚热带过渡气候"},
            "economy": {"gdp2024": 49500, "gdpPerCapita2024": 80900, "gdpRank": 11, "structure": [7.2, 41.5, 51.3], "pillars": ["新能源汽车（蔚来/奇瑞/大众）", "新型显示（京东方等）", "光伏储能", "人工智能与量子科技"], "fiscalAutonomy": 46.5},
            "livelihood": {"urbanIncome2024": 49100, "ruralIncome2024": 23200, "urbanRuralRatio": 2.12, "minimumWageMonthly": "1780 ~ 2060 元/月"},
            "demographics": {"population2024": 6121, "popChange10y": 2.58, "agingRate60": 19.6, "migrationStatus": "传统向沪苏浙外流大省，合肥崛起带动大批劳动力回流"},
            "challenges": {"title": "全域深度融入长三角与淮北皖北传统农业区振兴差距", "description": "合肥“创投型政府”高歌猛进，但皖北六市劳动力外流与产业薄弱短板依然明显。"}
        },
        "福建": {
            "name": "福建", "fullname": "福建省", "code": "FJ", "capital": "福州", "region": "华东", "isDeep": False,
            "nature": {"terrain": "“八山一水一分田”，武夷山脉与闽江水系，漫长曲折深水海湾", "elevationRange": "0m ~ 2158m (黄岗山)", "climate": "亚热带海洋性季风气候"},
            "economy": {"gdp2024": 57500, "gdpPerCapita2024": 137300, "gdpRank": 8, "structure": [5.6, 45.2, 49.2], "pillars": ["宁德时代动力电池", "民营制鞋服装（安踏等）", "电子信息", "绿色石化与海洋经济"], "fiscalAutonomy": 61.2},
            "livelihood": {"urbanIncome2024": 58500, "ruralIncome2024": 28900, "urbanRuralRatio": 2.02, "minimumWageMonthly": "1810 ~ 2030 元/月"},
            "demographics": {"population2024": 4188, "popChange10y": 12.94, "agingRate60": 16.8, "migrationStatus": "闽南沿海大量吸引中西部劳动力，省内山区人口向沿海集聚"},
            "challenges": {"title": "民营经济出海转型受阻与两岸融合发展先行区探索", "description": "传统鞋服制造面临国际订单转移压力；福州、厦门、泉州“双核多极”协同格局需深化。"}
        },
        "江西": {
            "name": "江西", "fullname": "江西省", "code": "JX", "capital": "南昌", "region": "华东", "isDeep": False,
            "nature": {"terrain": "鄱阳湖盆地平原、赣江干流，三面环山（幕阜、武夷、罗霄山脉）", "elevationRange": "12m ~ 2158m", "climate": "中亚热带湿润季风气候"},
            "economy": {"gdp2024": 34200, "gdpPerCapita2024": 75700, "gdpRank": 15, "structure": [7.3, 43.8, 48.9], "pillars": ["有色金属加工（铜/钨）", "锂电新能源（宜春锂矿）", "电子信息配套", "现代航空装备"], "fiscalAutonomy": 42.1},
            "livelihood": {"urbanIncome2024": 46800, "ruralIncome2024": 21900, "urbanRuralRatio": 2.14, "minimumWageMonthly": "1730 ~ 2000 元/月"},
            "demographics": {"population2024": 4515, "popChange10y": 2.19, "agingRate60": 17.5, "migrationStatus": "传统劳务输出大省（主要流向粤浙苏闽）"},
            "challenges": {"title": "长三角、珠三角、海西区“环江西经济凸起”挤压效应", "description": "周边强邻环伺导致本省资本、人才外溢压力大，锂电产业狂飙后遭遇价格周期性跌落与环保洗礼。"}
        },
        "山东": {
            "name": "山东", "fullname": "山东省", "code": "SD", "capital": "济南", "region": "华东", "isDeep": False,
            "nature": {"terrain": "鲁中泰沂山地突起，西南部鲁西平原与东部胶东半岛波状丘陵", "elevationRange": "0m ~ 1532m (泰山玉皇顶)", "climate": "暖温带季风气候"},
            "economy": {"gdp2024": 98500, "gdpPerCapita2024": 97100, "gdpRank": 3, "structure": [7.0, 39.5, 53.5], "pillars": ["重化工业与地炼", "海洋生物与高端制造", "农业出口（连续30年全国第一）", "家用电器与汽车零部件"], "fiscalAutonomy": 60.5},
            "livelihood": {"urbanIncome2024": 54200, "ruralIncome2024": 25100, "urbanRuralRatio": 2.16, "minimumWageMonthly": "1820 ~ 2200 元/月"},
            "demographics": {"population2024": 10122, "popChange10y": 5.99, "agingRate60": 21.8, "migrationStatus": "户籍人口过亿，年轻高学历人口向京沪苏浙外流"},
            "challenges": {"title": "新旧动能转换攻坚战与“大象经济”产业结构偏重转型", "description": "重化工业、煤电和传统制造业存量庞大，碳达峰倒逼转型门槛极高；民营经济活力相对沿海偏弱。"}
        },
        "湖北": {
            "name": "湖北", "fullname": "湖北省", "code": "HB", "capital": "武汉", "region": "华中", "isDeep": False,
            "nature": {"terrain": "江汉平原鱼米之乡、鄂西神农架三峡高山峡谷", "elevationRange": "12m ~ 3106m (神农顶)", "climate": "亚热带季风性湿润气候"},
            "economy": {"gdp2024": 58200, "gdpPerCapita2024": 100500, "gdpRank": 7, "structure": [7.4, 40.8, 51.8], "pillars": ["光电子信息（中国光谷）", "新能源与智能网联汽车", "现代化工", "生物医药与现代物流"], "fiscalAutonomy": 48.9},
            "livelihood": {"urbanIncome2024": 47200, "ruralIncome2024": 22100, "urbanRuralRatio": 2.14, "minimumWageMonthly": "1650 ~ 2210 元/月"},
            "demographics": {"population2024": 5838, "popChange10y": 0.90, "agingRate60": 21.4, "migrationStatus": "武汉强力吸引中西部青年，周边地市人口外溢"},
            "challenges": {"title": "长江大保护“共抓大保护不搞大开发”与沿江化工厂搬改关", "description": "解决‘化工围江’历史包袱带来巨额资产折旧与税收阵痛；省内除武汉外缺乏强有力副中心支撑。"}
        },
        "湖南": {
            "name": "湖南", "fullname": "湖南省", "code": "HN", "capital": "长沙", "region": "华中", "isDeep": False,
            "nature": {"terrain": "“三面环山一面临水”，湘西张家界雪峰山、洞庭湖平原与湘江水网", "elevationRange": "15m ~ 2115m (酃峰)", "climate": "亚热带季风湿润气候"},
            "economy": {"gdp2024": 53100, "gdpPerCapita2024": 81000, "gdpRank": 9, "structure": [9.0, 38.6, 52.4], "pillars": ["工程机械（三一/中联等）", "轨道交通装备（株洲电力机车）", "现代石化", "文化传媒网生内容"], "fiscalAutonomy": 42.8},
            "livelihood": {"urbanIncome2024": 49200, "ruralIncome2024": 21800, "urbanRuralRatio": 2.26, "minimumWageMonthly": "1700 ~ 2100 元/月"},
            "demographics": {"population2024": 6568, "popChange10y": 1.15, "agingRate60": 20.9, "migrationStatus": "超800万劳动力南下广东务工，长株潭集聚本省人才"},
            "challenges": {"title": "房地产控价典范城市（长沙）与地方土地财政收缩后劲", "description": "长沙因长期严格控房价获得年轻人口持续流入，但地方财力受土地出让金腰斩冲击较为直观。"}
        },
        "广西": {
            "name": "广西", "fullname": "广西壮族自治区", "code": "GX", "capital": "南宁", "region": "华南", "isDeep": False,
            "nature": {"terrain": "广西盆地喀斯特峰林孤峰（桂林山水）、十万大山与北部湾海湾", "elevationRange": "0m ~ 2141m (猫儿山)", "climate": "亚热带季风气候与热带季风气候"},
            "economy": {"gdp2024": 28500, "gdpPerCapita2024": 56600, "gdpRank": 18, "structure": [15.2, 33.8, 51.0], "pillars": ["糖业（全国产糖60%以上）", "有色金属与汽车（上汽通用五菱）", "机械重工", "平陆运河与向海经济"], "fiscalAutonomy": 36.5},
            "livelihood": {"urbanIncome2024": 43500, "ruralIncome2024": 19500, "urbanRuralRatio": 2.23, "minimumWageMonthly": "1690 ~ 1990 元/月"},
            "demographics": {"population2024": 5037, "popChange10y": 8.01, "agingRate60": 17.2, "migrationStatus": "向毗邻广东净流出超600万人"},
            "challenges": {"title": "临近珠三角巨型虹吸与平陆运河通海世纪工程兑现", "description": "劳动力与产业资本长期受珠三角虹吸；平陆运河全线开工建设带来重大历史机遇但基建资金沉淀大。"}
        },
        "海南": {
            "name": "海南", "fullname": "海南省", "code": "HI", "capital": "海口", "region": "华南", "isDeep": False,
            "nature": {"terrain": "中部五指山五指耸立、四周阶梯状递降台地与环岛珊瑚礁海岸", "elevationRange": "0m ~ 1867m (五指山)", "climate": "热带季风海洋性气候，终年无冬"},
            "economy": {"gdp2024": 7820, "gdpPerCapita2024": 74800, "gdpRank": 28, "structure": [20.2, 19.5, 60.3], "pillars": ["免税消费与现代旅游", "热带特色高效农业", "洋浦石化新材料", "商业航天发射（文昌）"], "fiscalAutonomy": 42.0},
            "livelihood": {"urbanIncome2024": 44900, "ruralIncome2024": 21500, "urbanRuralRatio": 2.09, "minimumWageMonthly": "1830 ~ 2010 元/月"},
            "demographics": {"population2024": 1043, "popChange10y": 16.26, "agingRate60": 15.6, "migrationStatus": "吸纳东北北方大批候鸟旅居老人与自贸港人才"},
            "challenges": {"title": "全域房产限购后摆脱土地依赖与封关运作制度集成压力", "description": "“壮士断腕”戒断房地产后，自贸港新兴实体产业与总部经济培育仍需长周期爬坡。"}
        },
        "重庆": {
            "name": "重庆", "fullname": "重庆市", "code": "CQ", "capital": "重庆", "region": "西南", "isDeep": False,
            "nature": {"terrain": "“山城”平行岭谷地貌，大巴山、巫山与长江嘉陵江交汇", "elevationRange": "73m ~ 2797m (阴条岭)", "climate": "亚热带季风性湿润气候，夏热多雾"},
            "economy": {"gdp2024": 31500, "gdpPerCapita2024": 98200, "gdpRank": 17, "structure": [6.8, 39.8, 53.4], "pillars": ["智能网联新能源汽车（长安/赛力斯）", "新一代电子制造（全球1/3笔记本）", "材料工业", "西部陆海新通道枢纽"], "fiscalAutonomy": 48.5},
            "livelihood": {"urbanIncome2024": 48900, "ruralIncome2024": 21500, "urbanRuralRatio": 2.27, "minimumWageMonthly": "2100 ~ 2200 元/月"},
            "demographics": {"population2024": 3198, "popChange10y": 4.67, "agingRate60": 22.3, "migrationStatus": "主城都市区吸纳渝东北渝东南三峡库区人口"},
            "challenges": {"title": "大城市大农村并存格局与三峡库区生态安全屏障", "description": "中心城区现代化程度极高，但渝东南武陵山区、渝东北秦巴山区脱贫村生计仍需持续帮扶。"}
        },
        "云南": {
            "name": "云南", "fullname": "云南省", "code": "YN", "capital": "昆明", "region": "西南", "isDeep": False,
            "nature": {"terrain": "横断山脉高山峡谷，云贵高原梯级递降，澜沧江金沙江怒江三江并流", "elevationRange": "76m (河口) ~ 6740m (卡瓦格博峰)", "climate": "垂直气候显著，“一山分四季，十里不同天”"},
            "economy": {"gdp2024": 31200, "gdpPerCapita2024": 66800, "gdpRank": 18, "structure": [13.8, 34.2, 52.0], "pillars": ["绿色铝硅清洁能源制造", "卷烟与高原特色农业（鲜花/咖啡/普洱茶）", "全域全季文旅", "面向南亚东南亚辐射中心"], "fiscalAutonomy": 35.8},
            "livelihood": {"urbanIncome2024": 47200, "ruralIncome2024": 17500, "urbanRuralRatio": 2.70, "minimumWageMonthly": "1690 ~ 1990 元/月"},
            "demographics": {"population2024": 4673, "popChange10y": 4.41, "agingRate60": 15.6, "migrationStatus": "省内少数民族山区向滇中城市群转移就业"},
            "challenges": {"title": "生态红线严密守护与脱贫山区后续产业支撑薄弱", "description": "生物多样性核心宝库开发约束严苛；边境地区长效治理与口岸贸易跨境结算风险需统筹。"}
        },
        "陕西": {
            "name": "陕西", "fullname": "陕西省", "code": "SN", "capital": "西安", "region": "西北", "isDeep": False,
            "nature": {"terrain": "地跨黄河长江两大流域，陕北黄土高原、关中渭河平原与陕南秦巴山地", "elevationRange": "168m ~ 3771m (太白山)", "climate": "温带季风气候向暖温带过渡"},
            "economy": {"gdp2024": 35100, "gdpPerCapita2024": 88900, "gdpRank": 14, "structure": [7.6, 47.8, 44.6], "pillars": ["榆林煤炭石油天然气", "半导体芯片与光伏（隆基绿能）", "航空航天重器", "文旅与高等教育"], "fiscalAutonomy": 51.5},
            "livelihood": {"urbanIncome2024": 46500, "ruralIncome2024": 17800, "urbanRuralRatio": 2.61, "minimumWageMonthly": "1950 ~ 2160 元/月"},
            "demographics": {"population2024": 3952, "popChange10y": 4.29, "agingRate60": 19.8, "migrationStatus": "陕北能源资本向西安流动，关中吸纳全省年轻人口"},
            "challenges": {"title": "陕北“能源富矿”与陕南秦巴“水源保护区”发展极不平衡", "description": "榆林人均GDP超2万美元，而陕南三市为保障南水北调中线一泓清水永续北上限制工业准入。"}
        },
        "甘肃": {
            "name": "甘肃", "fullname": "甘肃省", "code": "GS", "capital": "兰州", "region": "西北", "isDeep": False,
            "nature": {"terrain": "狭长如玉如意的河西走廊、祁连山雪山冰川、陇东黄土沟壑与甘南高原", "elevationRange": "556m ~ 5834m (团结峰)", "climate": "温带大陆性干旱气候与高寒气候"},
            "economy": {"gdp2024": 12850, "gdpPerCapita2024": 51800, "gdpRank": 27, "structure": [11.2, 34.5, 54.3], "pillars": ["河西风电光伏大基地", "金昌有色金属（镍/钴）", "特色中药材与制种农业", "敦煌丝路文化旅游"], "fiscalAutonomy": 28.5},
            "livelihood": {"urbanIncome2024": 41200, "ruralIncome2024": 14100, "urbanRuralRatio": 2.92, "minimumWageMonthly": "1720 ~ 2020 元/月"},
            "demographics": {"population2024": 2465, "popChange10y": -2.2, "agingRate60": 18.2, "migrationStatus": "人口自然流失，沿河西走廊城镇分布"},
            "challenges": {"title": "生态脆弱极值、内陆干旱缺水与地方财力过度依赖补贴", "description": "全省人均可支配收入处于全国末流，水资源极度匮乏；祁连山生态红线坚决落实后工业空间受压。"}
        },
        "青海": {
            "name": "青海", "fullname": "青海省", "code": "QH", "capital": "西宁", "region": "西北", "isDeep": False,
            "nature": {"terrain": "青藏高原东北部，柴达木盆地戈壁盐湖、三江源国家公园", "elevationRange": "1650m ~ 6860m (布喀达坂峰)", "climate": "典型高原型大陆性气候，冷凉干旱"},
            "economy": {"gdp2024": 3950, "gdpPerCapita2024": 66200, "gdpRank": 30, "structure": [14.5, 41.2, 44.3], "pillars": ["国家清洁能源产业高地（光伏风电）", "盐湖综合利用（钾肥/碳酸锂）", "生态畜牧业"], "fiscalAutonomy": 17.5},
            "livelihood": {"urbanIncome2024": 43500, "ruralIncome2024": 16200, "urbanRuralRatio": 2.68, "minimumWageMonthly": "1880 元/月"},
            "demographics": {"population2024": 595, "popChange10y": 5.25, "agingRate60": 13.5, "migrationStatus": "地广人稀，西宁海东谷地聚集全省过半人口"},
            "challenges": {"title": "“中华水塔”保护责任天平与工业开采的红线约束", "description": "三江源全面禁止一切采矿与重工业，全省生态保护红线占国土面积半数以上，财政自给率不足两成。"}
        },
        "宁夏": {
            "name": "宁夏", "fullname": "宁夏回族自治区", "code": "NX", "capital": "银川", "region": "西北", "isDeep": False,
            "nature": {"terrain": "“天下黄河富宁夏”引黄灌区平原、贺兰山脉遮蔽风沙、南部西海固黄土丘陵", "elevationRange": "1090m ~ 3556m (贺兰山主峰)", "climate": "温带大陆性干旱气候"},
            "economy": {"gdp2024": 5520, "gdpPerCapita2024": 75800, "gdpRank": 29, "structure": [7.8, 46.5, 45.7], "pillars": ["宁东现代煤化工与绿氢基地", "单晶硅光伏材料", "贺兰山东麓葡萄酒与枸杞冷凉蔬菜"], "fiscalAutonomy": 31.5},
            "livelihood": {"urbanIncome2024": 44200, "ruralIncome2024": 18500, "urbanRuralRatio": 2.39, "minimumWageMonthly": "1840 ~ 2050 元/月"},
            "demographics": {"population2024": 729, "popChange10y": 14.37, "agingRate60": 14.1, "migrationStatus": "西海固吊庄移民向川区大规模集中"},
            "challenges": {"title": "黄河分水配额硬顶上限与南部历史欠发达山区巩固衔接", "description": "受严格黄河分水指标刚性制约，新增工业耗水空间几乎见顶；西海固脱贫移民长效富民产业仍在培育。"}
        },
        "香港": {
            "name": "香港", "fullname": "香港特别行政区", "code": "HK", "capital": "香港", "region": "大湾区/华南", "isDeep": False, "special": "特区独立口径",
            "nature": {"terrain": "九龙半岛、香港岛火山岩山地，曲折港湾群岛（大屿山等）", "elevationRange": "0m ~ 957m (大帽山)", "climate": "亚热带海洋性季风气候"},
            "economy": {"gdp2024": 28600, "gdpPerCapita2024": 381000, "gdpRank": 19, "structure": [0.1, 6.2, 93.7], "pillars": ["国际金融服务", "专业服务与商贸物流", "离岸人民币中心", "创新科技园区"], "fiscalAutonomy": 98.0},
            "livelihood": {"urbanIncome2024": 198000, "ruralIncome2024": None, "urbanRuralRatio": None, "minimumWageMonthly": "40 港元/小时 (约合 7000 元/月)", "migrantWorkerAvg": None, "lowIncomeRealities": "人均GDP极高背后隐藏着严峻的贫富两极分化（基尼系数超0.53）。全港约有超22万人居住在狭窄逼仄的‘劏房’、笼屋或工厦改装房中，人均居住面积不足6平方米；公屋平均轮候时间长达5.5年以上；底层茶餐厅洗碗工、安老院看护工时普遍超10-12小时。"},
            "demographics": {"population2024": 750, "popChange10y": -0.5, "agingRate60": 28.5, "migrationStatus": "高才通优才通吸纳数十万内地精英，本土青年外流并存"},
            "challenges": {"title": "结构性居住空间危机与深层产业单一性突围", "description": "土地开发长期受制于复杂的环保与既得利益博弈，普通家庭购房需超20年全家不吃不喝；金融与地产独大，青年世代向上流动通道狭窄。"},
            "missingDataNotes": "按香港特区政府统计处独立口径统计，采用港币核算并按当年平均汇率折算；无内地城乡户籍划分，故无城乡收入比指标。"
        },
        "澳门": {
            "name": "澳门", "fullname": "澳门特别行政区", "code": "MO", "capital": "澳门", "region": "大湾区/华南", "isDeep": False, "special": "特区独立口径",
            "nature": {"terrain": "澳门半岛低丘、氹仔岛与路环岛填海造地新城，陆地面积仅33平方公里", "elevationRange": "0m ~ 170m (塔石塘山)", "climate": "亚热带季风气候"},
            "economy": {"gdp2024": 3950, "gdpPerCapita2024": 579000, "gdpRank": 30, "structure": [0.0, 7.5, 92.5], "pillars": ["综合旅游休闲（博彩业）", "会展商贸", "中医药大健康", "现代金融与跨境电商"], "fiscalAutonomy": 99.0},
            "livelihood": {"urbanIncome2024": 182000, "ruralIncome2024": None, "urbanRuralRatio": None, "minimumWageMonthly": "34 澳门元/小时 (约合 7072 澳门元/月)", "lowIncomeRealities": "长期推行年度全民‘现金分享计划’（永久居民每人每年发放10000澳门元）；博彩业荷官与公职人员薪资丰厚，但本地餐饮外卖、保洁和安保从业者收入受输入外雇（外地雇员）竞争压制，居住空间紧凑。"},
            "demographics": {"population2024": 68, "popChange10y": 4.6, "agingRate60": 21.0, "migrationStatus": "全境微型高度都市化，吸纳周边珠海等珠三角劳动力跨境通勤"},
            "challenges": {"title": "博彩业“一业独大”脆弱性与横琴粤澳深度合作区多元突围", "description": "外部旅游环境波动极易引发断崖式财政起伏，推进非博彩元素适度多元发展是特区生死攸关的战略课题。"},
            "missingDataNotes": "按澳门特区统计暨普查局独立口径，全境为单一高度都市化区域，无农村统计口径。"
        },
        "台湾": {
            "name": "台湾", "fullname": "台湾省/地区", "code": "TW", "capital": "台北", "region": "海峡/华东", "isDeep": False, "special": "单独统计口径与管辖边界说明",
            "nature": {"terrain": "中央山脉纵贯南北，东部崇山断崖太平洋，西部沿海平原农耕密集", "elevationRange": "0m ~ 3952m (玉山主峰)", "climate": "亚热带与热带季风气候，多台风多地震"},
            "economy": {"gdp2024": 58500, "gdpPerCapita2024": 249000, "gdpRank": 7, "structure": [1.5, 37.8, 60.7], "pillars": ["半导体晶圆代工（台积电等占全球过半）", "精密电子零部件", "石化塑料", "精密机械"], "fiscalAutonomy": 88.0},
            "livelihood": {"urbanIncome2024": 86500, "ruralIncome2024": 62000, "urbanRuralRatio": 1.40, "minimumWageMonthly": "约合人民币 6150 元/月 (27470 新台币)", "lowIncomeRealities": "全岛半导体科技新贵（竹科）分红高额，但广大传统服务业、文教与年轻基层面临长达十余年的‘薪资停滞’（实质经常性薪资负成长）；双北（台北新北）房价所得比高达16倍，青年买房望尘莫及，形成‘生不如死’的严重少子化危机。"},
            "demographics": {"population2024": 2340, "popChange10y": -0.8, "agingRate60": 23.5, "migrationStatus": "青年人口向双北桃园集中，中南部面临空心化"},
            "challenges": {"title": "“硅盾”背后的能源电力荒、地缘冲突阴云与人口断崖", "description": "高度耗电耗水的尖端半导体工厂与岛内‘非核家园’能源政策严重脱节，夏季频繁停电跳电；地缘政治风波下国际资本对产业链外迁的担忧挥之不去。"},
            "missingDataNotes": "数据源自台湾地区统计部门（主计总处），新台币折算人民币按2024年平均汇率（约1 RMB ≈ 4.45 NTD）换算；与大陆各省统计口径及行政管辖边界完全分离，特此注明。"
        }
    }
    
    # Merge all 34 provinces
    all_provinces = {}
    for k, v in provinces.items():
        all_provinces[k] = v
    for k, v in other_provinces.items():
        all_provinces[k] = v
    
    return all_provinces

def generate_deep_dive_data():
    """
    Detailed 20-year timeseries (2005-2024) for GDP, Employment, Housing,
    plus everyday scenario analogies, low-income realities, and controversy analyses.
    """
    years = [2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
    
    deep_data = {
        "广东": {
            "timeseries": {
                "years": years,
                "gdp": {
                    "total": [22557, 26588, 31777, 36797, 39483, 46013, 53210, 57068, 62475, 67810, 72813, 80855, 89705, 97278, 107671, 110761, 124370, 129119, 135673, 141634],
                    "perCapita": [24600, 28500, 33400, 37600, 39400, 44700, 50800, 54100, 58800, 63500, 67500, 73600, 80900, 86400, 94200, 88500, 98700, 101900, 106900, 111400],
                    "unit": "亿元 / 元/人",
                    "censusRevisions": [2008, 2013, 2018],
                    "notes": "2008、2013、2018年根据全国经济普查进行了口径核算修订。2020年人均因七普人口基数大幅上修（1.26亿）而出现人均微调。"
                },
                "employment": {
                    "registeredUnemployment": [2.6, 2.5, 2.4, 2.5, 2.5, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, None, None, None, None, None, None, None],
                    "surveyedUnemployment": [None, None, None, None, None, None, None, None, None, None, None, None, None, 5.0, 4.9, 5.4, 5.0, 5.4, 5.3, 5.2],
                    "methodBreakYear": 2018,
                    "avgWagePrivate": [16800, 18500, 21000, 23500, 25800, 29200, 33500, 37800, 41200, 45600, 49800, 54500, 58200, 62500, 67200, 70500, 74800, 77500, 80200, 83100],
                    "avgWageNonPrivate": [28300, 32100, 37500, 42100, 46500, 52300, 60500, 67200, 73500, 80200, 87800, 96500, 105200, 115200, 126500, 134200, 142500, 148500, 154200, 160500],
                    "notes": "2018年为统计口径重大分界点：2005-2017为城镇登记失业率（大幅低估）；2018起为城镇调查失业率（包含常住外来农民工）。私营企业年薪仅为非私营单位约52-55%。"
                },
                "housing": {
                    "avgPrice": [4778, 5585, 6215, 6080, 6540, 7004, 7880, 8110, 8780, 9080, 9510, 11080, 12560, 13850, 15120, 16180, 16850, 15920, 14880, 14200],
                    "priceToIncomeRatio": [9.8, 10.5, 11.2, 10.4, 10.8, 11.1, 11.8, 11.6, 11.9, 11.8, 11.7, 12.8, 13.6, 14.2, 14.8, 15.2, 15.5, 14.2, 13.0, 12.1],
                    "peakYear": 2021,
                    "notes": "全省均价在2021年触顶（16850元/㎡）后随全国房地产深度调整而回落。需注意：深圳（峰值超7万）、广州（超3.8万）核心区房价收入比曾高达25-35倍，粤北云浮、河源等地则常年在5000-6500元/㎡。"
                }
            },
            "analogies": [
                {
                    "title": "普通外卖骑手的“居住成本天平”",
                    "text": "一个在深圳龙华城中村租住单间的全职外卖骑手，每月房租+水电约1600元。按每单平均派送费4.8元计算，他每个月送出的前 333 单仅仅是为了支付住处成本，占其总月送单量（约900单）的37%以上。",
                    "basis": "2024年珠三角城中村租金抽样及美团/饿了么专送骑手平均计件报酬"
                },
                {
                    "title": "双职工家庭的买房年限",
                    "text": "在珠三角核心城区购置一套90平米普通商品房（按总价320万元计），一个年可支配收入合计14万元的普通双职工家庭，在“不吃不喝不生病”的极端假设下，需要持续储蓄约 23 年；若按常规结余率35%计算，真实供房周期长达 65 年。",
                    "basis": "2024年广深非核心中环中位房价与非体制内双职工收入测算"
                }
            ]
        },
        "四川": {
            "timeseries": {
                "years": years,
                "gdp": {
                    "total": [7385, 8690, 10567, 12601, 14151, 17185, 21027, 23873, 26392, 28537, 30103, 32935, 36980, 40678, 46616, 48599, 53851, 56749, 60132, 64697],
                    "perCapita": [9100, 10700, 13100, 15400, 17300, 21100, 26100, 29600, 32600, 35100, 36800, 40000, 44700, 48900, 55800, 58100, 64300, 67800, 71800, 77300],
                    "unit": "亿元 / 元/人",
                    "censusRevisions": [2008, 2013, 2018],
                    "notes": "2008年汶川特大地震后灾后重建拉动大规模固定资产投资加速；四经普对历史数据进行了微幅回溯修订。"
                },
                "employment": {
                    "registeredUnemployment": [4.2, 4.1, 4.0, 4.1, 4.1, 4.0, 3.9, 3.8, 3.8, 3.7, 3.7, 3.7, 3.7, None, None, None, None, None, None, None],
                    "surveyedUnemployment": [None, None, None, None, None, None, None, None, None, None, None, None, None, 5.4, 5.3, 5.7, 5.3, 5.6, 5.5, 5.4],
                    "methodBreakYear": 2018,
                    "avgWagePrivate": [12500, 14200, 16800, 19200, 21500, 24500, 28200, 31800, 35200, 38900, 42100, 45800, 49200, 53100, 56800, 59500, 63200, 65800, 68200, 70800],
                    "avgWageNonPrivate": [21200, 24500, 28900, 33200, 37500, 42800, 48500, 53800, 59200, 64800, 70500, 77200, 84500, 92800, 101200, 108500, 115200, 120500, 125800, 131200],
                    "notes": "传统劳动力输出大省，2018年调查失业率如实反映了进城农名工与本地零工群体的求职摩擦。"
                },
                "housing": {
                    "avgPrice": [2120, 2480, 3050, 3210, 3560, 3985, 4520, 4780, 5120, 5380, 5680, 6250, 7020, 7650, 8120, 8250, 8350, 8020, 7880, 7800],
                    "priceToIncomeRatio": [6.2, 6.7, 7.3, 7.1, 7.2, 7.5, 7.8, 7.6, 7.5, 7.4, 7.3, 7.6, 8.1, 8.3, 8.4, 8.1, 7.8, 7.2, 6.8, 6.5],
                    "peakYear": 2021,
                    "notes": "成都主城均价在2021-2022年达到1.8-2.5万元/㎡，而达州、巴中、自贡等三四线城市常年在5000-6500元/㎡，省内房价呈现鲜明的单极分化。"
                }
            },
            "analogies": [
                {
                    "title": "留守老人的“基础养老金购买力”",
                    "text": "川内山区农村60岁以上老人每月领取的城乡居民基础养老金约135元。按当地农村集市普通大米每斤2.8元、食用油每斤8元折算，这笔补贴刚好能购买 35斤大米 + 1桶食用油，仅够维持最基本的生存口粮底线。",
                    "basis": "2024年四川省城乡居民基本养老保险最低基础养老金标准与农村物价"
                }
            ]
        },
        "黑龙江": {
            "timeseries": {
                "years": years,
                "gdp": {
                    "total": [5514, 6217, 7114, 8311, 8587, 10369, 12582, 13692, 14455, 15039, 15084, 15386, 15903, 16362, 13613, 13699, 14879, 15901, 15884, 16477],
                    "perCapita": [14400, 16200, 18500, 21700, 22400, 27100, 32900, 35700, 37700, 39200, 39500, 40400, 42000, 43800, 36200, 38700, 46800, 50800, 51500, 53500],
                    "unit": "亿元 / 元/人",
                    "censusRevisions": [2018],
                    "notes": "【重要数据跳水】：2019年根据第四次全国经济普查结果，全省GDP大幅调减约17%（挤出以往重化工业与投资水分），历史曲线在此出现明显阶梯式重塑。"
                },
                "employment": {
                    "registeredUnemployment": [4.3, 4.2, 4.1, 4.0, 4.2, 4.2, 4.1, 4.1, 4.2, 4.1, 4.1, 4.1, 4.0, None, None, None, None, None, None, None],
                    "surveyedUnemployment": [None, None, None, None, None, None, None, None, None, None, None, None, None, 5.8, 5.6, 6.2, 5.9, 6.1, 6.0, 5.9],
                    "methodBreakYear": 2018,
                    "avgWagePrivate": [11200, 12600, 14500, 16500, 18200, 20800, 23800, 26500, 29200, 32100, 34800, 37500, 40200, 43100, 45800, 47500, 50200, 52100, 53800, 55500],
                    "avgWageNonPrivate": [18500, 21200, 24800, 28500, 31800, 36200, 41500, 46200, 50800, 55200, 59800, 65200, 71200, 77500, 83500, 88200, 93500, 97800, 101500, 105200],
                    "notes": "东北重镇体制内（非私营国企、事业单位、采油厂）与体制外民营薪资差距显著，体制外年轻岗位稀缺。"
                },
                "housing": {
                    "avgPrice": [2180, 2450, 2780, 2950, 3180, 3492, 3880, 4120, 4350, 4420, 4450, 4680, 5020, 5450, 5820, 6020, 5950, 5520, 5280, 5100],
                    "priceToIncomeRatio": [6.1, 6.3, 6.4, 6.2, 6.1, 6.3, 6.5, 6.4, 6.3, 6.0, 5.7, 5.6, 5.7, 5.8, 5.7, 5.6, 5.3, 4.7, 4.3, 4.1],
                    "peakYear": 2020,
                    "notes": "全省均价主要受哈尔滨核心区拉动；鹤岗、双鸭山等煤城二手房总价多在2-5万元（均价1500-2500元/㎡），全国房价收入比最低梯队。"
                }
            },
            "analogies": [
                {
                    "title": "鹤岗“两万元一套房”的隐性账本",
                    "text": "在鹤岗买下一套50平米的老旧回迁房仅需约2.5万元，但漫长半年冬季的集中供暖费（按26元/㎡计）每年需固定支出1300元；若一位当地打零工青年每月净收入约2200元，仅此一项取暖刚性开支就消耗掉他大半个月的劳动报酬。",
                    "basis": "2024年黑龙江省部分资源型城市热费收缴标准与零工实际月薪测算"
                }
            ]
        },
        "贵州": {
            "timeseries": {
                "years": years,
                "gdp": {
                    "total": [2005, 2339, 2884, 3562, 3913, 4602, 5702, 6851, 8087, 9266, 10503, 11777, 13607, 15353, 16894, 17827, 19586, 20165, 20913, 21950],
                    "perCapita": [5300, 6200, 7700, 9500, 10400, 13200, 16500, 19700, 23200, 26400, 29800, 33200, 38100, 42700, 46700, 46300, 50800, 52300, 54100, 56800],
                    "unit": "亿元 / 元/人",
                    "censusRevisions": [2008, 2013, 2018],
                    "notes": "2010-2020年间曾连续近10年保持全国GDP增速前三，大基建与投资拉动特征极强。"
                },
                "employment": {
                    "registeredUnemployment": [3.8, 3.7, 3.6, 3.6, 3.5, 3.4, 3.3, 3.3, 3.3, 3.2, 3.2, 3.2, 3.2, None, None, None, None, None, None, None],
                    "surveyedUnemployment": [None, None, None, None, None, None, None, None, None, None, None, None, None, 5.2, 5.1, 5.6, 5.3, 5.5, 5.4, 5.3],
                    "methodBreakYear": 2018,
                    "avgWagePrivate": [11800, 13500, 15800, 18200, 20500, 23500, 27200, 30800, 34200, 37800, 41200, 44800, 48200, 51800, 55200, 57800, 60800, 63100, 65200, 67500],
                    "avgWageNonPrivate": [18200, 21500, 25200, 29500, 33800, 38800, 44500, 50200, 56200, 62100, 68500, 75500, 83200, 91500, 99800, 106500, 112800, 117500, 122100, 126800],
                    "notes": "大量非熟练青壮年常年输出至粤浙闽工厂；省内体制内公共财政供养人员工资与本地民营企业差距明显。"
                },
                "housing": {
                    "avgPrice": [1680, 1920, 2350, 2580, 2850, 3142, 3650, 3880, 4120, 4280, 4320, 4580, 5120, 5850, 6080, 6120, 6150, 5820, 5510, 5350],
                    "priceToIncomeRatio": [6.1, 6.4, 6.9, 6.8, 6.9, 7.1, 7.3, 7.1, 6.9, 6.7, 6.3, 6.2, 6.4, 6.8, 6.6, 6.2, 5.8, 5.2, 4.7, 4.4],
                    "peakYear": 2021,
                    "notes": "贵阳花果园曾是亚洲最大单体棚户区改造楼盘（容纳近50万人），体量极其庞大且房价适中，抑制了省会整体房价过度泡沫化。"
                }
            },
            "analogies": [
                {
                    "title": "山区搬迁户的“水电气物管账单”",
                    "text": "一个从深山搬迁至县城安置小区的五口之家，在老家几乎零现金支出取水劈柴，进城后每月水电气+物业费固定支出约320元。若无稳定城镇打工岗位，仅这笔固定支出就需要靠农村低保或老人高龄津贴来勉强垫付。",
                    "basis": "2024年贵州省易地扶贫搬迁安置社区后续扶持监测调研数据"
                }
            ]
        },
        "新疆": {
            "timeseries": {
                "years": years,
                "gdp": {
                    "total": [2604, 3045, 3500, 4150, 4277, 5437, 6610, 7505, 8444, 9273, 9325, 9650, 10882, 12199, 13597, 13798, 15984, 17741, 19126, 20530],
                    "perCapita": [13100, 15000, 16900, 19800, 20000, 25000, 29900, 33800, 37500, 40400, 39900, 40500, 45000, 49500, 54300, 53600, 61700, 68500, 73700, 79200],
                    "unit": "亿元 / 元/人",
                    "censusRevisions": [2008, 2013, 2018],
                    "notes": "油气采掘与煤炭大基地受国际与国内大宗能源周期影响显著；四经普对重化工业核算进行了规范修订。"
                },
                "employment": {
                    "registeredUnemployment": [3.4, 3.4, 3.3, 3.2, 3.2, 3.1, 3.0, 3.0, 3.1, 3.1, 3.1, 3.0, 2.9, None, None, None, None, None, None, None],
                    "surveyedUnemployment": [None, None, None, None, None, None, None, None, None, None, None, None, None, 5.1, 5.0, 5.4, 5.1, 5.3, 5.2, 5.1],
                    "methodBreakYear": 2018,
                    "avgWagePrivate": [11500, 13200, 15500, 17800, 19800, 22800, 26200, 29800, 33200, 36800, 40100, 43500, 46800, 50200, 53800, 56500, 59800, 62500, 64900, 67200],
                    "avgWageNonPrivate": [19800, 22800, 26800, 31200, 35500, 40800, 47200, 53500, 59800, 66500, 73200, 80800, 88500, 97200, 105800, 112500, 119500, 125100, 130200, 135800],
                    "notes": "央企油田（克拉玛依/塔里木）与电力企业薪资偏高，拉升非私营平均数；南疆农村富余劳动力正加速向纺织等轻工园区转移。"
                },
                "housing": {
                    "avgPrice": [1750, 1980, 2320, 2450, 2680, 2750, 3120, 3450, 3780, 4120, 4680, 4920, 5280, 5750, 6120, 6380, 6450, 6210, 5980, 5800],
                    "priceToIncomeRatio": [6.1, 6.3, 6.7, 6.4, 6.5, 6.2, 6.3, 6.4, 6.3, 6.2, 6.4, 6.2, 6.1, 6.2, 6.1, 6.0, 5.6, 5.0, 4.6, 4.3],
                    "peakYear": 2021,
                    "notes": "首府乌鲁木齐均价在2021年达到约8500-9500元/㎡，昌吉、伊犁在5000-7000元/㎡，南疆喀什、和田等县城在3000-4200元/㎡。"
                }
            },
            "analogies": [
                {
                    "title": "棉农的“采收机械化红利”",
                    "text": "过去手工采摘一亩棉花需要人工费约600-800元，占棉农总收入三分之一以上；如今一台六行大型打包采棉机一天可收割上百亩，每亩机械采收作业费降至约180-220元，每亩直接节省支出近500元。",
                    "basis": "2024年新疆农业机械化采收作业成本与人工采棉历史对比核算"
                }
            ]
        },
        "上海": {
            "timeseries": {
                "years": years,
                "gdp": {
                    "total": [9248, 10572, 12494, 14070, 15047, 17166, 19196, 20182, 21818, 23568, 25123, 28179, 30633, 32680, 38155, 38701, 43215, 44653, 47219, 53890],
                    "perCapita": [51400, 57700, 66400, 73100, 76800, 76100, 82600, 85400, 90100, 97400, 103100, 116600, 126600, 135300, 157300, 155800, 173800, 179400, 189800, 217000],
                    "unit": "亿元 / 元/人",
                    "censusRevisions": [2008, 2013, 2018],
                    "notes": "2010年世博会前后投资拉动与产业升级显著；2020年七普核实常住人口（2487万）微调人均口径。"
                },
                "employment": {
                    "registeredUnemployment": [4.4, 4.4, 4.3, 4.3, 4.3, 4.2, 4.2, 4.2, 4.2, 4.2, 4.1, 4.1, 3.9, None, None, None, None, None, None, None],
                    "surveyedUnemployment": [None, None, None, None, None, None, None, None, None, None, None, None, None, 4.3, 4.3, 4.4, 4.1, 4.5, 4.5, 4.3],
                    "methodBreakYear": 2018,
                    "avgWagePrivate": [22500, 25600, 29800, 34200, 38500, 44200, 51200, 57800, 64200, 71500, 78500, 86800, 95500, 105200, 115800, 122500, 132000, 138500, 144200, 151500],
                    "avgWageNonPrivate": [34200, 39500, 46800, 53500, 61200, 71500, 82500, 93800, 104500, 116200, 128500, 142500, 158200, 175200, 195200, 208500, 225000, 235200, 245800, 258000],
                    "notes": "金融/IT研发与高端外企拉高全社会薪资基数；但大量商场零售、保洁安保与餐饮零工月入多在4000-6000元之间。"
                },
                "housing": {
                    "avgPrice": [6698, 7039, 8253, 8115, 12364, 14290, 14503, 14061, 16420, 16787, 21500, 25910, 24866, 26890, 30677, 34094, 40970, 44100, 43200, 42500],
                    "priceToIncomeRatio": [16.8, 15.6, 16.4, 14.5, 19.5, 19.8, 17.8, 16.2, 16.8, 15.8, 17.8, 19.4, 17.2, 17.1, 18.2, 19.5, 22.8, 22.5, 21.0, 19.8],
                    "peakYear": 2022,
                    "notes": "全省/市统计局均价包含崇明、奉贤、金山等大批远郊新盘；若按市区内环/中环成熟住宅测算，中位数单价普遍在8-12万元/㎡，实际房价收入比超30倍。"
                }
            },
            "analogies": [
                {
                    "title": "咖啡师与投行精英的“同城房租”",
                    "text": "静安区一位月入5500元的精品咖啡师，在宝山共康租住一个9平米隔断间月租2200元，房租占其月收入整整 40%；而陆家嘴投行从业者月入5万元，同等或更优质居住开支占其收入仅不到10%，体现出生活成本占比的倒挂承受度。",
                    "basis": "2024年上海市服务业基层岗位抽样与中介挂牌合租租金调研"
                }
            ]
        },
        "河南": {
            "timeseries": {
                "years": years,
                "gdp": {
                    "total": [10587, 12363, 15012, 18019, 19480, 23092, 26931, 29599, 32191, 34938, 37010, 40472, 44553, 48822, 54259, 54997, 58887, 61345, 59132, 63580],
                    "perCapita": [11300, 13200, 16000, 19200, 20600, 24400, 28600, 31500, 34200, 37100, 39100, 42500, 46700, 50200, 56300, 55300, 59400, 62100, 60100, 64700],
                    "unit": "亿元 / 元/人",
                    "censusRevisions": [2008, 2013, 2018],
                    "notes": "四经普（2018）对全省数据进行了规范调优；郑州航空港富士康落地对全省外贸出口形成历史性跨越拉动。"
                },
                "employment": {
                    "registeredUnemployment": [3.6, 3.5, 3.4, 3.4, 3.4, 3.3, 3.2, 3.2, 3.2, 3.1, 3.1, 3.1, 3.0, None, None, None, None, None, None, None],
                    "surveyedUnemployment": [None, None, None, None, None, None, None, None, None, None, None, None, None, 5.2, 5.1, 5.6, 5.3, 5.6, 5.5, 5.4],
                    "methodBreakYear": 2018,
                    "avgWagePrivate": [11200, 12800, 14900, 17100, 19200, 22100, 25500, 28800, 32100, 35500, 38800, 42100, 45500, 49200, 52800, 55200, 58500, 60800, 62900, 65200],
                    "avgWageNonPrivate": [17200, 19800, 23500, 27200, 31000, 35500, 40800, 46200, 51500, 57200, 63100, 69800, 77200, 85500, 93500, 99800, 105800, 110500, 115200, 120500],
                    "notes": "庞大的人口基数导致本地一般劳动力竞争充分，私营与非私营单位工资分化保持在1.8倍左右。"
                },
                "housing": {
                    "avgPrice": [1720, 1950, 2350, 2520, 2710, 2856, 3280, 3580, 3890, 4250, 4580, 4980, 5650, 6250, 6680, 6850, 6850, 6420, 6120, 5900],
                    "priceToIncomeRatio": [6.8, 6.9, 7.3, 7.1, 7.2, 7.0, 7.3, 7.2, 7.1, 7.0, 6.9, 6.8, 7.1, 7.3, 7.3, 7.1, 6.7, 5.9, 5.4, 5.0],
                    "peakYear": 2020,
                    "notes": "省会郑州主城区房价曾高达1.4-1.8万元/㎡，历经2021-2024年市场调整后回落至1.0-1.2万元/㎡，县城普遍在3500-4800元/㎡。"
                }
            },
            "analogies": [
                {
                    "title": "高考竞争强度的“数学具象”",
                    "text": "河南省每年高考考生超130万人，但省内仅有一所211工程大学（郑州大学），无985大学。河南考生考入清华北大的录取比例约为 万分之三，相当于在一个容纳3万人的大型体育场里，仅有最前排的9个人能拿到录取通知书。",
                    "basis": "历年全国各省高考报名人数与双一流高校分省录取计划统计测算"
                }
            ]
        },
        "西藏": {
            "timeseries": {
                "years": years,
                "gdp": {
                    "total": [248, 290, 343, 396, 441, 507, 606, 701, 808, 921, 1026, 1151, 1311, 1478, 1698, 1903, 2080, 2133, 2393, 2750],
                    "perCapita": [9000, 10400, 12100, 13900, 15300, 17300, 20000, 22900, 26000, 29200, 31900, 35200, 39300, 43400, 49200, 52100, 56800, 58400, 65500, 74500],
                    "unit": "亿元 / 元/人",
                    "censusRevisions": [2008, 2013, 2018],
                    "notes": "总体量在全国各省区中最小，但依托国家超级工程（川藏铁路、大型水电站）常年保持较高投资增幅。"
                },
                "employment": {
                    "registeredUnemployment": [4.1, 4.0, 3.9, 3.9, 3.8, 3.6, 3.5, 3.4, 3.3, 3.1, 2.9, 2.8, 2.6, None, None, None, None, None, None, None],
                    "surveyedUnemployment": [None, None, None, None, None, None, None, None, None, None, None, None, None, 4.8, 4.7, 5.2, 4.9, 5.1, 5.0, 4.9],
                    "methodBreakYear": 2018,
                    "avgWagePrivate": [13200, 15100, 17500, 20100, 22800, 26100, 30100, 34200, 38500, 42800, 47200, 51500, 55800, 60500, 65200, 68800, 72500, 75800, 79200, 82500],
                    "avgWageNonPrivate": [28500, 32800, 38500, 44800, 51200, 58500, 66800, 75500, 84500, 94200, 104500, 115800, 128500, 142500, 158200, 171500, 185200, 195800, 206500, 218500],
                    "notes": "高海拔特殊高原补贴制度使体制内非私营岗位薪酬名列全国前茅；广大农牧民家庭依靠国家政策性直补与草场补贴兜底。"
                },
                "housing": {
                    "avgPrice": [1820, 2050, 2350, 2520, 2680, 2761, 3150, 3480, 3890, 4320, 4890, 5350, 6120, 7050, 7980, 8650, 8950, 8620, 8350, 8200],
                    "priceToIncomeRatio": [7.5, 7.6, 7.8, 7.6, 7.5, 7.3, 7.5, 7.4, 7.4, 7.3, 7.3, 7.2, 7.4, 7.6, 7.8, 7.6, 7.4, 6.8, 6.2, 5.8],
                    "peakYear": 2021,
                    "notes": "拉萨核心区住宅价格受高海拔建材运输运费高昂拉动，商品住宅主要面向公职人员、涉藏商人与援藏干部家庭。"
                }
            },
            "analogies": [
                {
                    "title": "财政自给率的“比例透视”",
                    "text": "西藏地方一般公共预算收入约240亿元，而年财政预算支出超2500亿元。这意味着西藏每花出 100 元财政资金（用于修路、办学、看病与边疆基建），其中有 88 元 来自中央财政的直接转移支付和全国对口省市的无偿援助。",
                    "basis": "西藏自治区历年财政决算报告与中央转移支付决算公开表"
                }
            ]
        }
    }
    
    return deep_data

def generate_migration_data():
    """
    Top inter-provincial migration flow arcs from the 7th National Population Census (2020).
    """
    corridors = [
        {"from": "河南", "to": "广东", "volume": 245, "primary": "电子制造/服装/餐饮", "notes": "全国最大跨省劳动力输送通道之一"},
        {"from": "河南", "to": "浙江", "volume": 210, "primary": "民营轻工/电商仓储", "notes": "集中于杭州、宁波、金华"},
        {"from": "河南", "to": "江苏", "volume": 185, "primary": "机械装备/物流装配", "notes": "苏南昆山苏州核心"},
        {"from": "河南", "to": "北京", "volume": 135, "primary": "建筑/安保保洁/餐饮", "notes": "环京劳动力保障基石"},
        {"from": "四川", "to": "广东", "volume": 230, "primary": "电子厂/建筑工地/餐饮", "notes": "珠三角传统川籍劳务主力"},
        {"from": "四川", "to": "浙江", "volume": 155, "primary": "纺织/制鞋/机械", "notes": "温州台州集中"},
        {"from": "四川", "to": "重庆", "volume": 125, "primary": "双城经济圈日常通勤与流动", "notes": "成渝一体化高频往来"},
        {"from": "四川", "to": "新疆", "volume": 95, "primary": "棉田采收/油田/建筑", "notes": "传统‘川军闯新疆’通道"},
        {"from": "贵州", "to": "广东", "volume": 195, "primary": "电子装配/家电制造", "notes": "珠三角对口东西部扶贫协作"},
        {"from": "贵州", "to": "浙江", "volume": 140, "primary": "五金模具/日用品制造", "notes": "浙中金华绍兴主选地"},
        {"from": "湖南", "to": "广东", "volume": 380, "primary": "电子制造业/服务业/创业", "notes": "全国单一通道流向之最（‘广东南大门’）"},
        {"from": "安徽", "to": "江苏", "volume": 290, "primary": "先进制造业/建筑市政", "notes": "长三角苏皖紧密劳动力互补"},
        {"from": "安徽", "to": "浙江", "volume": 245, "primary": "民营经济/外卖快递", "notes": "杭州浙北核心来源"},
        {"from": "安徽", "to": "上海", "volume": 230, "primary": "家政护理/商贸流通/医疗", "notes": "上海市第一大外来人口来源省"},
        {"from": "江西", "to": "广东", "volume": 260, "primary": "电子加工/玩具服装", "notes": "赣深高铁打通两小时务工圈"},
        {"from": "江西", "to": "浙江", "volume": 175, "primary": "纺织印染/皮革五金", "notes": "义乌绍兴集中"},
        {"from": "广西", "to": "广东", "volume": 320, "primary": "电子流水线/餐饮零售", "notes": "粤桂两省地缘相连、语言相通"},
        {"from": "湖北", "to": "广东", "volume": 220, "primary": "服装定制/精密制造", "notes": "广州海珠‘湖北村’纺织产业群"},
        {"from": "黑龙江", "to": "辽宁", "volume": 85, "primary": "重工装备/商贸/教育", "notes": "东北区域内部南向阶梯流动"},
        {"from": "黑龙江", "to": "山东", "volume": 78, "primary": "寻根回迁/港口机械", "notes": "历史‘闯关东’的反向流动"},
        {"from": "黑龙江", "to": "海南", "volume": 45, "primary": "候鸟旅居/养老服务/旅游", "notes": "‘东北第四省’三亚现象"},
        {"from": "河北", "to": "北京", "volume": 280, "primary": "跨城通勤/市政环卫/基础教育", "notes": "北三县燕郊跨省‘睡城’日常通勤"}
    ]
    return corridors

def main():
    provinces = generate_provinces()
    deep_dive = generate_deep_dive_data()
    migration = generate_migration_data()
    
    # Write provinces-data.js
    with open("china-geoecon-pulse/public/js/data/provinces-data.js", "w", encoding="utf-8") as f:
        f.write("// provinces-data.js\n// 全国 34 个省级行政区标准化地理经济与民生基础数据\n")
        f.write(f"export const PROVINCES_DATA = {json.dumps(provinces, ensure_ascii=False, indent=2)};\n")
    print(f"Generated provinces-data.js with {len(provinces)} provinces.")
    
    # Write deep-dive-data.js
    with open("china-geoecon-pulse/public/js/data/deep-dive-data.js", "w", encoding="utf-8") as f:
        f.write("// deep-dive-data.js\n// 8 大代表性地区 20 年时序序列（GDP/就业/房地产）、生活场景类比与争议现实挑战\n")
        f.write(f"export const DEEP_DIVE_DATA = {json.dumps(deep_dive, ensure_ascii=False, indent=2)};\n")
    print(f"Generated deep-dive-data.js with {len(deep_dive)} deep-dive profiles.")
    
    # Write migration-data.js
    with open("china-geoecon-pulse/public/js/data/migration-data.js", "w", encoding="utf-8") as f:
        f.write("// migration-data.js\n// 第七次全国人口普查全国主要跨省人口流动廊道（万人）\n")
        f.write(f"export const MIGRATION_FLOWS = {json.dumps(migration, ensure_ascii=False, indent=2)};\n")
    print(f"Generated migration-data.js with {len(migration)} migration corridors.")

if __name__ == '__main__':
    main()
