---
title: AlertDialog 与 API 版本
date: 2026-12-21
tags:
  - ArkTS
  - DevEco
categories:
  - 错误记录
---

> 学习记录：2026-12-21

## 导读

- **概念**：`AlertDialog` 有“全局旧版”和“从 `@kit.ArkUI` 导入的新版”两种来源；它们不一定属于同一个类型，能不能调用 `show` 要看实际引用的版本。
- **关系**：和 [import 与 include](07-import与include.md) 的模块来源直接相关；排查时结合[DevEco 调试与 console.log](DevEco调试与console.log.md) 区分编译错误和废弃警告。
- **意义**：避免为了“升级”而随手加 import 导致原本可用的弹窗失效，并能读懂删除线和 deprecated 提示。

## 先看 C 的写法

C 没有内置的弹窗控件，也没有 `AlertDialog`；标准 C 只能向终端打印提示。要弹出窗口，需要调用操作系统或第三方 GUI 库，函数名和签名也各不相同。终端输出可以写成：

```c
#include <stdio.h>

int main() {
    printf("您选择的食物是: 红烧肉\n");
    return 0;
}
```

预期输出：`您选择的食物是: 红烧肉`。这只是终端文字，不是页面弹窗。C 里“有没有某个函数”取决于包含的头文件和链接的库；ArkTS 里则要看 `AlertDialog` 这个名字是从哪里来的。

## 先看现象：旧写法能用，但可能会出现删除线

课程阶段的写法：

```ts
AlertDialog.show({
  message: `您选择的食物是:${foodStr}`
})
```

- 全局的 `AlertDialog` 有静态方法 `show`，可以弹出提示框；
- 编辑器里 `show` 可能带删除线，表示这个 API 已标记为 deprecated；
- 删除线是废弃提示，不一定等于编译错误；在课程环境里它仍能运行（以当前 SDK/DevEco 为准）。

## 为什么加了 import 反而报错

有时为了用新版，会写：

```ts
import { AlertDialog } from '@kit.ArkUI'
```

然后再调用 `AlertDialog.show(...)`，反而可能报：

```text
Property 'show' does not exist on type 'typeof AlertDialog'
```

按当前课件的说明，原因有三点：

- 全局的 `AlertDialog` 是旧版，有静态 `show`，但已经 deprecated；
- `@kit.ArkUI` 里的 `AlertDialog` 来自 advanced Dialog，和旧版不是同一个类型，没有静态 `show`；
- 加了 import 后，文件里的 `AlertDialog` 名称被新类型占用，课程里原来能用的 `show` 写法也就对不上了。

具体类名、可用成员和报错文本会随 SDK/DevEco 版本变化，以当前 SDK/DevEco 为准。

## 课程阶段的做法和新写法

课程还在用旧 API 时，保留课程写法，不要额外 import：

```ts
AlertDialog.show({
  message: `您选择的食物是:${foodStr}`
})
```

使用后会在 Previewer 或设备上弹出对话框，不用看日志区。新版写法中，弹窗通过当前 UI 上下文获取：

```ts
this.getUIContext().getPromptAction().showDialog({
  message: `您选择的食物是:${foodStr}`,
  buttons: [{ text: '确定', color: '#007DFF' }]
})
```

它也是弹出提示框，不会在日志区打印“已弹出”；按钮文字和颜色等参数以当前 SDK/DevEco 为准。`getUIContext()` 需要组件上下文，写在组件方法或组件回调里，相关 `this` 见[组件里的 this 与快捷代码](13-组件里的this与快捷代码.md)。

## 逐点解释

- 两种写法都能弹提示，但调用入口不同：旧版用 `AlertDialog.show`，新版用 `getPromptAction().showDialog`；
- 两种 `AlertDialog` 类型不同，不能混用；同一个名字被 import 覆盖后，原来能调用的成员可能就没了；
- 删除线是 deprecated 标记；真正编译不过时要看错误文本，不能只看删除线；
- Previewer 和设备上的弹窗样式、按钮、API 可用性，需要以当前 SDK/DevEco 为准。

## 预期输出

- 旧写法或新写法执行成功后：界面上出现提示框，消息内容是“您选择的食物是:红烧肉”（示例变量为红烧肉时），`showDialog` 会显示“确定”按钮；日志区不一定有输出。
- 加了 import 后再调用静态 `show` 时：可能编译报错，提示框不会出现。具体行为以当前 SDK/DevEco 为准。

## 和 C 的关键区别

| C | ArkTS |
| --- | --- |
| 没有标准弹窗 API，GUI 弹窗靠平台库 | `AlertDialog` 是 ArkUI 组件/接口 |
| 函数名冲突靠头文件和链接规则处理 | 名字由 `import` 决定，同名导入会覆盖 |
| API 变更通常表现为函数签名或库变化 | 还有 deprecated 标记和类型变化 |
| 终端输出不等于界面弹窗 | `console.log` 输出日志，弹窗要调用 UI API |

## 新人常见错误

- 看到教程里的 `import { AlertDialog }` 就照抄，结果旧写法 `AlertDialog.show` 反而报错；
- 把删除线当成编译错误，或把真正的类型错误当成废弃警告；
- 只改了 import，没有把调用改成 `showDialog` 的新写法；
- 以为 `console.log` 能弹出窗口：日志区有字、页面上没有框；
- 离开组件上下文调用 `getUIContext()`：这个方法依赖组件实例，`this` 要指向组件。

## 小练习

练习 1：判断下面代码在当前课程环境里是否能直接运行；不能的话原因是什么？

```ts
import { AlertDialog } from '@kit.ArkUI'

AlertDialog.show({ message: 'hello' })
```

按本文记录：这样写可能报“没有静态 `show`”，因为导入的 `AlertDialog` 不是旧版那个类型；要保留旧写法，就不要额外 import。实际以当前 SDK/DevEco 为准。

练习 2：把旧写法改成新写法。

```ts
AlertDialog.show({ message: 'hello' })
```

写法之一：

```ts
this.getUIContext().getPromptAction().showDialog({ message: 'hello' })
```

预期效果：在组件里弹出一个内容为 `hello` 的提示框；按钮和样式等以当前 SDK/DevEco 为准。

## 一句话

> 先看 `AlertDialog` 是从哪里来的，再判断是 API 废弃、类型不对，还是把旧写法用在了新类型上；具体行为以当前 SDK/DevEco 为准。
