# WordGen v0.5.1-ds — Complex Chinese Word Showcase

Interactive GitHub Pages gallery: **https://kiddddd1218.github.io/word-gen-demo/**

Showcases **14 complex real-world Dev 50 cases** (zero trivial cases, zero Blind OfficeVal cases) produced by `deepseek-v4.1-flash-1214` (`thinking=enabled`, native Python/OOXML tools) with side-by-side comparison and direct `.docx` downloads for **`v0.5.1-ds`** vs **`v0.4.2-ds`**:

- **S1 — Complex Long-Form & Formal Print (5):**
  - `dcn011` (65p, 31k words, SCM 招标文件 — Fix #4 monochrome B&W print vs v0.4.2 blue headers)
  - `dcn012` (54p, 26k words, 高端住宅物业管理投标文件 — Fix #3 `不少于8000字` + Fix #4 + TOC)
  - `dcn015` (30p, 12k words, 服装店转让合同 — **Fix #1: 0 tall/corrupt rows vs v0.4.2's 2 tall rows [max 311.9pt]**)
  - `dcn018` (26p, 13.1k total / 9.8k body words, 教育咨询师工作手册 — Fix #3 `约10000字` exact scoping)
  - `dcn019` (23p, 17.7k words, 大气污染控制多目标优化开题报告 — `GSB=G`)
- **S2 — Complex Multi-File Excel Joins & Synthesis (3):**
  - `dcn063` (17p, multi-sheet Excel 计件工资核算与生产质量分析报告 — `GSB=G`)
  - `dcn056` (19p, 4份月报整合季度采购/库存/成本/质量分析报告 — `GSB=G`)
  - `dcn057` (19p, 4份方案融合破冰活动全流程方案与物料清单 — `GSB=G`)
- **S3 — Complex OOXML Surgery, Visual-Ref Edits & Multi-File Integration (6):**
  - `dcn089` (10p, 2 `.docx` 按论文格式注释批量改造 + 目录重建 — `GSB=G`)
  - `dcn087` (16p, `.docx` + 参考图 跨页长表续表头 + “续下页”)
  - `dcn088` (4p, 9张表格 三线表按文末示例批量改样式 — `GSB=G`)
  - `dcn135` (19p, 12份劳动合同汇总通用合同模板 — Fix #4 formal B&W)
  - `dcn136` (21p, 5份 Excel+说明 项目收支校验与风险评估报告)
  - `dcn137` (20p, 胜业电气年报 PDF 前五大客户/供应商集中度分析 — `GSB=G`)

## Key v0.5.1-ds Dev 50 Compliance Checks
- Tall / corrupt rows (`>720pt` / `180–720pt`): **0 / 0**
- Formal printable monochrome flags: **0 / 9** (vs 5 / 9 in v0.4.2-ds)
- Non-formal monochrome leak: **1 / 41** (down from 19 / 37 in v0.5.0-ds)
- Explicit word-count targets: **5 / 5**
- Unupdated TOC / mismatch / formatting glitches: **0 / 50**
