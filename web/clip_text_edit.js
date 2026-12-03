/**
 * 零化打开：清空负向提示词，并收起该多行框（含 KIT 套的壳）。
 * 负向条件输出口始终保留。
 * Vue / 新前端不认单独的 hidden，所以同时把高度收成 0。
 */
import { app } from "../../scripts/app.js";

const NODE_TYPE = "CLIPTextEdit";
const ZERO_WIDGET = "零化";
const NEGATIVE_WIDGET = "负向提示词";

/**
 * @param {object} node
 * @param {string} name
 */
function findWidget(node, name) {
    return (node.widgets || []).find((widget) => widget?.name === name) || null;
}

/**
 * @param {*} value
 */
function isZeroOn(value) {
    return value === true || value === "true" || value === 1 || value === "1";
}

/**
 * 藏起或露出一个控件，以及 KIT 为它套的壳。
 * @param {object} node
 * @param {string} name
 * @param {boolean} shown
 */
function setWidgetShown(node, name, shown) {
    const targets = [findWidget(node, name), findWidget(node, `osk_shell__${name}`)];
    for (const widget of targets) {
        if (!widget) continue;
        if (!widget.__cteOrigin) {
            const currentType = String(widget.type || "");
            const alreadyHidden = currentType.toLowerCase().includes("hidden");
            widget.__cteOrigin = {
                type: alreadyHidden ? "" : widget.type,
                computeSize: widget.computeSize,
                hasComputeSize: Object.prototype.hasOwnProperty.call(widget, "computeSize"),
            };
        }
        widget.options = widget.options || {};
        if (shown) {
            const origin = widget.__cteOrigin;
            if (origin.type) widget.type = origin.type;
            widget.hidden = false;
            widget.options.hidden = false;
            widget.computedHeight = undefined;
            widget.elementHeight = undefined;
            if (origin.hasComputeSize) {
                widget.computeSize = origin.computeSize;
            } else {
                try {
                    delete widget.computeSize;
                } catch (_) {
                    widget.computeSize = undefined;
                }
            }
        } else {
            widget.hidden = true;
            widget.options.hidden = true;
            widget.computedHeight = 0;
            widget.elementHeight = 0;
            widget.computeSize = () => [0, -4];
        }
        const el = widget.element || widget.inputEl || widget.__oskRowEl;
        if (el?.style) {
            el.style.display = shown ? "" : "none";
            el.style.height = shown ? "" : "0px";
            el.style.maxHeight = shown ? "" : "0px";
            el.style.overflow = shown ? "" : "hidden";
            el.style.opacity = shown ? "" : "0";
            el.style.pointerEvents = shown ? "" : "none";
        }
    }
}

/**
 * @param {object} widget
 * @param {string} text
 */
function writeWidgetText(widget, text) {
    if (!widget) return;
    widget.value = text;
    const input = widget.inputEl;
    if (input && "value" in input) input.value = text;
}

/**
 * 壳上的文本框和源控件一起清空，避免关掉零化后又把旧字写回去。
 * @param {object} node
 */
function clearNegativeText(node) {
    writeWidgetText(findWidget(node, NEGATIVE_WIDGET), "");
    const shell = findWidget(node, `osk_shell__${NEGATIVE_WIDGET}`);
    const row = shell?.element || shell?.__oskRowEl;
    const control = row?.querySelector?.("textarea, input");
    if (control && "value" in control) control.value = "";
}

/**
 * @param {object} node
 */
function applyZeroState(node) {
    const typeName = node?.comfyClass || node?.type;
    if (typeName !== NODE_TYPE) return;
    const on = isZeroOn(findWidget(node, ZERO_WIDGET)?.value);
    if (on) clearNegativeText(node);
    setWidgetShown(node, NEGATIVE_WIDGET, !on);
    const next = node.computeSize?.();
    if (next && node.size) {
        node.setSize?.([Math.max(node.size[0], next[0]), next[1]]);
    }
    node.setDirtyCanvas?.(true, true);
}

/**
 * @param {object} node
 */
function bindZero(node) {
    const widget = findWidget(node, ZERO_WIDGET);
    if (!widget || widget.__cteZeroBound) return;
    widget.__cteZeroBound = true;
    const previous = widget.callback;
    widget.callback = function () {
        const result = previous?.apply(this, arguments);
        try {
            applyZeroState(node);
        } catch (err) {
            console.warn("[CLIPTextEdit] zero state failed", err);
        }
        return result;
    };
}

/**
 * @param {object} node
 */
function setupNode(node) {
    const typeName = node?.comfyClass || node?.type;
    if (typeName !== NODE_TYPE) return;
    bindZero(node);
    applyZeroState(node);
    if (node.__cteZeroRetry) return;
    node.__cteZeroRetry = true;
    for (const delay of [0, 80, 300, 800, 1600]) {
        setTimeout(() => {
            try {
                bindZero(node);
                applyZeroState(node);
            } catch (err) {
                console.warn("[CLIPTextEdit] zero state retry failed", err);
            }
        }, delay);
    }
}

app.registerExtension({
    name: "OdinSam.CLIPTextEdit.Zero",

    async nodeCreated(node) {
        setupNode(node);
    },

    async beforeRegisterNodeDef(nodeType, nodeData) {
        if (nodeData?.name !== NODE_TYPE) return;
        const previous = nodeType.prototype.onConfigure;
        nodeType.prototype.onConfigure = function () {
            const result = previous?.apply(this, arguments);
            setupNode(this);
            return result;
        };
    },
});
