# client/data

干员数据目录，`operators.json` 由前端通过 `fetch` 异步加载。

## 文件结构

```json
{
  "meta": { "source": "数据来源说明", "note": "数据口径与声明", "updated": "2026-12-25", "count": 36 },
  "operators": [
    {
      "id": "silverash",
      "name": "银灰",
      "nameEn": "SilverAsh",
      "rarity": 6,
      "class": "近卫",
      "tags": ["输出", "支援"],
      "stats": { "hp": 2560, "atk": 713, "def": 397, "res": 10, "dp": 18, "block": 2, "redeploy": 70 }
    }
  ]
}
```

## 字段说明

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string | 唯一标识（英文小写、无空格） |
| name | string | 干员中文名 |
| nameEn | string | 干员英文名 |
| rarity | number | 星级（2～6） |
| class | string | 职业：先锋 / 近卫 / 重装 / 狙击 / 术师 / 医疗 / 辅助 / 特种 |
| tags | string[] | 定位标签：输出 / 防护 / 治疗 / 支援 / 费用回复 / 削弱 / 控场 / 快速复活 / 位移 |
| stats.hp | number | 生命值 |
| stats.atk | number | 攻击力 |
| stats.def | number | 防御力 |
| stats.res | number | 法术抗性 |
| stats.dp | number | 部署费用 |
| stats.block | number | 阻挡数 |
| stats.redeploy | number | 再部署时间（秒） |

## 数据覆盖

- 共 36 名干员，覆盖 8 个职业（先锋 5、近卫 4、重装 6、狙击 6、术师 5、医疗 4、辅助 3、特种 3）与 2～6 星；
- 标签覆盖：输出 / 防护 / 治疗 / 支援 / 费用回复 / 削弱 / 控场 / 快速复活 / 位移。

## 数据说明

- 干员名单与定位参考 PRTS.wiki 等公开社区资料整理；
- **属性数值为学习用示例数据，非游戏内精确数值**，口径为精二满级、无信赖、无潜能；如需精确数据请以 PRTS.wiki 为准；
- 仅用于课程学习与交流，非商用。
