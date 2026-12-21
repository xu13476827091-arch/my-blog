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

## 现象

旧的 `AlertDialog.show` 在 IDE 里可能出现删除线，但仍能编译运行。

有时加了下面这行后，反而报：

```text
Property 'show' does not exist on type 'typeof AlertDialog'
```

```ts
import { AlertDialog } from '@kit.ArkUI'
```

## 原因

- 全局的 `AlertDialog` 有静态方法 `show`，但已经标记为 deprecated；
- `@kit.ArkUI` 里的 `AlertDialog` 来自 advanced Dialog，不是同一个类型，没有静态 `show`；
- 加了 import 后，名称被新类型覆盖，所以课程里原本能用的写法会报错。

## 跟课程阶段的做法

课程还在用旧 API 时，保留课程写法，不要额外 import：

```ts
AlertDialog.show({
  message: `您选择的食物是:${foodStr}`
})
```

IDE 的删除线是 deprecated 警告，不一定是编译错误。

## 新写法

```ts
this.getUIContext().getPromptAction().showDialog({
  message: `您选择的食物是:${foodStr}`,
  buttons: [{ text: '确定', color: '#007DFF' }]
})
```

## 一句话

> 先看 `AlertDialog` 是从哪里 import 的，再判断是 API 废弃还是类型不对。
