# creative-design

一个面向 Harness Agent（如 Kimi Code、Claude Code、DSH 等）的 B 端设计探索 Skill。把**单个 B 端 UI 组件或一项业务模块任务**中的用户痛点转化为可比较、可溯源、可迭代的设计方向。

每轮探索共享同一个 Before 基线，逐案制作和验证，默认交付**三个独立的 After 原型**。

## 它做什么

- 聚焦 B 端，按任务判断范围。支持单个组件，以及多个部件共同完成一项任务的业务模块。明确的 C 端及其他非 B 端需求直接拒绝。B 端的整页、多个独立任务和跨页业务流程需先收窄范围。
- 语境先于巧思。识别已有设计系统、目标用户、任务频率和失败代价，围绕效率、可预测性与任务成功率进行设计。系统规则优先于通用经验。
- 洞察先于参考：先建立痛点模型和原点假设，再多源检索（邻近证据、跨域类比、原点推演三类来源）；
- 创造而非复制：从案例中提取机制及其成立条件，针对当前场景重新设计；
- **11-Star Design Experience**：在原型定型前，用原例截图、短片或轻量试作让关键取舍可见。需要你判断时，等你回复或委托 Agent 判断后再完善受影响的部分。交付时指出反馈改变了哪项设计。
- 探索与落地分开：探索产物只写入 `.artifacts/creative-design/`，仅在用户明确「选定并落地」后才修改产品代码。

详细工作方式见 [SKILL.md](SKILL.md)；设计语境判断与 B 端原则见 [design.md](design.md)。

## 目录结构

```
SKILL.md                    # Skill 入口（渐进式披露的主文件）
design.md                   # B 端设计语境、八条原则及其依据强度
references/
├── module.md               # B 端模块的任务边界、共享状态与验收
├── review-board.md         # 方案板与反馈格式
├── evidence.md             # 多源探索与取证规则
├── review-board.html       # 单案 HTML 模板
├── design-questions.html   # 视觉提问 HTML 模板
└── overview.html           # 总览 HTML 模板
```

## 安装

本仓库即 Skill 本体（`SKILL.md` 位于仓库根目录）。把整个仓库放到 Agent 的 Skill 加载目录下即可，目录名保持 `creative-design`：

**Kimi Code**

```sh
# 用户级（所有项目可用）
git clone https://github.com/ZhenhangTung/creative-design ~/.agents/skills/creative-design

# 项目级（仅当前项目可用）
git clone https://github.com/ZhenhangTung/creative-design <your-project>/.agents/skills/creative-design
```

**Claude Code**

```sh
git clone https://github.com/ZhenhangTung/creative-design ~/.claude/skills/creative-design   # 用户级
git clone https://github.com/ZhenhangTung/creative-design <your-project>/.claude/skills/creative-design   # 项目级
```

其他遵循 Agent Skills 规范的 Harness 同理：将本仓库内容复制到该 Harness 的 Skill 目录中名为 `creative-design` 的子目录。

## 使用

可从一个 B 端组件开始，也可以给出一项需要多个部件协作的 B 端任务。

> 帮我探索企业知识库后台的文件上传控件，有哪些设计巧思？

> 分析师切换时间范围后，经常看错图中的对比基准。帮我探索时间控件、图表和图例怎样配合，让变化容易核对。

模块模式沿用一份简报、一份基线，默认比较三个完整方案。具体部件、联动规则和验收条件由当前任务决定。详见[模块探索与验收](references/module.md)。

Agent 会先确认范围与语境，再从简报推进到检索和试作。如果发现需要你参与的取舍，它会在当轮带着视觉参考或试作发问，根据你的回答推进设计。例如「上传时可以逐项取消，也可以整批重试。看完这两个小样，你们的用户平时更需要逐项修正，还是一次处理整批？」发散、收敛、重试、组合与「选定并落地」都可以在对话中提出。

如果你给的是网页 URL，Agent 会优先用 Browser Use 或 Computer Use 打开原链接，实际走查相关任务的入口、操作路径和结果。过程中遇到会影响方案的业务规则或体验取舍，可以根据实际页面与你确认。详见[参考页面走查](references/evidence.md#用户提供的页面-url)。

## 环境要求

- Agent 需具备网络搜索与网页抓取工具（如 `WebSearch` / `FetchURL`），用于外部案例核验；
- 交互观察与截图需要浏览器或电脑操作工具。

## 依据强度

这个 Skill 会先判断设计语境（[design.md](design.md)），再结合具体任务应用 B 端设计原则。这些原则**不是每条都有同等分量**，所以逐条标了依据强度，用来区分「可以直接拿去验收」和「只是我的判断」：

| 档位 | 含义 | 用法 |
|---|---|---|
| **A · 规范** | 有标准或权威研究原文支撑，已打开核验 | 可直接作为验收条件；被质疑时给链接 |
| **B · 惯例** | 行业广泛采用，但无单一权威出处 | 作为强建议；跨产品时说明是惯例 |
| **C · 推断** | 经验或推理结论，尚无外部验证 | 只作待验证假设，落地前需实测 |

当前分布：八条原则中 A 四条（可预测、状态完整、可访问性、危险操作分离）、B 两条、C 两条（效率优先、密度由任务决定）。

**为什么要有这一列**：写作时最容易把「我的判断」写成「业界共识」。标注之后，读的人知道哪几条能拿去跟人争，哪几条应该先测再用。

## 开发验证

[模块回归用例](tests/module-cases.md)覆盖业务范围、模块状态及人工协作。方案板的 DOM 测试可使用 Node.js 22.13+ 和临时安装的 jsdom 运行，使用 Skill 本身无需安装这些依赖。

```sh
test_deps=$(mktemp -d)
npm install --prefix "$test_deps" --no-save jsdom@29.1.1
NODE_PATH="$test_deps/node_modules" node --test tests/*.test.cjs
```

## License

[MIT](LICENSE)
