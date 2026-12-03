"""CLIP 文本编辑：正向 / 负向条件，零化时清空并隐藏负向提示词。"""

from .nodes import NODE_CLASS_MAPPINGS, NODE_DISPLAY_NAME_MAPPINGS

# 零化开关收起负向文本框：web/clip_text_edit.js
# 中文标签与同一套显隐也写在 DESCRIPTION 的 OdinSamKit 配置里
WEB_DIRECTORY = "./web"

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]
