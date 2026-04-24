# dbGIST

dbGIST 是一个面向胃肠道间质瘤（gastrointestinal stromal tumor, GIST）的多组学数据库和在线分析平台。

在线网站：

```text
https://www.dbgist.com/
```

网站可以直接在浏览器里交互式分析数据，也提供统一 API，方便在 R、Python、Shell、服务器脚本或其他程序中批量查询、获取结果、下载结果表格。

## 一句话说明

如果你只是想看图和交互式分析，直接打开网站使用即可。

如果你想批量分析很多基因、把结果接入自己的程序、或者下载 CSV/XLSX 表格，就使用 API：

```text
https://www.dbgist.com/api/v1
```

## 支持的模块

| 模块 | API 名称 | 输入示例 | 主要功能 |
|---|---|---|---|
| 转录组 | `transcriptomics` | `KIT`, `MCM7` | 基因存在性检查、概览、临床相关、生存分析、药物反应 |
| 非编码 RNA | `noncoding` | miRNA/circRNA/lncRNA ID | 特征检查、概览、临床相关、药物反应 |
| 蛋白组 | `proteomics` | gene/protein symbol | 特征检查、概览、临床相关、生存分析、药物反应 |
| 磷酸化蛋白组 | `phosphoproteomics` | phosphosite 或 gene symbol | 特征检查、概览、临床相关、生存分析 |
| 单细胞 | `singlecell` | gene symbol | 特征检查、概览、按数据集分析、异步任务 |

## API 基础信息

API 根地址：

```text
https://www.dbgist.com/api/v1
```

所有 JSON 返回都采用统一结构：

```json
{
  "ok": true,
  "module": "transcriptomics",
  "endpoint": "summary",
  "data": {},
  "error": null,
  "meta": {
    "request_id": "每次请求自动生成",
    "version": "v1",
    "generated_at": "返回生成时间"
  }
}
```

字段含义：

| 字段 | 含义 |
|---|---|
| `ok` | 是否成功，成功为 `true`，失败为 `false` |
| `module` | 使用的是哪个模块 |
| `endpoint` | 调用的是哪个接口 |
| `data` | 真正的分析结果 |
| `error` | 出错时的错误信息；成功时为 `null` |
| `meta` | 请求 ID、版本、生成时间等信息 |

程序里推荐先判断 `ok`，再读取 `data`。

## 查看 API 是否在线

```bash
curl -s 'https://www.dbgist.com/api/v1/health'
```

查看所有模块能力：

```bash
curl -s 'https://www.dbgist.com/api/v1/modules'
```

查看某个模块是否准备好，例如转录组：

```bash
curl -s 'https://www.dbgist.com/api/v1/transcriptomics/ready'
```

## 常用接口一览

下面的 `{module}` 可以替换成：

```text
transcriptomics
noncoding
proteomics
phosphoproteomics
singlecell
```

| 方法 | 接口 | 用途 |
|---|---|---|
| `GET` | `/api/v1/{module}/health` | 查看模块是否在线 |
| `GET` | `/api/v1/{module}/ready` | 查看数据和分析函数是否已加载 |
| `GET` | `/api/v1/{module}/capabilities` | 查看模块支持哪些分析 |
| `POST` | `/api/v1/{module}/features/check` | 检查一个或多个基因/特征是否存在 |
| `POST` | `/api/v1/{module}/summary` | 获取某个特征的概览结果 |
| `POST` | `/api/v1/{module}/analysis/clinical` | 临床相关分析 |
| `POST` | `/api/v1/{module}/analysis/survival` | 生存分析，部分模块支持 |
| `POST` | `/api/v1/{module}/analysis/drug-response` | 药物反应/耐药分析，部分模块支持 |

## 例子 1：检查基因是否能分析

这个接口适合批量检查基因是否在数据库中存在。

```bash
curl -s \
  -H 'Content-Type: application/json' \
  -d '{"features":["MCM7","KIT","NO_SUCH_GENE"]}' \
  'https://www.dbgist.com/api/v1/transcriptomics/features/check'
```

返回结果中重点看：

| 字段 | 含义 |
|---|---|
| `gene` | 查询的基因 |
| `available` | 是否可分析 |
| `datasets` | 该基因出现在哪些数据集中 |

