<div align="center">
  <h1>OdinSam CLIPTextEdit（CLIP 文本编辑）</h1>
  <p>
    <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-yellow.svg"></a>
    <a href="pyproject.toml"><img alt="Version" src="https://img.shields.io/badge/version-0.1.0-blue.svg"></a>
    <a href="https://github.com/comfyanonymous/ComfyUI"><img alt="ComfyUI" src="https://img.shields.io/badge/ComfyUI-Custom%20Node-00b894.svg"></a>
    <a href="https://www.python.org/"><img alt="Python" src="https://img.shields.io/badge/Python-%3E%3D3.9-3776AB.svg"></a>
    <a href="https://registry.comfy.org"><img alt="Registry" src="https://img.shields.io/badge/Registry-odinsam--clip--text--edit-6c5ce7.svg"></a>
  </p>
  <p>
    <a href="README.md">English</a> ·
    <a href="README.zh-CN.md">中文</a>
  </p>
  <p>
    ComfyUI <b>CLIP 文本编辑节点</b>：一个 CLIP，正向 / 负向两个多行提示词，
    输出两条 <code>CONDITIONING</code>。零化打开时清空并隐藏负向提示词，负向口改为全零条件。
  </p>
  <p>
    <b>节点：</b> <code>CLIPTextEdit</code> /
    CLIP 文本编辑 (OdinSam)<br>
    <b>分类：</b> <code>OdinSam/CLIPTextEdit</code> ·
    <b>Registry：</b> <code>odinsam-clip-text-edit</code>
  </p>
</div>

## 功能

| 能力 | 说明 |
|------|------|
| CLIP | 左侧一个 `CLIP` 输入，正负提示词共用 |
| 零化 | 第一行开关，默认关闭 |
| 提示词 | 两个多行文本框：正向提示词、负向提示词。支持权重和 `{}` 动态提示词 |
| 输出 | 两个条件口始终都在：正向条件、负向条件 |
| 零化关闭 | 两条都按各自文本编码。负向文本为空时编码空字符串 |
| 零化打开 | 清空并隐藏负向提示词。负向口不断线，内容为与正向同形状的全零条件，等同官方「条件零化」 |
| 再关闭零化 | 负向文本框重新出现，内容是空的，不会恢复打开前的文字 |
| OdinSamKit | 可选：中文皮肤，以及同一套显隐 |

## 与 OdinSamKit

**业务逻辑不依赖 KIT。** 未安装时节点仍可运行（显隐和清空由本包 `web/clip_text_edit.js` 完成）。

| 项 | 要求 |
|----|------|
| **最低 KIT 版本** | **OdinSamKit ≥ 0.2.0** |
| 探测 | 浏览器控制台：`window.OdinSamKit.version` |
| 关系 | **弱依赖 / 可选增强** |

嵌入配置含 `labels` 与 `visibility`（`零化` 关闭时显示负向提示词；无分区标题，与 FormatPaths 风格一致）。

## 安装

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/odinGitGmail/ComfyUI-Odinsam-CLIPTextEdit.git CLIPTextEdit
# 可选 UI 增强
git clone <OdinSamKit 地址> OdinSamKit
```

或把 `CLIPTextEdit`（以及可选的 `OdinSamKit`）放到 `custom_nodes` 后重启 ComfyUI。

也可通过 Registry / Manager 安装： **`odinsam-clip-text-edit`**。

节点菜单：**CLIP 文本编辑 (OdinSam)**（分类 `OdinSam/CLIPTextEdit`）。

## 最小连线

```text
[加载 CLIP] → clip
节点内填写正向提示词、负向提示词
正向条件 → [KSampler] 正向
负向条件 → [KSampler] 负向
```

不需要负向提示词时打开「零化」。负向线可以留在采样器上，得到的是全零条件。

示例：

```text
零化 = 关
正向提示词 = a cat
负向提示词 = blurry
正向条件 = 编码「a cat」
负向条件 = 编码「blurry」

零化 = 开
负向提示词被清空并隐藏
正向条件 = 编码「a cat」
负向条件 = 与正向同形状的全零条件
```

## 许可证

MIT
