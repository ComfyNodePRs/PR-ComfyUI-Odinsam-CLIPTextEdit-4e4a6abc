"""CLIP 文本编辑：正向 / 负向两条条件。零化打开时负向改为全零条件。"""

from __future__ import annotations

import torch

from .kit_bridge import embed_kit_config

_KIT_CONFIG = {
    "version": 1,
    "labels": {
        "clip": "CLIP",
        "零化": "零化",
        "正向提示词": "正向提示词",
        "负向提示词": "负向提示词",
        "正向条件": "正向条件",
        "负向条件": "负向条件",
    },
    "sections": [],
    "visibility": [
        {
            "watch": "零化",
            "equals": [False],
            "showWidgets": ["负向提示词"],
        }
    ],
}

_DESC = (
    "用一个 CLIP 同时编码正向和负向提示词，输出两条条件。"
    "零化默认关闭。打开后清空并隐藏负向提示词，负向输出口仍在，"
    "内容改为与正向同形状的全零条件，效果等同官方「条件零化」。"
    "再关闭零化时，负向文本框恢复，内容是空的。"
    "零化关闭且负向提示词为空时，按官方 CLIP Text Encode 编码空字符串。"
    "安装 OdinSamKit 后使用同一套中文标签和显隐；未安装时由本包前端脚本完成显隐和清空。"
)


def zero_out_conditioning(conditioning):
    """与官方 ConditioningZeroOut 相同：张量置零，字典里其余字段保留。"""
    cleared = []
    for item in conditioning:
        extra = item[1].copy()
        pooled_output = extra.get("pooled_output", None)
        if pooled_output is not None:
            extra["pooled_output"] = torch.zeros_like(pooled_output)
        conditioning_lyrics = extra.get("conditioning_lyrics", None)
        if conditioning_lyrics is not None:
            extra["conditioning_lyrics"] = torch.zeros_like(conditioning_lyrics)
        conditioning_scale = extra.get("conditioning_scale", None)
        if conditioning_scale is not None:
            extra["conditioning_scale"] = torch.zeros_like(conditioning_scale)
        direct_context = extra.get("direct_context", None)
        if direct_context is not None:
            extra["direct_context"] = torch.zeros_like(direct_context)
        cleared.append([torch.zeros_like(item[0]), extra])
    return cleared


def _is_zero(value) -> bool:
    if isinstance(value, str):
        return value.strip().lower() in {"1", "true", "yes", "on"}
    return bool(value)


def encode_text(clip, text: str):
    """等同官方 CLIP Text Encode。"""
    if clip is None:
        raise RuntimeError(
            "CLIP 无效。如果 CLIP 来自 Checkpoint 加载器，该权重里没有可用的文本编码器。"
        )
    tokens = clip.tokenize("" if text is None else text)
    return clip.encode_from_tokens_scheduled(tokens)


class CLIPTextEdit:
    """正向、负向两个多行提示词，两个条件输出口始终都在。"""

    CATEGORY = "OdinSam/CLIPTextEdit"
    SEARCH_ALIASES = [
        "clip",
        "prompt",
        "positive",
        "negative",
        "零化",
        "文本编辑",
        "条件零化",
    ]
    RETURN_TYPES = ("CONDITIONING", "CONDITIONING")
    RETURN_NAMES = ("正向条件", "负向条件")
    FUNCTION = "encode"
    DESCRIPTION = embed_kit_config(_DESC, _KIT_CONFIG)

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "clip": (
                    "CLIP",
                    {"tooltip": "用来编码正负提示词的 CLIP。"},
                ),
                "零化": (
                    "BOOLEAN",
                    {
                        "default": False,
                        "tooltip": "打开后清空并隐藏负向提示词。负向输出口保留，内容变为全零条件。",
                    },
                ),
                "正向提示词": (
                    "STRING",
                    {
                        "default": "",
                        "multiline": True,
                        "dynamicPrompts": True,
                        "tooltip": "正向提示词。支持权重和 {} 动态提示词。",
                    },
                ),
                "负向提示词": (
                    "STRING",
                    {
                        "default": "",
                        "multiline": True,
                        "dynamicPrompts": True,
                        "tooltip": "负向提示词。零化打开时此框被清空并隐藏。",
                    },
                ),
            }
        }

    def encode(self, clip, 零化, 正向提示词, 负向提示词):
        positive = encode_text(clip, 正向提示词)
        if _is_zero(零化):
            negative = zero_out_conditioning(positive)
        else:
            negative = encode_text(clip, 负向提示词)
        return (positive, negative)


NODE_CLASS_MAPPINGS = {
    "CLIPTextEdit": CLIPTextEdit,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "CLIPTextEdit": "CLIP 文本编辑 (OdinSam)",
}
