# creative-design

一个面向 Harness Agent（如 Kimi Code、Claude Code、DSH 等）的 Agent Skill：把**单个 UI 组件**的用户痛点转化为可比较、可溯源、可迭代的设计方向。

每轮探索共享同一个 Before 基线，逐案制作、验证和交付**三个独立的 After 原型**，每个原型附带完整的设计回放（边探索边留证，可逐步回放设计演进）。

## 它做什么

- 先判断范围：只受理单个 UI 组件，拒绝整页、跨组件流程和产品级需求；
- 语境先于巧思：先判断 B 端还是 C 端、项目是否已有设计系统；两者的可用性权重不同，B 端求效率，C 端求可学性与满意度；系统规则高于通用经验；
- 洞察先于参考：先建立痛点模型和原点假设，再多源检索（邻近证据、跨域类比、原点推演三类来源）；
- 创造而非复制：从案例中提取机制及其成立条件，针对当前场景重新设计；
- 边探索边留证：用内置的 Design Replay 记录器保存每一步的设计意图、画面和判断；
- 探索与落地分开：探索产物只写入 `.artifacts/creative-design/`，仅在用户明确「选定并落地」后才修改产品代码。

详细工作方式见 [SKILL.md](SKILL.md)；设计语境判断与 B 端原则见 [design.md](design.md)。

## 目录结构

```
SKILL.md                    # Skill 入口（渐进式披露的主文件）
design.md                   # 设计语境：B 端 / C 端判定、八条原则及其依据强度
references/
├── review-board.md         # 方案板与反馈格式
├── evidence.md             # 多源探索与取证规则
├── review-board.html       # 单案 HTML 模板
├── overview.html           # 总览 HTML 模板
└── design-replay.mjs       # Design Replay 记录器（需要 Node.js）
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

安装后直接向 Agent 描述要探索的组件即可，例如：

> 帮我探索这个文件上传控件的设计巧思

Agent 会先确认范围、写出语境卡（设计系统 · B/C 端判定 · 不可违反清单），然后按「简报 → 检索 → 三个 After 原型 → 设计回放 → 反馈迭代」的流程推进。迭代指令（发散、收敛、重试、组合）和「选定并落地」都可以直接在对话中提出。

## 环境要求

- Agent 需具备网络搜索与网页抓取工具（如 `WebSearch` / `FetchURL`），用于外部案例核验；
- 交互观察与截图需要浏览器或电脑操作工具；
- `references/design-replay.mjs` 需要 Node.js 运行时。

## 依据强度

这个 Skill 会先判断设计语境（[design.md](design.md)），再按该语境的原则推演。这些原则**不是每条都有同等分量**，所以逐条标了依据强度，用来区分「可以直接拿去验收」和「只是我的判断」：

| 档位 | 含义 | 用法 |
|---|---|---|
| **A · 规范** | 有标准或权威研究原文支撑，已打开核验 | 可直接作为验收条件；被质疑时给链接 |
| **B · 惯例** | 行业广泛采用，但无单一权威出处 | 作为强建议；跨产品时说明是惯例 |
| **C · 推断** | 经验或推理结论，尚无外部验证 | 只作待验证假设，落地前需实测 |

当前分布：八条原则中 A 四条（可预测、状态完整、可访问性、危险操作分离）、B 两条、C 两条（效率优先、密度由任务决定）。

**为什么要有这一列**：写作时最容易把「我的判断」写成「业界共识」。标注之后，读的人知道哪几条能拿去跟人争，哪几条应该先测再用。

## License

[MIT](LICENSE)