结果示意：

```json
{
  "ok": true,
  "data": {
    "results": [
      {
        "gene": "MCM7",
        "available": true,
        "datasets": ["GSE8167", "GSE14755", "GSE15966"]
      },
      {
        "gene": "NO_SUCH_GENE",
        "available": false,
        "datasets": []
      }
    ]
  }
}
```

## 例子 2：获取一个基因的概览结果

```bash
curl -s \
  -H 'Content-Type: application/json' \
  -d '{"feature":"MCM7"}' \
  'https://www.dbgist.com/api/v1/transcriptomics/summary'
```

`summary` 适合作为第一步，因为它会告诉你这个基因是否存在、出现在哪些数据集、是否有临床相关、生存分析或药物反应结果。

常见结果字段：

| 字段 | 含义 |
|---|---|
| `available` | 该特征是否可分析 |
| `datasets` | 匹配到的数据集 |
| `clinical_associations` | 可进行的临床相关分析 |
| `survival` | 生存分析摘要 |
| `drug_resistance` | 药物反应/耐药摘要 |

## 例子 3：临床相关分析

```bash
curl -s \
  -H 'Content-Type: application/json' \
  -d '{"feature":"MCM7"}' \
  'https://www.dbgist.com/api/v1/transcriptomics/analysis/clinical'
```

转录组模块中，临床相关分析通常包括：

| 临床变量 | 说明 |
|---|---|
| `Risk` | 风险分级 |
| `Mutation_ID` | 突变类型 |
| `Age` | 年龄 |
| `Site` | 肿瘤部位 |
| `Gender` | 性别 |
| `Stage` | 分期 |
| `Tumor_size` | 肿瘤大小 |
| `Grade` | 分级 |
| `Metastatic_Primary` | 原发/转移状态 |

JSON 结果中可能包含图片的 base64 数据。如果只需要整理好的表格，建议使用下面的 `format=csv` 或 `format=xlsx` 导出。

## 例子 4：生存分析

```bash
curl -s \
  -H 'Content-Type: application/json' \
  -d '{"feature":"MCM7","type":"OS","cutoff":"Auto"}' \
  'https://www.dbgist.com/api/v1/transcriptomics/analysis/survival'
```

请求参数：

| 参数 | 示例 | 说明 |
|---|---|---|
| `feature` | `MCM7` | 要分析的基因/蛋白/特征 |
| `type` | `OS` 或 `PFS` | 生存类型 |
| `cutoff` | `Auto`, `Median`, `Mean` | 高低表达分组方式 |

结果中常见统计字段：

| 字段 | 含义 |
|---|---|
| `dataset` | 实际用于分析的数据集 |
| `hazard_ratio` | Cox 模型 HR |
| `p_value` | p 值 |
| `ci_lower`, `ci_upper` | 95% 置信区间 |
| `n_high`, `n_low` | 高表达组/低表达组样本数 |

## 例子 5：药物反应/耐药分析

```bash
curl -s \
  -H 'Content-Type: application/json' \
  -d '{"feature":"MCM7"}' \
  'https://www.dbgist.com/api/v1/transcriptomics/analysis/drug-response'
```

转录组药物反应分析目前主要围绕 Imatinib response。接口会在有表达矩阵和药物反应标签的数据集中进行匹配分析。

结果中常见字段：

| 字段 | 含义 |
|---|---|
| `dataset` | 实际用于分析的数据集 |
| `matched_samples` | 表达数据和药物反应标签成功匹配的样本数 |
| `auc` | ROC AUC |
| `groups.Sensitive` | 导出表格中的敏感组样本数 |
| `groups.Resistant` | 导出表格中的耐药组样本数 |

## 下载结果表格

API 默认返回 JSON。如果想直接下载表格，在同一个接口后面加：

```text
?format=csv
```

或：

```text
?format=xlsx
```

支持导出的接口：

| 接口 | CSV | XLSX |
|---|---:|---:|
| `/summary` | 支持 | 支持 |
| `/features/check` | 支持 | 支持 |
| `/analysis/clinical` | 支持 | 支持 |
| `/analysis/survival` | 支持 | 支持 |
| `/analysis/drug-response` | 支持 | 支持 |

