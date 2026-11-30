# creative-design

一个面向 Harness Agent（如 Kimi Code、Claude Code、DSH 等）的 Agent Skill：把**单个 UI 组件**的用户痛点转化为可比较、可溯源、可迭代的设计方向。

每轮探索共享同一个 Before 基线，逐案制作、验证和交付**三个独立的 After 原型**，每个原型附带完整的设计回放（边探索边留证，可逐步回放设计演进）。

## 它做什么

- 先判断范围：只受理单个 UI 组件，拒绝整页、跨组件流程和产品级需求；
- 洞察先于参考：先建立痛点模型和原点假设，再多源检索（邻近证据、跨域类比、原点推演三类来源）；
- 创造而非复制：从案例中提取机制及其成立条件，针对当前场景重新设计；
- 边探索边留证：用内置的 Design Replay 记录器保存每一步的设计意图、画面和判断；
- 探索与落地分开：探索产物只写入 `.artifacts/creative-design/`，仅在用户明确「选定并落地」后才修改产品代码。

详细工作方式见 [SKILL.md](SKILL.md)。

## 目录结构

```
SKILL.md                    # Skill 入口（渐进式披露的主文件）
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
git clone https://github.com/<your-org>/creative-design ~/.agents/skills/creative-design

# 项目级（仅当前项目可用）
git clone https://github.com/<your-org>/creative-design <your-project>/.agents/skills/creative-design
```

**Claude Code**

```sh
git clone https://github.com/<your-org>/creative-design ~/.claude/skills/creative-design   # 用户级
git clone https://github.com/<your-org>/creative-design <your-project>/.claude/skills/creative-design   # 项目级
```

其他遵循 Agent Skills 规范的 Harness 同理：将本仓库内容复制到该 Harness 的 Skill 目录中名为 `creative-design` 的子目录。

## 使用

安装后直接向 Agent 描述要探索的组件即可，例如：

> 帮我探索这个文件上传控件的设计巧思

Agent 会先确认范围，然后按「简报 → 检索 → 三个 After 原型 → 设计回放 → 反馈迭代」的流程推进。迭代指令（发散、收敛、重试、组合）和「选定并落地」都可以直接在对话中提出。

## 环境要求

- Agent 需具备网络搜索与网页抓取工具（如 `WebSearch` / `FetchURL`），用于外部案例核验；
- 交互观察与截图需要浏览器或电脑操作工具；
- `references/design-replay.mjs` 需要 Node.js 运行时。

## License

[MIT](LICENSE)
