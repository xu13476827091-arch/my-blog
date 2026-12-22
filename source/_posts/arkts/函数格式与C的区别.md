---
title: 函数格式与 C 的区别
date: 2026-12-22
tags:
  - ArkTS
  - 函数
categories:
  - 博客素材
---

> 学习记录：2026-12-22

## 基本格式

C：

```c
int add(int a, int b) {
    return a + b;
}
```

ArkTS：

```ts
function add(a: number, b: number): number {
  return a + b
}
```

## 主要区别

| C | ArkTS |
| --- | --- |
| 返回类型写在函数名前面 | 返回类型写在参数括号后面 |
| 参数类型写在参数名前面 | 参数类型写在参数名后面，用 `:` |
| 没有 `function` 关键字 | 使用 `function` 或箭头函数 |
| `void` 写在前面 | `: void` 写在后面 |
| 通常必须写分号 | 分号通常可以省略 |

## 没有返回值

```ts
function printValue(n: number): void {
  console.log(n)
}
```

## 箭头函数

```ts
const add = (a: number, b: number): number => {
  return a + b
}
```

回调：

```ts
Button('点击').onClick(() => {
  console.log('clicked')
})
```

## 组件方法

ArkTS 组件里的方法不写 `function`：

```ts
@Entry
@Component
struct SignPage {
  build() {
    Column() {
    }
  }
}
```

## 一句话

> C 的类型写左边；ArkTS 的类型写冒号后面，返回类型写在参数括号后面。
