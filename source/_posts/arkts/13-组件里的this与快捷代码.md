---
title: 组件里的 this 与快捷代码
date: 2026-12-21
tags:
  - ArkTS
categories:
  - 博客素材
---


> 学习记录：2026-12-21

## this 是什么

在 ArkTS 的 `@Component struct` 中，`this` 指当前组件实例。

所以自动补全里的：

```ts
this.message
```

表示“这个组件自己的 `message` 属性”，不是自动生成的真实字符串。

## 没有定义就会报错

如果组件里没有 `message`，直接用 `this.message` 会报属性不存在。

可以先定义：

```ts
@State message: string = ''
```

然后：

```ts
this.message = `您选择的食物是:${foodStr}`

this.getUIContext().getPromptAction().showDialog({
  message: this.message
})
```

## 也可以不用 this

```ts
const msg = `您选择的食物是:${foodStr}`

this.getUIContext().getPromptAction().showToast({
  message: msg
})
```

## 一句话

> `this.message` 是组件成员变量的写法；快捷代码只是占位，使用前要确认这个属性有没有定义。
