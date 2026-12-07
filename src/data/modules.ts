// ============================================================
// 模块与项目数据 —— "内容展示"栏目的全部内容都在这里
// 想加模块 / 加项目 / 写作业正文？只改这一个文件，无需动任何组件
// ============================================================

/** 项目（某个模块下的一篇内容） */
export interface Project {
  id: string // 项目 id，会出现在网址里：/works/模块id/项目id
  name: string // 项目名称（显示在目录页和标题上）
  content: string // 正文，支持 Markdown 格式
  demo?: string // 可选：交互演示页地址（文件放在 public/ 下），有值时在书页下方嵌入
}

/** 模块（内容展示页里的一大类） */
export interface Module {
  id: string // 模块 id，会出现在网址里：/works/模块id
  name: string // 模块名称（显示在模块列表上）
  icon: 'book' | 'locked' // 图标：book=书本（正常模块），locked=锁（待解锁模块）
  locked: boolean // true = 待解锁模块（灰色展示，不可进入）
  projects: Project[] // 该模块下的项目列表，空数组 [] 表示暂无内容
}

// ── 改这里：模块列表、模块名称、项目内容都会随之改变 ─────────
// 想加新模块？在数组末尾照格式加一个大括号块即可
export const modules: Module[] = [
  {
    id: 'homework',
    name: '作业展示',
    icon: 'book',
    locked: false,
    // ── 改这里：这个模块下显示的项目会随之改变 ──────────────
    projects: [
      {
        id: 'ai-agent-log',
        name: 'AI Agent 使用记录',
        // 正文支持 Markdown，用反引号包裹，可换行书写
        content: `
## 使用的 Agent

**TraeCodeCN**

## 用途

制作个人网站。

## 过程

用其他 AI 生成提示词，让 Trae 执行。

## 效果

成功运行并访问。
        `,
      },
      {
        id: 'xor-network',
        name: 'XOR 神经网络代码演示',
        // 正文支持 Markdown；demo 指向 public/xor-visualizer.html（正文下方嵌入交互演示）
        content: `
## 作业目标

用 PyTorch 实现的 2-2-1 的 Sigmoid 网络，把 XOR 的四个样本全部分对：00→0、01→1、10→1、11→0。

XOR 是线性不可分的——一条直线无论怎么摆，都会分错一个点。所以必须加一层隐藏层，把输入映射到新的空间之后再分类。

## 网络结构

- 输入层 2 个神经元：x1、x2
- 隐藏层 2 个神经元：h1、h2（sigmoid 激活）
- 输出层 1 个神经元：输出 0～1 的概率，≥0.5 判为 1
- 损失函数：binary_cross_entropy_with_logits，直接接收原始分数，内部再做 sigmoid
- 优化器：Adam，学习率 0.03，训练 300 轮
- 用 torch.manual_seed(7) 固定随机种子，float64 保证数值稳定

## 代码实现

\`\`\`python
"""Train a 2-2-1 sigmoid network to classify the four XOR samples."""

import torch
import torch.nn.functional as F


torch.manual_seed(7)
torch.set_default_dtype(torch.float64)

# ① 张量：x 的四行依次是 00、01、10、11；两列分别是 x1、x2。
# target 每行一个 XOR 正确答案：00→0，01→1，10→1，11→0。
x = torch.tensor(
    [[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]],
    dtype=torch.float64,
)
target = torch.tensor([[0.0], [1.0], [1.0], [0.0]], dtype=torch.float64)

# ② 模型：Parameter 表示可学习的连接权重 W、v 和偏置 b。
# W 从两个输入连向两个隐藏单元；v 从隐藏层连向一个输出。
W = torch.nn.Parameter(torch.tensor([[2.0, -2.0], [-2.0, 2.0]]))
b_hidden = torch.nn.Parameter(torch.tensor([-1.0, -1.0]))
v = torch.nn.Parameter(torch.tensor([[3.0], [3.0]]))
b_output = torch.nn.Parameter(torch.tensor([-2.5]))

parameters = [W, b_hidden, v, b_output]
optimizer = torch.optim.Adam(parameters, lr=0.03)

for epoch in range(1, 301):
    optimizer.zero_grad(set_to_none=True)
    hidden = torch.sigmoid(x @ W + b_hidden)  # 每例两个隐藏值
    logits = hidden @ v + b_output  # 每例一个原始输出分数
    loss = F.binary_cross_entropy_with_logits(logits, target)  # ③ 损失
    loss.backward()  # ④ 梯度写入各参数的 .grad
    optimizer.step()  # ⑤ Adam 读取梯度并更新参数

with torch.no_grad():
    hidden = torch.sigmoid(x @ W + b_hidden)
    final_logits = hidden @ v + b_output
    final_loss = F.binary_cross_entropy_with_logits(final_logits, target)
    probabilities = torch.sigmoid(final_logits)  # 0～1 的概率
    predictions = (probabilities >= 0.5).to(torch.int64)
    correct = torch.all(predictions == target.to(torch.int64)).item()

print(f"epoch={epoch}, loss={final_loss.item():.4f}")
print("x1 x2 | target | hidden (h1, h2) | probability | predicted")
for sample, label, hidden_row, probability, prediction in zip(
    x, target, hidden, probabilities, predictions
):
    print(
        f"{int(sample[0].item())}  {int(sample[1].item())}  |"
        f"   {int(label[0].item())}    |"
        f"    ({hidden_row[0].item():.3f}, {hidden_row[1].item():.3f})    |"
        f"    {probability[0].item():.4f}    |"
        f"     {prediction[0].item()}"
    )

if not correct:
    raise SystemExit("XOR was not fully classified; try more epochs.")
print("All four XOR samples classified correctly.")
\`\`\`

## 训练流程

1. 前向：hidden = sigmoid(x @ W + b_hidden)，logits = hidden @ v + b_output
2. 反向：loss.backward() 把梯度写进各参数的 .grad
3. 更新：optimizer.step() 交给 Adam 按梯度修改参数
4. 收尾：在 torch.no_grad() 下重新前向，打印每个样本的隐藏层激活、概率与预测，并检查四个样本是否全部分对

## 交互演示

页面下方的可视化用同一套 2-2-1 结构，把网络结构、输入空间、隐藏空间、损失曲线和参数梯度同时画了出来：可以单步训练、连续训练，也能切换学习率（0.5 / 1.0 / 2.0）观察收敛差异。
        `,
        demo: '/xor-visualizer.html',
      },
      {
        id: 'tts-evaluation',
        name: '语音合成应用效果评估',
        // 正文支持 Markdown；demo 指向 public/tts-assignment.html（正文下方嵌入试听与对照表）
        content: `
## 测试文本

夜色渐深，窗外的雨淅淅沥沥。她攥着那封泛黄的信，手微微发抖。「三年了，」她轻声说，「你终于回来了。」

## 测试版本

- 版本 1 · 无指令版：Qwen3-TTS，speaker 为 Serena，未添加任何指令
- 版本 2 · 有指令版：Qwen3-TTS，speaker 为 Serena，附加指令「低沉、缓慢，带着克制的悲伤；『三年了』前稍作停顿，『你终于回来了』轻声收尾。」
- 版本 3 · 百度版：百度翻译语音接口，默认朗读，无情绪指令

## 评估结论

**指令对生成效果的影响**

有无指令对生成的语音质量有着显著影响。在 speaker 同为 Serena 的情况下，添加了指令的版本在情绪表达上更好。

**与百度翻译语音接口的对照**

两个版本都无明显的错字，但有了 AI 大模型的加成，Qwen3-TTS 生成的语音明显更接近自然声，其自然度比后者要高出不少。

**观察到的问题**

可能是音频时间较短和标点问题，两个版本在结尾处的轻音字「了」没处理好，而且过程中的气声感觉有点突兀。

## 本测评局限性

- 只测了一段文本
- 只有个人感受，缺乏普适性
- 缺乏数据支撑，精确化不足
- 测试变量单一，只改变了指令的有无

## 试听说明

三个版本的音频在页面下方的「交互演示」中试听：版本 1 为无指令基线，版本 2 在同音色下加了情绪与停顿指令，版本 3 为百度翻译语音接口的默认朗读，用于横向对照自然度。
        `,
        demo: '/tts-assignment.html',
      },
      {
        id: 'tts-lab',
        name: '听见 AI 的边界 · 语音合成测评',
        // 正文支持 Markdown；demo 指向 public/tts-lab/（34 段音频的完整测评站）
        content: `
## 测评设计

有声小说不是「把文字念出来」这么简单：文本 → 语音 → 音乐与音效 → 整合，四层构成。本次只评估其中的「语音」一层，音色设计、BGM、音效不在范围内。

在离线生成场景下，首包延迟与 RTF 不是核心指标，工具也不提供数据，因此能力被拆成三个问题：

- **准** · 基础能力：读得对（准确度 / CER）+ 听得自然（听评）
- **演** · 场景能力：情绪控制（情绪广度）+ 风格适配（多样场景）
- **快** · 及时性：本次未测

素材共 34 条：基础类 14 条（准确度 5、自然度 5、语气位置 3、长文本 1），有声剧场景 20 条（情绪广度 11、多样场景 9）。

## 测评方法

准确度走可复现的机器链路：34 条音频 → ASR 转写 → 与参考文本做字级对齐 → 计算编辑距离 CER（去标点为主指标）。自然度与场景表现靠对照式听评，两部分结论分开陈述，不互相替代。

## 客观结果

- 34 段音频、1348 个字，只错 2 处（替换 1、插入 1）
- 微平均 CER 0.15%，宏平均 0.27%，32/34 条转写与参考完全一致
- 中英混读、破折号引号、多音字（银行行长、重庆分行）等难读项全部 0 错误
- 出错的反而是常规句：「翻完」被识别为「发完」（CER 5.56%）；另一处是多识别出一个「哎」（CER 3.57%）

## 主观听评

**自然度 · 非常高**

与真人略有差距，但仍在可接受范围内。原计划的真人 vs AI 对照打分因资源受限未做完，改为单人听评，结论为定性判断，非多人 MOS。

**情绪广度 · 不错**

同一句话配不同情绪指令，冷、厌、哀伤、喜、怒、惧、温柔、紧张之间区分明显，可以应付小说人物多样的情绪对话。

**多样场景 · 两类短板**

声音状态类（感冒鼻音、耳语气声）的物理特质无法表现；表达层次类（环境描写、诗歌）节奏韵律能表现，但情绪细节不足，共同导致沉浸感缺失。

## 结论

形式稳健，情感与质感仍是边界：TTS 在形式层面（读音、节奏、韵律）表现稳健，但情感与声音质感层面的表现，仍不足以支撑高沉浸感的有声小说。

## 局限性

- 样本量小（34 条），类型不够多样，不足以做统计推断
- 自然度为单人主观听评，非多人 MOS，也未完成真人 vs AI 对照打分
- 及时性未测：离线场景下非核心指标，工具亦不提供数据
- CER 受 ASR 转写误差与标点口径影响；保留标点的 3.77% 不作为主指标
- 测评边界之外：音色设计、BGM、音效未纳入

## 怎么听

页面下方的交互演示是完整测评站：五组「基线 → 变体 → 对照点」实验可以一键连播，试听台支持按分组筛选和搜索，底部有常驻播放条，可以边听边看原文、指令与备注。
        `,
        demo: '/tts-lab/index.html',
      },
    ],
  },
  {
    id: 'coming-soon',
    name: '待解锁',
    icon: 'locked',
    locked: true, // 待解锁模块：列表中显示锁定状态，无法进入
    projects: [],
  },
]

// ============================================================
// 以下为工具函数，供组件读取数据时使用，一般不需要修改
// ============================================================

/** 按 id 查找模块，找不到返回 undefined */
export function getModuleById(moduleId: string): Module | undefined {
  return modules.find((m) => m.id === moduleId)
}

/** 按 id 在指定模块内查找项目，模块或项目不存在时返回 undefined */
export function getProjectById(
  moduleId: string,
  projectId: string,
): Project | undefined {
  return getModuleById(moduleId)?.projects.find((p) => p.id === projectId)
}

/**
 * 判断模块是否为"空模块"：
 * 没有任何项目、且不是待解锁模块（待解锁模块有自己的展示样式，不算空）
 */
export function isModuleEmpty(module: Module): boolean {
  return module.projects.length === 0 && !module.locked
}