导出的表格会自动去掉很大的图片/base64 字段，只保留更适合表格整理的字段，例如：

```text
dataset
status
hazard_ratio
p_value
auc
matched_samples
groups.Sensitive
groups.Resistant
error
```

### 下载药物反应结果为 XLSX

```bash
curl -L -o MCM7_drug_response.xlsx \
  -H 'Content-Type: application/json' \
  -d '{"feature":"MCM7"}' \
  'https://www.dbgist.com/api/v1/transcriptomics/analysis/drug-response?format=xlsx'
```

### 下载生存分析结果为 CSV

```bash
curl -L -o MCM7_survival.csv \
  -H 'Content-Type: application/json' \
  -d '{"feature":"MCM7","type":"OS","cutoff":"Auto"}' \
  'https://www.dbgist.com/api/v1/transcriptomics/analysis/survival?format=csv'
```

### 批量检查基因并下载 CSV

```bash
curl -L -o transcriptomics_feature_check.csv \
  -H 'Content-Type: application/json' \
  -d '{"features":["MCM7","KIT","NO_SUCH_GENE"]}' \
  'https://www.dbgist.com/api/v1/transcriptomics/features/check?format=csv'
```

## Python 使用示例

获取 JSON 结果：

```python
import requests

base = "https://www.dbgist.com/api/v1"

payload = {
    "feature": "MCM7",
    "type": "OS",
    "cutoff": "Auto"
}

res = requests.post(
    f"{base}/transcriptomics/analysis/survival",
    json=payload,
    timeout=120
)

obj = res.json()

if obj["ok"]:
    print(obj["data"]["statistics"])
else:
    print(obj["error"])
```

下载 XLSX：

```python
import requests

url = "https://www.dbgist.com/api/v1/transcriptomics/analysis/drug-response?format=xlsx"

res = requests.post(url, json={"feature": "MCM7"}, timeout=120)
res.raise_for_status()

with open("MCM7_drug_response.xlsx", "wb") as f:
    f.write(res.content)
```

## R 使用示例

获取 JSON 结果：

```r
library(httr)
library(jsonlite)

base <- "https://www.dbgist.com/api/v1"

res <- POST(
  paste0(base, "/transcriptomics/analysis/survival"),
  body = list(feature = "MCM7", type = "OS", cutoff = "Auto"),
  encode = "json",
  timeout(120)
)

obj <- content(res, as = "parsed", type = "application/json")

if (isTRUE(obj$ok)) {
  print(obj$data$statistics)
} else {
  print(obj$error)
}
```

下载 CSV：

```r
library(httr)

url <- "https://www.dbgist.com/api/v1/transcriptomics/features/check?format=csv"

res <- POST(
  url,
  body = list(features = c("MCM7", "KIT", "NO_SUCH_GENE")),
  encode = "json",
  write_disk("transcriptomics_feature_check.csv", overwrite = TRUE),
  timeout(120)
)

stop_for_status(res)
```

## 推荐使用流程

实际使用时，可以按下面顺序：

1. 先用 `features/check` 检查基因或特征是否存在。
2. 再用 `summary` 看这个特征有哪些可用分析。
3. 根据需要调用 `clinical`、`survival` 或 `drug-response`。
4. 需要整理表格时，在接口后加 `?format=csv` 或 `?format=xlsx`。

## 结果解释注意事项

- `data.datasets` 表示该基因/特征在哪些数据集中存在，不一定代表每个下游分析都使用了所有这些数据集。
- 部分临床分析沿用原始 Shiny 分析函数，会按临床变量使用预设数据集组合。
- 生存分析和药物反应分析在可识别时会返回实际使用的数据集字段，例如 `dataset`。
- 临床分析 JSON 中可能包含图片数据；表格导出会去除大型图片/base64 字段。
- 如果模块不支持某类分析，API 会返回结构化错误，`ok=false`，并在 `error` 中说明原因。

## 本地开发

安装依赖：

```bash
npm install
```

启动开发环境：

```bash
npm run dev
```

构建生产版本：

```bash
npm run build
```

## 联系与引用

如果在研究中使用 dbGIST，请引用 dbGIST 或相关论文。

问题反馈和功能建议可以通过 GitHub Issues 提交。
